// Builds the app's web bundle from the live site's code (checked out into ./site from the main branch),
// so the apps and the website always plan events the same way. Nothing loads the website itself.
import fs from 'node:fs'; import path from 'node:path';
const SITE = process.env.SITE_DIR || 'site', OUT = 'www';
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
for (const d of ['css', 'js', 'img']) fs.cpSync(path.join(SITE, d), path.join(OUT, d), { recursive: true });
// app config: the same server as the website, store-safe settings, and links that open on guests' phones
let cfg = fs.readFileSync(path.join(SITE, 'js/config.js'), 'utf8');
const api = process.env.EC_API_URL || 'https://event-couture-api.facecouture.workers.dev';
cfg = cfg.replace(/apiUrl:\s*'[^']*'/, "apiUrl: '" + api + "'");
if (!/apiUrl: 'https/.test(cfg)) throw new Error('apiUrl not set in app config');
cfg += "\nwindow.EC_CONFIG.siteUrl = 'https://eventcouture.app/';\nwindow.EC_CONFIG.app = true;\nwindow.EC_CONFIG.appVersion = " + JSON.stringify(process.env.APP_VERSION || '1.0.0') + ";\n" +
  // store-safe, whatever the website's settings are: no web payments, no checkout, no concierge offer, no web bot check (App Store 3.1.1)
  "window.EC_CONFIG.preview = true;\nwindow.EC_CONFIG.launchFree = true;\nwindow.EC_CONFIG.turnstile = '';\nwindow.EC_CONFIG.concierge = { links: {}, call: '', founding: false, stripe: false };\n";
fs.writeFileSync(path.join(OUT, 'js/config.js'), cfg);
let html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
// fonts are bundled into the app so it looks right offline: every Google Fonts stylesheet the site links to
{
  const links = [...new Set((html.match(/https:\/\/fonts\.googleapis\.com\/css2\?[^"']+/g) || []).map(u => u.replace(/&amp;/g, '&')))];
  const ua = { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1' };
  try {
    fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true }); let all = '', n = 0;
    for (const link of links) {
      let css = await (await fetch(link.replace(/display=optional/, 'display=swap'), { headers: ua })).text();
      if (!/@font-face/.test(css)) throw new Error('no fonts in ' + link);
      for (const u of [...new Set(css.match(/https:\/\/fonts\.gstatic\.com[^)]+/g) || [])]) { const f = 'f' + (n++) + '.woff2'; fs.writeFileSync(path.join(OUT, 'fonts', f), Buffer.from(await (await fetch(u)).arrayBuffer())); css = css.split(u).join('./' + f); }
      all += css + '\n';
    }
    fs.writeFileSync(path.join(OUT, 'fonts/fonts.css'), all);
    let first = true;
    html = html.replace(/<link rel="preconnect"[^>]*>\s*/g, '').replace(/<link rel="preload"[^>]*fonts\.googleapis[^>]*>\s*/g, '')
      .replace(/<link[^>]*href="https:\/\/fonts\.googleapis\.com[^"]*"[^>]*>\s*/g, () => { if (first) { first = false; return '<link rel="stylesheet" href="fonts/fonts.css">'; } return ''; });
    console.log('fonts bundled:', n, 'from', links.length, 'stylesheets');
  } catch (e) { if (process.env.CI) throw e; console.warn('fonts not bundled (system fonts used):', e.message); }
}
// app layer: native share, links, haptics and the tab bar
{ const h = html.indexOf('<head>') + 6; html = html.slice(0, h) + '<script>window.__EC_APP=true</script><script src="app-early.js"></script>' + html.slice(h); }
{ const i = html.indexOf('</head>'); html = html.slice(0, i) + '<link rel="stylesheet" href="app.css">' + html.slice(i); }
{ const i = html.lastIndexOf('</body>'); html = html.slice(0, i) + '<script src="app.js" defer></script>' + html.slice(i); }
html = html.replace(/<link rel="manifest"[^>]*>\s*/, '');
// an app, not a web page: no search-engine metadata, no social preview tags, no web-only fallback links
html = html.replace(/<title>[^<]*<\/title>/, '<title>Event Couture</title>').replace(/<meta (name="(description|robots|keywords)"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\s*/g, '')
  .replace(/<link rel="(canonical|alternate)"[^>]*>\s*/g, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '').replace(/<noscript>[\s\S]*?<\/noscript>\s*/g, '')
  .replace(/<div class="app-soon-bar">(?:(?!<div)[\s\S])*?<\/span><\/div>/, '');   // the website's "app coming soon" bar
fs.writeFileSync(path.join(OUT, 'index.html'), html);
if (process.env.EC_SHOT_TOUR === '1') {   /* simulator screenshots only, never in store builds */
  html = html.replace('</body>', "<script>(function(){var r=['#/inspiration/all','#/new','#/sample/1','#/sample/1/style','#/events'],i=0;setTimeout(function n(){if(i<r.length){location.hash=r[i++];setTimeout(n,15000)}},15000)})()</script></body>");
  fs.writeFileSync(path.join(OUT, 'index.html'), html); console.log('SCREENSHOT TOUR build');
}
for (const f of ['app.css', 'app.js', 'app-early.js']) fs.copyFileSync(path.join('app', f), path.join(OUT, f));
const left = (html.match(/https:\/\/(fonts\.googleapis|fonts\.gstatic)[^"'\s)]*/g) || []); if (left.length) console.warn('Still online:', left);
console.log('web bundle ready');
