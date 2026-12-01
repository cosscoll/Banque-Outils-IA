import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {fields,presets,scenarios,approvals,simulate,markdown}=require('../assets/flow-builder.js');
const opts={reference:'TEST-001',scenario:'normal',approval:'accepted'};
test('45 cases: 3 presets x 5 scenarios x 3 approvals; no real execution',()=>{
 for(const p of Object.values(presets))for(const scenario of Object.keys(scenarios))for(const approval of Object.keys(approvals)){
  const r=simulate(p,{...opts,scenario,approval});
  const expected=scenario==='missing'?'missing':scenario==='duplicate'?'duplicate':scenario==='condition'?'condition':approval==='refused'?'refused':approval==='timeout'?'timeout':scenario==='error'?'error':'success';
  assert.deepEqual(r.errors,[]);assert.equal(r.outcome,expected);assert.equal(r.executable,false);assert.equal(r.realAction,false);
  assert.equal(r.trace.filter(t=>t.state==='simulated').length,expected==='success'?1:0);
  assert.equal(r.trace.at(-1).step,'Journal de résultat');assert.ok(r.manualFallback);
  if(expected==='success')assert.ok(r.trace.findIndex(t=>t.step==='Validation humaine')<r.trace.findIndex(t=>t.state==='simulated'));
  assert.ok(markdown(r).includes('Aucune action réelle'));
 }
});
test('duplicate normalization and scope: completed ref blocks repeated action',()=>{
 const p=presets.devis;assert.equal(simulate(p,opts,[]).outcome,'success');
 assert.equal(simulate(p,{...opts,reference:' test-001 '},['TEST-001']).outcome,'duplicate');
 assert.equal(simulate(p,{...opts,reference:'TEST-002'},['TEST-001']).outcome,'success');
});
test('invalid and forged controls are rejected',()=>{
 for(const p of [{title:' '},{trigger:'x'.repeat(181)},{approver:'!!!'}])assert.ok(simulate({...presets.devis,...p},opts).errors.length);
 for(const p of [{reference:'x<script>'},{scenario:'__proto__'},{approval:'automatic'}])assert.ok(simulate(presets.devis,{...opts,...p}).errors.length);
});
test('Markdown text escapes HTML and no network or storage API',()=>{
 const r=simulate({...presets.devis,draft:'<img src=x onerror=alert(1)>'},opts);
 assert.match(markdown(r),/\\<img/);assert.ok(!markdown(r).includes('\n<img'));
 const js=readFileSync(new URL('../assets/flow-builder.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../outils/cartographe-flux.html',import.meta.url),'utf8');
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|innerHTML/);
 assert.match(html,/<fieldset id="flowFields" disabled>/);assert.doesNotMatch(html,/<(?:input|select|textarea)[^>]+name=/);
});
