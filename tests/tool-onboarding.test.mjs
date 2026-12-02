import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const specs=[{"slug":"redaction","file":"assistant-messages","case":"artisan","form":"messageForm","download":"saveMessage","heading":"resultTitle","first":"formTitle"},{"slug":"visuel","file":"brief-visuel","case":"atelier","form":"visualForm","download":"downloadVisualSvg","heading":"tool-result","first":"tool-parameters"},{"slug":"sites-web","file":"cadrage-site","case":"artisan","form":"siteForm","download":"downloadSite","heading":"resultTitle","first":"projectTitle"},{"slug":"video-audio","file":"storyboard","case":"artisan","form":"storyForm","download":"storyCsv","heading":"tool-result","first":"tool-parameters"},{"slug":"automatisation","file":"cartographe-flux","case":"devis","form":"flowForm","download":"downloadFlowMd","heading":"flowResultTitle","first":"flowPlanTitle"},{"slug":"recherche-analyse","file":"matrice-sources","case":"prestataires","form":"matrixForm","download":"matrixMd","heading":"tool-result","first":"tool-parameters"}];
test('six cards, distinct free and product links, no nested anchors',()=>{
 const hub=read('produit.html');
 const cards=[...hub.matchAll(/<article class="collection-choice"[\s\S]*?<\/article>/g)];
 assert.equal(cards.length,6);
 for(const d of specs){const card=cards.find(m=>m[0].includes('href="./pack-'+d.slug+'.html"'))?.[0];assert.ok(card);assert.match(card,/<\/a><a class="collection-try"/);assert.ok(card.includes('href="./outils/'+d.file+'.html#cas-'+d.case+'"'));assert.equal((card.match(/<a\b/g)||[]).length,2);}
});
test('all six tools have local guide, anchors and export-gated jump',()=>{
 for(const d of specs){const h=read('outils/'+d.file+'.html');assert.match(h,/class="tool-start"/);assert.match(h,/ne sont pas sauvegardés/);assert.match(h,/assets\/tool-onboarding.js/);assert.ok(h.includes('data-tool-form id="'+d.form+'"'));assert.ok(h.includes('id="'+d.download+'" data-tool-export'));assert.ok(h.includes('id="'+d.heading+'" class="tool-focus" tabindex="-1"'));assert.ok(h.includes('href="#'+d.heading+'" hidden'));assert.ok(h.includes('href="#'+d.first+'"'));assert.doesNotMatch(h,/<(?:input|select|textarea)[^>]+name=/);}
 const js=read('assets/tool-onboarding.js');assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML|history\.pushState/);assert.match(js,/MutationObserver/);
});