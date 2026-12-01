import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {targets,formats,presets,build,csv,plain,captions,safeCell}=require('../assets/storyboard.js');
test('18 combinations with deterministic cumulative seconds and targets',()=>{
 for(const p of Object.values(presets))for(const target of targets)for(const format of Object.keys(formats)){
  const r=build({...p,target,format});assert.deepEqual(r.errors,[]);assert.equal(r.total,p.target);assert.equal(r.delta,p.target-target);assert.equal(r.shots[0].start,0);
  for(const [i,s] of r.shots.entries()){assert.equal(s.end-s.start,s.duration);if(i)assert.equal(s.start,r.shots[i-1].end);}
  assert.ok(csv(r).startsWith('\uFEFF'));assert.match(plain(r),/SCRIPT DE VOIX OFF/);assert.match(captions(r),/00:00:00,000 -->/);
 }
});
test('durations, invalid choices and mandatory fields',()=>{
 const p=presets.artisan;for(const d of [0,-1,1.5,61,'abc',''])assert.ok(build({...p,shots:[{...p.shots[0],duration:d}]}).errors.length);
 for(const patch of [{title:' '},{target:45},{format:'__proto__'},{shots:[]},{shots:Array(13).fill(p.shots[0])}])assert.ok(build({...p,...patch}).errors.length);
 assert.ok(build({...p,shots:[{...p.shots[0],duration:60}]}).warnings.some(w=>w.includes('Dépassement')));
});
test('CSV escaping including formula protection and SRT sequencing',()=>{
 assert.equal(safeCell('a;"b"'),'"a;""b"""');for(const value of ['=1+1','  +cmd','-1','@SUM(A1)','＝x','\ttext'])assert.ok(safeCell(value).startsWith("\"'"));
 const r=build({...presets.tutoriel,shots:presets.tutoriel.shots.map((s,i)=>({...s,caption:i===1?'':s.caption}))});
 assert.match(captions(r),/2\n00:00:11,000 --> 00:00:15,000/);assert.doesNotMatch(captions(r),/3\n/);
});
test('local, blocked without JS, no named inputs or external media',()=>{
 const js=readFileSync(new URL('../assets/storyboard.js',import.meta.url),'utf8'),html=readFileSync(new URL('../outils/storyboard.html',import.meta.url),'utf8');
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|innerHTML/);
 assert.match(html,/<fieldset id="storyFields" disabled>/);assert.doesNotMatch(html,/<(?:input|select|textarea)[^>]+name=/);
});