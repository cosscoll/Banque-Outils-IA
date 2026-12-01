import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {formats,styles,presets,contrast,make}=require('../assets/visual-builder.js');
test('36 combinations, editable vectors and correct output geometry',()=>{
 for(const p of Object.values(presets))for(const [format,[w,h]] of Object.entries(formats))for(const style of Object.keys(styles)){
  const r=make({...p,format,style});assert.deepEqual(r.errors,[],format+'/'+style);assert.equal(r.width,w);assert.equal(r.height,h);assert.ok(r.contrast>=4.5&&r.ctaContrast>=4.5);
  assert.match(r.svg,/<text /);assert.ok(r.svg.includes('width="'+w+'" height="'+h+'"'));assert.doesNotMatch(r.svg,/<script|<image|<foreignObject|href=|url\(/);
  for(const b of [r.layout.title,r.layout.subtitle,r.layout.cta])assert.ok(b.lines.every(l=>Array.from(l).length*b.size*1.15<=r.layout.designWidth+1));
 }
});
test('contrast formula, malformed inputs and injection',()=>{
 assert.equal(contrast('#FFFFFF','#000000'),21);assert.equal(contrast('#000000','#000000'),1);
 for(const p of [{foreground:presets.atelier.background},{title:' '},{title:'x'.repeat(86)},{format:'__proto__'},{style:'forged'},{accent:'url(evil)'},{subtitle:'\u202Eabc'}])assert.ok(make({...presets.atelier,...p}).errors.length,JSON.stringify(p));
 const r=make({...presets.atelier,title:'<script>alert(1)</script>',subtitle:'"><image href="bad"/>'});
 assert.deepEqual(r.errors,[]);assert.doesNotMatch(r.svg,/<script|<image/);assert.match(r.svg,/&lt;/);assert.match(r.brief,/\\<script/);
});
test('long text is either fitted conservatively or rejected, optional fields remain optional',()=>{
 for(const format of Object.keys(formats)){
  const r=make({...presets.atelier,format,title:'W'.repeat(85),subtitle:'W'.repeat(150),cta:'W'.repeat(45)});
  assert.ok(r.errors.length||r.layout.title.lines.every(l=>Array.from(l).length*r.layout.title.size*1.15<=r.layout.designWidth+1));
  const empty=make({...presets.atelier,format,subtitle:'',cta:''});assert.deepEqual(empty.errors,[]);
 }
});
test('local, fail-closed and no network API',()=>{
 const js=readFileSync(new URL('../assets/visual-builder.js',import.meta.url),'utf8'),html=readFileSync(new URL('../outils/brief-visuel.html',import.meta.url),'utf8');
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|innerHTML/);
 assert.match(html,/<fieldset id="visualFields" disabled>/);assert.doesNotMatch(html,/<(?:input|select|textarea)[^>]+name=/);
});