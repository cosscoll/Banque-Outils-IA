import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {make,validate,presets,themes,goals}=require('../assets/site-builder.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('W-01 : three presets, three goals, three palettes, optional contact and sections',()=>{
 for(const preset of Object.values(presets))for(const goal of Object.keys(goals))for(const theme of Object.keys(themes)){
  const r=make({...preset,goal,theme});assert.deepEqual(r.errors,[]);assert.match(r.html,/<!doctype html>/);assert.ok(r.brief.includes(goals[goal]));assert.ok(r.brief.includes(themes[theme].label));
  assert.equal(r.pages[0].id,'accueil');assert.equal(r.pages.at(-1).id,'contact');assert.equal(r.pages.length,preset.sections.length+2);
  for(const p of r.pages){assert.ok(r.html.includes('id="'+p.id+'"'));assert.ok(r.html.includes('href="#'+p.id+'"'));}
 }
});
test('W-02 : actual independent document and actionable brief',()=>{
 const r=make({...presets.artisan,sections:[],email:'contact@example.com',phone:'+33 6 12 34 56 78'});
 assert.equal(r.pages.length,2);assert.match(r.html,/contact@example.com/);assert.match(r.html,/noindex,nofollow/);assert.match(r.html,/Content-Security-Policy/);assert.match(r.brief,/Checklist de contenu/);assert.match(r.brief,/Wireframe textuel/);
 assert.doesNotMatch(r.html,/<script|<form|https?:\/\/|<link\b|<iframe/i);assert.match(r.html,/href="#contact"/);
});
test('W-03 : invalid values rejected, unknown sections and choices cannot inject CSS or markup',()=>{
 for(const patch of [{business:' '},{offer:'x'.repeat(301)},{goal:'__proto__'},{theme:'javascript:'},{sections:['<script>']},{email:'x@y.com?bcc=z'},{phone:'javascript:alert(1)'}])assert.ok(make({...presets.artisan,...patch}).errors.length,JSON.stringify(patch));
 assert.deepEqual(make({...presets.artisan,email:'',phone:''}).errors,[]);
});
test('W-04 : adversarial text escaped in body, attribute and Markdown; no synthetic proof',()=>{
 const r=make({...presets.artisan,business:'X <script>alert(1)</script>',offer:'"><img src=x onerror=alert(1)>',proof:'',cta:'<b>contact</b>'});
 assert.deepEqual(r.errors,[]);assert.doesNotMatch(r.html,/<script|<img|<b>contact/);assert.match(r.html,/&lt;img/);assert.match(r.brief,/\\<img/);
 assert.doesNotMatch(r.html,/5 étoiles|100%|témoignage client satisfait/);
});
test('W-05 : HTML fail-closed, isolated iframe, local JS, product integration',()=>{
 const html=read('outils/cadrage-site.html'),js=read('assets/site-builder.js'),product=read('pack-sites-web.html');
 assert.match(html,/<fieldset id="siteFields" disabled>/);assert.match(html,/sandbox=""/);assert.doesNotMatch(html,/<(?:input|select|textarea)[^>]+name=/);
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon/);
 for(const k of Object.keys(presets))assert.ok(product.includes('./outils/cadrage-site.html#cas-'+k));
 assert.ok(product.includes('Aucun achat ou précommande possible'));
});