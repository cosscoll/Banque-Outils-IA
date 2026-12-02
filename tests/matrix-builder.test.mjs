import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {presets,build,note,csv,cell}=require('../assets/matrix-builder.js');
const copy=()=>structuredClone(presets.prestataires);
test('three fictitious dossiers, normalised weights, sources and explicit caveats',()=>{
 for(const p of Object.values(presets)){const r=build(p);assert.deepEqual(r.errors,[]);assert.equal(r.comparable,true);assert.equal(r.verified,false);assert.ok(r.options.every(o=>o.score>=0&&o.score<=5));assert.ok(r.warnings.some(w=>w.includes('date manquant')));assert.match(note(r),/non vérifiée/);assert.match(csv(r),/Évaluation/);}
 const r=build(copy());assert.equal(r.options[0].score,3.9);assert.equal(r.options[1].score,3.7);
});
test('unknown is never zero; missing justification or source suppresses score',()=>{
 for(const k of ['score','why','source']){const p=copy();p.options[0].ratings[0][k]='';const r=build(p);assert.equal(r.options[0].score,null);assert.equal(r.comparable,false);assert.match(note(r),/Aucun classement/);}
 const p=copy();p.options[0].ratings[0].score='0';assert.equal(build(p).options[0].score,2.3);
 const q=copy();q.sources=[];assert.equal(build(q).options[0].score,null);
});
test('normalization, third option, contradictions and malformed controls',()=>{
 const p=copy();p.criteria.forEach(c=>c.weight/=5);assert.equal(build(p).options[0].score,3.9);
 p.options.push({...structuredClone(p.options[0]),name:'C'});assert.equal(build(p).options.length,3);
 p.contradiction='unresolved';assert.match(note(build(p)),/Contradiction non résolue/);
 for(const modify of [p=>p.criteria[0].weight=0,p=>p.options[0].ratings[0].score='6',p=>p.sources[0].url='javascript:alert(1)',p=>p.sources[0].date='2026-02-31',p=>p.sources[0].type='__proto__',p=>p.options[1].name=p.options[0].name]){const x=copy();modify(x);assert.ok(build(x).errors.length);}
});
test('CSV formula protection, Markdown escaping, local fail-closed',()=>{
 assert.equal(cell('=1+1'),"\"'=1+1\"");assert.equal(cell('a;"b"'),'"a;""b"""');
 const p=copy();p.question='<img src=x onerror=alert(1)>';assert.match(note(build(p)),/\\<img/);
 const js=readFileSync(new URL('../assets/matrix-builder.js',import.meta.url),'utf8'),html=readFileSync(new URL('../outils/matrice-sources.html',import.meta.url),'utf8');
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|innerHTML/);
 assert.match(html,/<fieldset id="matrixFields" disabled>/);assert.doesNotMatch(html,/<(?:input|select|textarea)[^>]+name=/);
});