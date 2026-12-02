import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {resolve,banks,issues}=require('../assets/contact-public.js');
test('36 combinations, fixed existing routes and meaningful help',()=>{
 assert.equal(Object.keys(banks).length,6);assert.equal(Object.keys(issues).length,6);
 for(const bank of Object.keys(banks))for(const issue of Object.keys(issues)){
  const r=resolve(bank,issue);assert.ok(r.title&&r.text&&r.action);assert.equal(r.path,issue==='purchase'?'./livraison.html':banks[bank].path);
  assert.ok(existsSync(new URL('../'+r.path.split('#')[0],import.meta.url)));
  assert.equal(Boolean(r.detail),issue!=='purchase');
 }
});
test('unknown keys and forged values fail closed',()=>{
 for(const bad of ['','__proto__','constructor','https://example.invalid','<img src=x>']){assert.equal(resolve(bad,'start'),null);assert.equal(resolve('redaction',bad),null);}
});
test('public issue link is bare; no form, network or text input',()=>{
 const h=readFileSync(new URL('../contact.html',import.meta.url),'utf8'),js=readFileSync(new URL('../assets/contact-public.js',import.meta.url),'utf8');
 assert.match(h,/id="supportFields" disabled/);assert.doesNotMatch(h,/product-advisor\.(?:js|css)|assets\/(?:transformation|obscure-pop)\.css/);assert.match(h,/href="https:\/\/github.com\/cosscoll\/Banque-Outils-IA\/issues\/new" rel="noopener noreferrer" referrerpolicy="no-referrer"/);
 assert.doesNotMatch(h,/<(?:form|input|textarea)\b|issues\/new\?/);
 assert.doesNotMatch(js,/searchParams|location\.assign|fetch\(|XMLHttpRequest|sendBeacon|localStorage|innerHTML/);
});