import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const specs=[{"slug":"redaction","version":"V0.4","count":12,"unit":"modèles de texte","fileCount":29},{"slug":"visuel","version":"V0.1","count":10,"unit":"gabarits SVG","fileCount":28},{"slug":"sites-web","version":"V0.1","count":10,"unit":"sections HTML","fileCount":24},{"slug":"video-audio","version":"V0.1","count":10,"unit":"scripts","fileCount":30},{"slug":"automatisation","version":"V0.1","count":10,"unit":"modèles de flux","fileCount":23},{"slug":"recherche-analyse","version":"V0.1","count":10,"unit":"matrices CSV","fileCount":35}];
test('six candidate inventories state real counts and limits, no sale',()=>{
 const hub=read('produit.html');assert.equal(specs.reduce((n,d)=>n+d.fileCount,0),169);assert.equal(specs.reduce((n,d)=>n+d.count,0),62);
 assert.equal((hub.match(/class="candidate-mini"/g)||[]).length,6);
 for(const d of specs){
  const h=read('pack-'+d.slug+'.html');
  assert.match(h,/class="candidate-detail"/);assert.ok(h.includes(d.count+' '+d.unit+'. Trois cas pratiques.'));assert.ok(h.includes(d.fileCount+' fichiers au total'));assert.ok(h.includes('CANDIDAT PRIVÉ · '+d.version));assert.match(h,/Ce qui n'est pas inclus/);assert.match(h,/Pour l'utiliser/);assert.match(h,/non disponible à l'achat ou au téléchargement/);assert.match(h,/Prix : non fixé/);assert.doesNotMatch(h,/href="[^"]*\.zip|href="[^"]*checkout/i);
  assert.ok(hub.includes(d.count+' '+d.unit+' · 3 cas préparés'));
 }
});