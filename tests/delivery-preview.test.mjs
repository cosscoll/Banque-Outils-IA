import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('delivery is an information-only page, with no checkout or private asset link',()=>{
 const h=read('livraison.html'),hub=read('produit.html');
 assert.match(hub,/href="\.\/livraison\.html" id="delivery-info"/);
 assert.match(h,/Vente et livraison non activées/);
 assert.equal((h.match(/<details>/g)||[]).length,6);
 assert.doesNotMatch(h,/<(?:form|input|textarea|iframe)\b|download=|href="[^"]*\.zip|href="[^"]*checkout|api\/|type="password"/i);
 assert.match(h,/href="\.\/produit\.html#collections"/);assert.match(h,/pas les copies déjà enregistrées/);
});
