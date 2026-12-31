// Sponsor page (/sponsor/): a sponsor pays any amount by card instead of Zelle (owner, Dec 31, 2026).
// The card processing fee is shown as its own line on top, so the owner receives the full amount (the server works it out too).
// Called from tools/seo.cjs. Payment runs on our server: POST /api/sponsor/checkout -> Stripe Checkout.
'use strict';
module.exports = function sponsor({ page, write, urls, esc, BASE }) {
  const PHONE = '713-534-3603', SMS = 'sms:+17135343603';
  const presets = [100, 250, 500, 1000, 2500, 5000, 10000];
  const body = `<p class="lead">Thank you for supporting Event Couture events. Choose any amount and pay securely by card, Apple Pay or Google Pay.</p>
<style>.sp-form{max-width:560px}.sp-pre{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.sp-pre button{border:1.5px solid rgba(201,163,91,.6);border-radius:999px;padding:10px 0;background:#fff;color:inherit;font:inherit;font-weight:600;cursor:pointer}.sp-pre button[aria-pressed=true]{background:#c9a35b;color:#2a0619;border-color:#c9a35b}.sp-f{display:flex;flex-direction:column;gap:4px}.sp-f input,.sp-f select,.sp-f textarea{border:1px solid rgba(201,163,91,.6);border-radius:12px;padding:10px 12px;background:#fff;color:inherit;font:inherit;width:100%;box-sizing:border-box}.sp-amt{position:relative}.sp-amt span{position:absolute;left:12px;top:50%;transform:translateY(-50%);opacity:.7}.sp-amt input{padding-left:26px;font-size:1.2rem;font-weight:600}.sp-sum{border-top:1px solid rgba(201,163,91,.4);padding-top:10px;display:grid;gap:4px}.sp-sum div{display:flex;justify-content:space-between}.sp-sum .tot{font-weight:700;font-size:1.1rem}.sp-paid{background:#f3ead7;border:1.5px solid #c9a35b;border-radius:12px;padding:12px 16px;font-weight:600}@media(max-width:420px){.sp-pre{grid-template-columns:repeat(2,1fr)}}</style>
<p class="sp-paid" hidden>Thank you for your sponsorship! Your payment went through and your receipt is in your email. We’ll be in touch about how we’ll feature you.</p>
<form class="panel stack sp-form" id="sp" novalidate>
<div class="sp-f"><b>Amount</b><div class="sp-pre">${presets.map(p => `<button type="button" data-amt="${p}" aria-pressed="${p === 250}">$${p.toLocaleString('en-US')}</button>`).join('')}</div></div>
<label class="sp-f">Or enter any amount<div class="sp-amt"><span>$</span><input id="sp-amount" inputmode="decimal" autocomplete="off" value="250" aria-label="Sponsorship amount in dollars"></div></label>
<label class="sp-f">Sponsoring<select id="sp-for"><option value="masquerade-2027">Masquerade Dinner Party, Jan 23</option><option value="general">Event Couture events</option></select></label>
<label class="sp-f">Your name<input id="sp-name" autocomplete="name" maxlength="80" required></label>
<label class="sp-f">Business name (as you’d like it featured, optional)<input id="sp-biz" autocomplete="organization" maxlength="100"></label>
<label class="sp-f">Note (optional)<textarea id="sp-note" rows="2" maxlength="300"></textarea></label>
<div class="sp-sum" aria-live="polite"><div><span>Sponsorship</span><span id="sp-s1">$250.00</span></div><div class="small muted"><span>Card processing fee</span><span id="sp-s2">$7.78</span></div><div class="tot"><span>Total charged</span><span id="sp-s3">$257.78</span></div></div>
<p class="small muted" style="margin:0">The card processing fee is added on top so your full sponsorship goes to the event.</p>
<p class="small sp-err" role="alert" hidden style="color:#9b1c1c;margin:0"></p>
<button class="btn gold" type="submit" id="sp-go">Continue to secure payment</button>
<p class="small muted" style="margin:0">Prefer Zelle, or sponsoring with products or services? Text <a href="${SMS}">${PHONE}</a>.</p>
</form>
<script src="../js/config.js"></script><script>(function(){var api=(window.EC_CONFIG||{}).apiUrl,$=function(i){return document.getElementById(i)};
function amt(){var v=+String($('sp-amount').value).replace(/[$,\\s]/g,'');return isFinite(v)?Math.round(v*100):0}
function fmt(c){return '$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function sum(){var c=amt(),ok=c>=500&&c<=2500000,t=ok?Math.ceil((c+30)/(1-0.029)):0;$('sp-s1').textContent=ok?fmt(c):'–';$('sp-s2').textContent=ok?fmt(t-c):'–';$('sp-s3').textContent=ok?fmt(t):'–';
document.querySelectorAll('[data-amt]').forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.amt*100===c))});}
document.addEventListener('DOMContentLoaded',function(){
if(/[?&]paid=/.test(location.search)){var m=document.querySelector('.sp-paid');m.hidden=false;}
var q=location.search.match(/[?&]amount=([0-9.]+)/);if(q)$('sp-amount').value=q[1];
document.querySelectorAll('[data-amt]').forEach(function(b){b.addEventListener('click',function(){$('sp-amount').value=b.dataset.amt;sum();})});
$('sp-amount').addEventListener('input',sum);sum();
$('sp').addEventListener('submit',function(ev){ev.preventDefault();var err=document.querySelector('.sp-err'),go=$('sp-go'),c=amt();err.hidden=true;
function bad(t){err.textContent=t;err.hidden=false;}
if(!(c>=500&&c<=2500000))return bad('Enter an amount from $5 to $25,000.');
if(!$('sp-name').value.trim())return bad('Please enter your name.');
if(!api)return bad('Card payment isn\\u2019t available right now. Text ${PHONE} and we\\u2019ll help.');
go.disabled=true;go.textContent='One moment\\u2026';
fetch(api+'/api/sponsor/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({amount:c/100,for:$('sp-for').value,name:$('sp-name').value,business:$('sp-biz').value,note:$('sp-note').value})})
.then(function(r){return r.json()}).then(function(j){if(j.url)location.href=j.url;else throw new Error(j.error||'Please try again.')})
.catch(function(e){go.disabled=false;go.textContent='Continue to secure payment';bad((e.message||'Please try again.')+' Or text ${PHONE}.');});});});})();</script>`;
  const canonical = `${BASE}sponsor/`;
  const html = page({ rel: 1, title: 'Sponsor an Event | Event Couture', desc: 'Sponsor an Event Couture event in Houston: choose any amount and pay securely by card, Apple Pay or Google Pay.', h1: 'Become a sponsor', body, canonical, ld: [], crumb: 'Sponsor' })
    .replace(/<p class="small muted">All prices are [^<]*<\/p>/, '');
  write('sponsor/index.html', html);
  urls.push(canonical);
  return 1;
};
