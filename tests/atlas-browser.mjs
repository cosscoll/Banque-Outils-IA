import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync,readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const evidence=join(root,'qa-screenshots');
mkdirSync(evidence,{recursive:true});
const pages=['index.html','produit.html','contact.html','catalogue.html','fiches.html','parcours.html','avancement.html','pack-redaction.html','pack-visuel.html','pack-sites-web.html','pack-video-audio.html','pack-automatisation.html','pack-recherche-analyse.html','outils/assistant-messages.html','outils/cadrage-site.html','outils/cartographe-flux.html','outils/brief-visuel.html','outils/storyboard.html','outils/matrice-sources.html','livraison.html'];
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const open=async(page,path)=>page.goto(pathToFileURL(join(root,path)).href,{waitUntil:'domcontentloaded'});
let checked=0;
try{
  for(const width of [1440,390]){
    const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await open(page,'index.html');
    assert.equal(await page.locator('.op-card').count(),5,'Cinq cartes du héros');
    assert.equal(await page.locator('h1').count(),1,'Un H1');
    await page.locator('#kineticToggle').click();
    assert.equal(await page.locator('#kineticToggle').getAttribute('aria-pressed'),'true','Bouton ouvre la scène');
    const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,header:getComputedStyle(document.querySelector('.global-header')).position,open:document.querySelector('#kineticStage').dataset.open}));
    assert.ok(result.overflow<=4,'Accueil : débordement horizontal '+width+' '+result.overflow);
    assert.equal(result.open,'true','Hero state');
    assert.equal(errors.length,0,'Accueil : erreurs JS '+errors.join('; '));
    await page.screenshot({path:join(evidence,'home-'+width+'.png'),fullPage:true});
    if(width===390){
      const nav=page.locator('.global-menu-toggle');
      await nav.click();
      assert.equal(await nav.getAttribute('aria-expanded'),'true','Menu mobile ouvert');
      assert.equal(await page.locator('#global-mobile-nav').isVisible(),true);
      await page.keyboard.press('Escape');
      assert.equal(await nav.getAttribute('aria-expanded'),'false','Menu mobile refermé');
    }
    console.log('PASS accueil',width,JSON.stringify(result));
    await page.close();
    checked++;
  }

  for(const p of pages){
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await open(page,p);
    const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,h1:document.querySelectorAll('h1').length}));
    assert.equal(result.h1,1,p+' : H1');
    assert.ok(result.overflow<=4,p+' : débordement '+result.overflow);
    assert.equal(errors.length,0,p+' : erreurs JS '+errors.join('; '));
    console.log('PASS mobile',p,JSON.stringify(result));
    await page.close();
    checked++;
  }

  const catalogue=await browser.newPage({viewport:{width:1280,height:850}});
  await open(catalogue,'catalogue.html');
  assert.equal(await catalogue.locator('.resource:visible').count(),6,'Six suggestions au chargement');
  await catalogue.locator('#showAllTools').click();
  assert.equal(await catalogue.locator('.resource:visible').count(),18,'18 outils accessibles');
  await catalogue.locator('#toolQuery').fill('site web');
  assert.ok((await catalogue.locator('.resource:visible').count())>0,'Recherche locale fonctionnelle');
  await catalogue.locator('#resetQuery').click();
  console.log('PASS recherche, expansion, reset');
  await catalogue.close();
  checked++;

  const showroom=await browser.newPage({viewport:{width:1280,height:850}});
  await open(showroom,'pack-redaction.html');
  await showroom.locator('[data-focus-card="0"]').click();
  assert.equal(await showroom.locator('[data-focus-card="0"]').getAttribute('aria-pressed'),'true');
  const initial=await showroom.locator('#demo-result').innerText();
  await showroom.locator('#demo-action').click();
  assert.notEqual(await showroom.locator('#demo-result').innerText(),initial,'Démo change le contenu');
  assert.equal(await showroom.locator('.showroom-case').count(),3,'Trois exercices publics');
  await showroom.locator('.showroom-case[href$="#cas-commerce"]').click();
  assert.match(await showroom.locator('#business').inputValue(),/Librairie des Rives/,'Lien préremplit le cas sans envoi');
  assert.equal(await showroom.locator('#messageOutput').inputValue(),'');
  await open(showroom,'pack-redaction.html');
  await showroom.screenshot({path:join(evidence,'showroom-redaction.png'),fullPage:true});
  console.log('PASS showroom interactif');
  await showroom.close();
  checked++;
  const generator=await browser.newPage({viewport:{width:390,height:844}});
  await open(generator,'outils/assistant-messages.html');
  await generator.locator('#messageForm button[type="submit"]').click();
  assert.match(await generator.locator('#messageOutput').inputValue(),/Objet :/,'Génération e-mail');
  assert.equal(await generator.locator('#saveMessage').isEnabled(),true,'Export déverrouillé');
  await generator.locator('#channel').selectOption('post');
  await generator.locator('#messageForm button[type="submit"]').click();
  assert.doesNotMatch(await generator.locator('#messageOutput').inputValue(),/Objet :/,'Changement de format');
  // Three public cases, edited output protection, checklist and byte-exact download.
  await generator.locator('#messageCase').selectOption('consultant');
  await generator.locator('#loadMessageCase').click();
  await generator.locator('#messageForm button[type="submit"]').click();
  assert.match(await generator.locator('#messageOutput').inputValue(),/Studio Cap/);
  const review=generator.locator('#reviewChecklist input').first();
  await review.check();
  assert.match(await generator.locator('#reviewStatus').innerText(),/1\/5/);
  const custom='Texte édité : é, œ, 20 €.';
  await generator.locator('#messageOutput').fill(custom);
  assert.equal(await review.isChecked(),false);
  generator.once('dialog',dialog=>dialog.dismiss());
  await generator.locator('#messageForm button[type="submit"]').click();
  assert.equal(await generator.locator('#messageOutput').inputValue(),custom,'Annulation conserve le brouillon');
  const download=generator.waitForEvent('download');
  await generator.locator('#saveMessage').click();
  assert.equal(readFileSync(await (await download).path(),'utf8'),custom,'Export UTF-8 du brouillon édité');
  await generator.context().setOffline(true);
  generator.once('dialog',dialog=>dialog.accept());
  await generator.locator('#messageForm button[type="submit"]').click();
  assert.match(await generator.locator('#messageOutput').inputValue(),/Studio Cap/,'Génération après coupure réseau');
  await generator.context().setOffline(false);
  await generator.locator('#guide summary').click();
  assert.equal(await generator.locator('#guide').getAttribute('open'),'');
  await generator.screenshot({path:join(evidence,'outil-messages-mobile.png'),fullPage:true});
  console.log('PASS générateur de messages interactif mobile, protection brouillon, checklist, export UTF-8, hors ligne');
  const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:800}});
  await open(nojs,'outils/assistant-messages.html');
  assert.equal(await nojs.locator('#business').isDisabled(),true,'Sans JavaScript : champ bloqué');
  assert.equal(await nojs.locator('#messageForm button[type="submit"]').isDisabled(),true,'Sans JavaScript : pas de soumission native');
  await nojs.close();
  await generator.close();
  checked++;


  // Chemin de découverte préachat — il doit rester non transactionnel.
  for(const width of [390,1440]){
    const journey=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
    const errors=[];
    journey.on('pageerror',error=>errors.push(error.message));
    await open(journey,'index.html');
    await journey.locator('.kinetic-button').click();
    assert.ok(journey.url().includes('produit.html#collections'),'Héros → six collections');
    assert.equal(await journey.locator('.collection-tile').count(),6);
    assert.equal(await journey.locator('#comment-acheter').count(),0,'Aucune étape superflue');
    assert.equal(await journey.locator('.collection-tile').count(),6,'Six objectifs lisibles');
    assert.ok(await journey.locator('.hub-status').isVisible(),'Disponibilité comprise');
    await journey.locator('.collection-tile').first().click();
    assert.ok(journey.url().includes('pack-redaction.html'),'Collection → rédaction');
    assert.equal(await journey.locator('.shop-status').innerText(),'En préparation · Aucun achat ou précommande possible');
    assert.equal(await journey.locator('.showroom-progress').count(),0,'Navigation doublon retirée');
    await journey.locator('.showroom-action.primary').click();
    assert.ok(journey.url().includes('/outils/assistant-messages.html'),'Rédaction → outil réel');
    assert.ok(await journey.locator('#messageForm').count());
    const overflow=await journey.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=4,'Parcours : débordement '+width+' '+overflow);
    assert.equal(errors.length,0,'Erreurs JS du parcours '+width+': '+errors.join('; '));
    await journey.screenshot({path:join(evidence,'achat-parcours-'+width+'.png'),fullPage:true});
    await journey.close();
    checked++;
  }
  for(const slug of ['visuel','sites-web','video-audio','automatisation','recherche-analyse']){
    const p=await browser.newPage({viewport:{width:390,height:844}});
    await open(p,'pack-'+slug+'.html');
    assert.ok(await p.locator('.shop-facts').count(),'Contenu de '+slug+' expliqué');
    const cta=p.locator('.showroom-buy-options > a').first();
    assert.equal(await cta.getAttribute('href'),'#exemple','Pas de tunnel GitHub public depuis '+slug);
    assert.equal(await p.locator('.shop-back-link').getAttribute('href'),'./produit.html#collections');
    await cta.click();
    assert.ok(p.url().includes('#exemple'),'Démo atteinte : '+slug);
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=4,'Débordement fiche '+slug+': '+overflow);
    await p.close();
    checked++;
  }


  // Cadrage Site: product route, real downloads and isolated preview at four widths.
  for(const width of [320,390,768,1440]){
    const page=await browser.newPage({viewport:{width,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await open(page,'pack-sites-web.html');await page.locator('.showroom-case[href$="#cas-commerce"]').click();
    assert.match(await page.locator('#site-business').inputValue(),/Librairie des Rives/);
    await page.locator('#siteForm button[type="submit"]').click();
    assert.match(await page.locator('#siteBrief').innerText(),/Arborescence/);
    const frame=page.frameLocator('#sitePreview');assert.match(await frame.locator('h1').innerText(),/Librairie des Rives/);
    assert.equal(await frame.locator('a.button').getAttribute('href'),'about:srcdoc#contact');
    await frame.locator('a.button').click();
    assert.ok(await frame.locator('#contact').isVisible());
    const download=page.waitForEvent('download');await page.locator('#downloadSite').click();const file=await download;
    const exported=readFileSync(await file.path(),'utf8');assert.match(exported,/<!doctype html>/);assert.match(exported,/Librairie des Rives/);assert.ok(exported.includes('href="#contact"'));assert.ok(!exported.includes('about:srcdoc'));
    const brief=page.waitForEvent('download');await page.locator('#downloadBrief').click();assert.match(readFileSync(await (await brief).path(),'utf8'),/Checklist de contenu/);
    const standalone=await browser.newPage({viewport:{width,height:850}});const requests=[];standalone.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    await standalone.setContent(exported);assert.equal(await standalone.locator('h1').count(),1);
    assert.ok(await standalone.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=2,'Export sans débordement '+width);
    assert.equal(requests.length,0,'Export autonome sans réseau');await standalone.close();
    await page.locator('#site-offer').fill('<img src=x onerror=alert(1)>');assert.equal(await page.locator('#downloadSite').isDisabled(),true);
    await page.locator('#siteForm button[type="submit"]').click();assert.equal(await frame.locator('img').count(),0);assert.match(await frame.locator('main').innerText(),/<img src=x onerror=alert\(1\)>/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4,'Outil sans débordement '+width);
    assert.deepEqual(errors,[]);if(width===390||width===1440)await page.screenshot({path:join(evidence,'cadrage-site-'+width+'.png'),fullPage:true});await page.close();checked++;
  }
  const disabledSite=await browser.newPage({javaScriptEnabled:false});await open(disabledSite,'outils/cadrage-site.html');assert.equal(await disabledSite.locator('#site-business').isDisabled(),true);await disabledSite.close();

  // Cartographe du flux: functional routes and exports, not real automations.
  for(const width of [320,390,768,1440]){
    const page=await browser.newPage({viewport:{width,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await open(page,'pack-automatisation.html');await page.locator('.showroom-case[href$="#cas-devis"]').click();
    assert.match(await page.locator('#flow-title').inputValue(),/Demande de devis/);
    const run=()=>page.locator('#flowForm button[type="submit"]').click();
    await run();assert.equal(await page.locator('#flowOutcome').getAttribute('data-outcome'),'success');
    assert.equal(await page.locator('#flowTrace li[data-state="simulated"]').count(),1);
    const json=page.waitForEvent('download');await page.locator('#downloadFlowJson').click();const exported=JSON.parse(readFileSync(await (await json).path(),'utf8'));
    assert.equal(exported.realAction,false);assert.equal(exported.executable,false);assert.equal(exported.outcome,'success');
    const md=page.waitForEvent('download');await page.locator('#downloadFlowMd').click();assert.match(readFileSync(await (await md).path(),'utf8'),/Aucune action réelle/);
    await run();assert.equal(await page.locator('#flowOutcome').getAttribute('data-outcome'),'duplicate');
    for(const [scenario,approval,expected] of [['missing','accepted','missing'],['condition','accepted','condition'],['duplicate','accepted','duplicate'],['normal','refused','refused'],['normal','timeout','timeout'],['error','accepted','error']]){
      await page.locator('#flowReference').fill('TEST-'+expected);await page.locator('#flowScenario').selectOption(scenario);await page.locator('#flowApproval').selectOption(approval);
      assert.equal(await page.locator('#downloadFlowJson').isDisabled(),true);
      await run();assert.equal(await page.locator('#flowOutcome').getAttribute('data-outcome'),expected);assert.equal(await page.locator('#flowTrace li[data-state="simulated"]').count(),0);
    }
    await page.locator('#flow-draft').fill('<img src=x onerror=alert(1)>');await page.locator('#flowScenario').selectOption('normal');await page.locator('#flowApproval').selectOption('accepted');await run();
    assert.equal(await page.locator('#flowTrace img').count(),0);assert.match(await page.locator('#flowTrace').innerText(),/<img src=x/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4,'Flux sans débordement '+width);assert.deepEqual(errors,[]);
    if(width===390||width===1440)await page.screenshot({path:join(evidence,'cartographe-flux-'+width+'.png'),fullPage:true});await page.close();checked++;
  }
  const noFlow=await browser.newPage({javaScriptEnabled:false});await open(noFlow,'outils/cartographe-flux.html');assert.equal(await noFlow.locator('#flow-title').isDisabled(),true);await noFlow.close();

  // Brief Visuel — four sizes, real image and brief downloads.
  for(const width of [320,390,768,1440]){
    const page=await browser.newPage({viewport:{width,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await open(page,'pack-visuel.html');await page.locator('.showroom-case[href$="#cas-menu"]').click();
    assert.equal(await page.locator('#visual-title').inputValue(),'La carte du jour');
    const run=()=>page.locator('#visualForm button[type="submit"]').click();
    for(const [format,w,h] of [['post',1080,1080],['affiche',1080,1350],['banniere',1600,600],['miniature',1280,720]]){
      await page.locator('#visual-format').selectOption(format);await run();
      await page.waitForFunction(()=>document.querySelector('#visualPreview').naturalWidth>0);
      assert.equal(await page.locator('#visualPreview').evaluate(n=>n.naturalWidth),w);
      assert.equal(await page.locator('#visualPreview').evaluate(n=>n.naturalHeight),h);
      const d=page.waitForEvent('download');await page.locator('#downloadVisualSvg').click();const svg=readFileSync(await (await d).path(),'utf8');
      assert.ok(svg.includes('width="'+w+'" height="'+h+'"'));assert.match(svg,/La carte du jour/);assert.doesNotMatch(svg,/<script|<foreignObject|<image/);
    }
    const png=page.waitForEvent('download');await page.locator('#downloadVisualPng').click();const bytes=readFileSync(await (await png).path());assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),1280);assert.equal(bytes.readUInt32BE(20),720);
    const md=page.waitForEvent('download');await page.locator('#downloadVisualMd').click();assert.match(readFileSync(await (await md).path(),'utf8'),/Checklist|Avant diffusion/);
    await page.locator('#visual-foreground').fill('#f2f5ec');await run();assert.match(await page.locator('#visualStatus').innerText(),/Contraste/);assert.equal(await page.locator('#downloadVisualSvg').isDisabled(),true);
    await page.locator('#visual-foreground').fill('#25382e');await page.locator('#visual-title').fill('<script>alert(1)</script>');await run();await page.waitForFunction(()=>document.querySelector('#visualPreview').naturalWidth>0);
    const safe=page.waitForEvent('download');await page.locator('#downloadVisualSvg').click();const s=readFileSync(await (await safe).path(),'utf8');assert.doesNotMatch(s,/<script/);assert.match(s,/&lt;/);
    await page.locator('#visual-title').fill('Une nouvelle sélection');assert.equal(await page.locator('#downloadVisualSvg').isDisabled(),true);await run();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4,'Visuel sans débordement '+width);assert.deepEqual(errors,[]);
    if(width===390||width===1440)await page.screenshot({path:join(evidence,'brief-visuel-'+width+'.png'),fullPage:true});await page.close();checked++;
  }
  const noVisual=await browser.newPage({javaScriptEnabled:false});await open(noVisual,'outils/brief-visuel.html');assert.equal(await noVisual.locator('#visual-title').isDisabled(),true);await noVisual.close();

  // Storyboard: actual CSV, TXT and SRT, editing and duration checks.
  for(const width of [320,390,768,1440]){
    const page=await browser.newPage({viewport:{width,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await open(page,'pack-video-audio.html');await page.locator('.showroom-case[href$="#cas-artisan"]').click();
    assert.match(await page.locator('#story-title').inputValue(),/Découvrir un artisan/);
    const run=()=>page.locator('#storyForm button[type="submit"]').click();
    await run();assert.match(await page.locator('#storySummary').innerText(),/30 s \/ 30 s/);assert.equal(await page.locator('#storyTimeline li').count(),4);
    for(const [id,pattern] of [['storyCsv',/Début \(s\)/],['storyTxt',/SCRIPT DE VOIX OFF/],['storySrt',/00:00:25,000 --> 00:00:30,000/]]){
      const d=page.waitForEvent('download');await page.locator('#'+id).click();assert.match(readFileSync(await (await d).path(),'utf8'),pattern);
    }
    await page.locator('#storyShots [data-field="duration"]').first().fill('6');
    assert.equal(await page.locator('#storyCsv').isDisabled(),true);await run();assert.equal(await page.locator('#storySummary').getAttribute('data-state'),'over');
    await page.locator('#storyShots [data-move="down"]').first().click();await run();assert.match(await page.locator('#storyTimeline li').first().innerText(),/Le geste/);
    await page.locator('#addStoryShot').click();assert.equal(await page.locator('#storyShots .story-shot').count(),5);await page.locator('#storyShots [data-remove]').last().click();assert.equal(await page.locator('#storyShots .story-shot').count(),4);
    await page.locator('#storyShots [data-field="title"]').first().fill('=HYPERLINK("https://example.invalid")');
    await run();const d=page.waitForEvent('download');await page.locator('#storyCsv').click();const csv=readFileSync(await (await d).path(),'utf8');assert.ok(csv.includes("\"'=HYPERLINK(\"\"https://example.invalid\"\")\""));
    await page.locator('#storyShots [data-field="action"]').first().fill('<img src=x onerror=alert(1)>');await run();assert.equal(await page.locator('#storyTimeline img').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4,'Storyboard sans débordement '+width);assert.deepEqual(errors,[]);
    if(width===390||width===1440)await page.screenshot({path:join(evidence,'storyboard-'+width+'.png'),fullPage:true});await page.close();checked++;
  }
  const noStory=await browser.newPage({javaScriptEnabled:false});await open(noStory,'outils/storyboard.html');assert.equal(await noStory.locator('#story-title').isDisabled(),true);await noStory.close();

  // Matrice de sources: scores, missing data and actual exports.
  for(const width of [320,390,768,1440]){
    const page=await browser.newPage({viewport:{width,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await open(page,'pack-recherche-analyse.html');await page.locator('.showroom-case[href$="#cas-prestataires"]').click();
    const run=()=>page.locator('#matrixForm button[type="submit"]').click();await run();
    assert.match(await page.locator('#matrixResults').innerText(),/3\.90 \/ 5/);
    assert.match(await page.locator('#matrixAlerts').innerText(),/date manquant/);
    for(const [id,pattern] of [['matrixCsv',/Évaluation/],['matrixMd',/Historique des sources/]]){
      const d=page.waitForEvent('download');await page.locator('#'+id).click();assert.match(readFileSync(await (await d).path(),'utf8'),pattern);
    }
    await page.locator('#rating-0-0-score').fill('');assert.equal(await page.locator('#matrixCsv').isDisabled(),true);await run();
    assert.match(await page.locator('#matrixSummary').innerText(),/aucun classement/);assert.match(await page.locator('#matrixResults').innerText(),/Indéterminé/);
    await page.locator('#rating-0-0-score').fill('0');await run();assert.match(await page.locator('#matrixResults').innerText(),/2\.30 \/ 5/);
    await page.locator('#matrix-contradiction').selectOption('unresolved');await run();assert.match(await page.locator('#matrixAlerts').innerText(),/Contradiction non résolue/);
    await page.locator('#matrixThird').check();assert.equal(await page.locator('#option-2-name').isEnabled(),true);await page.locator('#matrixThird').uncheck();
    await page.locator('#option-0-name').fill('<img src=x onerror=alert(1)>');await run();assert.equal(await page.locator('#matrixResults img').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4,'Matrice sans débordement '+width);assert.deepEqual(errors,[]);
    if(width===390||width===1440)await page.screenshot({path:join(evidence,'matrice-sources-'+width+'.png'),fullPage:true});await page.close();checked++;
  }
  const noMatrix=await browser.newPage({javaScriptEnabled:false});await open(noMatrix,'outils/matrice-sources.html');assert.equal(await noMatrix.locator('#matrix-question').isDisabled(),true);await noMatrix.close();

  // Cross-tool recipe: all 18 public examples and keyboard-friendly result navigation.
  const crossSpecs=[{"file":"assistant-messages","case":"artisan","cases":["artisan","commerce","consultant"],"form":"messageForm","output":"messageOutput","download":"saveMessage","heading":"resultTitle","first":"formTitle"},{"file":"brief-visuel","case":"atelier","cases":["atelier","menu","saison"],"form":"visualForm","output":"visualBrief","download":"downloadVisualSvg","heading":"tool-result","first":"tool-parameters"},{"file":"cadrage-site","case":"artisan","cases":["artisan","commerce","consultant"],"form":"siteForm","output":"siteBrief","download":"downloadSite","heading":"resultTitle","first":"projectTitle"},{"file":"storyboard","case":"artisan","cases":["artisan","tutoriel","visite"],"form":"storyForm","output":"storyResult","download":"storyCsv","heading":"tool-result","first":"tool-parameters"},{"file":"cartographe-flux","case":"devis","cases":["devis","rappel","reponse"],"form":"flowForm","output":"flowTrace","download":"downloadFlowMd","heading":"flowResultTitle","first":"flowPlanTitle"},{"file":"matrice-sources","case":"prestataires","cases":["prestataires","concurrence","logiciel"],"form":"matrixForm","output":"matrixNote","download":"matrixMd","heading":"tool-result","first":"tool-parameters"}];
  for(const width of [390,1440]){
    const hub=await browser.newPage({viewport:{width,height:844}});await open(hub,'produit.html');
    assert.equal(await hub.locator('.collection-choice').count(),6);
    for(const d of crossSpecs){
      const page=await browser.newPage({viewport:{width,height:844}}),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));
      await open(page,'produit.html');await page.locator('.collection-try[href$="/'+d.file+'.html#cas-'+d.case+'"]').click();
      assert.equal(await page.locator('.tool-start').count(),1);
      assert.equal(await page.locator('#tool-result-jump').isVisible(),false);
      page.on('request',r=>{if(['fetch','xhr'].includes(r.resourceType()))requests.push(r.url())});
      await page.locator('#'+d.form+' button[type="submit"]').click();await page.locator('#tool-result-jump').waitFor({state:'visible'});
      assert.equal(await page.locator('#'+d.download).isEnabled(),true);
      await page.locator('#tool-result-jump').focus();await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(()=>document.activeElement.id),d.heading);
      assert.ok(await page.evaluate(id=>{const el=document.getElementById(id);const r=el.getBoundingClientRect();return r.top>=0&&r.top<innerHeight},d.heading));
      assert.ok(page.url().endsWith('#cas-'+d.case),'Do not replace preset hash');
      await page.locator('.tool-return').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),d.first);
      assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
      if(width===390)for(const example of d.cases.filter(c=>c!==d.case)){
        const caseURL=pathToFileURL(join(root,'outils',d.file+'.html'));caseURL.hash='cas-'+example;
        await page.goto(caseURL.href,{waitUntil:'domcontentloaded'});
        // Force a new document when only a fragment changed.
        await page.reload({waitUntil:'domcontentloaded'});
        await page.locator('#'+d.form+' button[type="submit"]').click();await page.locator('#tool-result-jump').waitFor({state:'visible'});
        assert.equal(await page.locator('#'+d.download).isEnabled(),true,'Case '+d.file+'/'+example);
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4);
      await page.close();checked++;
    }
    await hub.screenshot({path:join(evidence,'product-direct-tools-'+width+'.png'),fullPage:true});await hub.close();
  }

  // Préparation de la livraison : information publique, sans transaction.
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:844},javaScriptEnabled:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await open(page,'produit.html');await page.locator('#delivery-info').click();
    assert.ok(page.url().endsWith('/livraison.html'));
    assert.match(await page.locator('#deliveryStatus').innerText(),/Vente et livraison non activées/);
    assert.equal(await page.locator('.delivery-steps li').count(),4);assert.equal(await page.locator('form,input,[download]').count(),0);
    await page.locator('.delivery-faq summary').nth(1).focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.delivery-faq details').nth(1).getAttribute('open'),'');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4);assert.deepEqual(errors,[]);
    if(width===390||width===1440)await page.screenshot({path:join(evidence,'delivery-preview-'+width+'.png'),fullPage:true});
    await page.locator('.delivery-cta').click();assert.ok(page.url().endsWith('produit.html#collections'));await page.close();checked++;
  }

  // Inventaires candidats : les six contenus restent informatifs.
  const offerSpecs=[{"slug":"redaction","count":12,"unit":"modèles de texte","fileCount":29},{"slug":"visuel","count":10,"unit":"gabarits SVG","fileCount":28},{"slug":"sites-web","count":10,"unit":"sections HTML","fileCount":24},{"slug":"video-audio","count":10,"unit":"scripts","fileCount":30},{"slug":"automatisation","count":10,"unit":"modèles de flux","fileCount":23},{"slug":"recherche-analyse","count":10,"unit":"matrices CSV","fileCount":35}];
  for(const width of [390,1440]){
    const page=await browser.newPage({viewport:{width,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
    for(const d of offerSpecs){
      await open(page,'produit.html');await page.locator('.collection-tile[href$="pack-'+d.slug+'.html"]').click();
      const section=page.locator('.candidate-detail');await section.scrollIntoViewIfNeeded();
      assert.match(await section.innerText(),new RegExp(d.count+' '+d.unit));
      assert.ok((await section.innerText()).includes(d.fileCount+' fichiers au total'));
      assert.match(await section.innerText(),/Ce qui n'est pas inclus/);
      assert.match(await page.locator('.shop-unavailable').innerText(),/Prix : non fixé/);
      assert.equal(await page.locator('a[href$=".zip"],a[href*="checkout"]').count(),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4);
    }
    await page.screenshot({path:join(evidence,'candidate-offers-'+width+'.png'),fullPage:true});
    assert.deepEqual(errors,[]);await page.close();checked++;
  }

  // Aide locale : 36 combinaisons, aucune transmission, aucun formulaire.
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:844}}),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:\/\//.test(r.url()))requests.push(r.url())});await open(page,'contact.html');
    assert.equal(await page.locator('#supportResolve').isDisabled(),true);
    for(const bank of ['redaction','visuel','sites-web','video-audio','automatisation','recherche-analyse']){
      await page.locator('#supportBank').selectOption(bank);
      for(const issue of ['start','generate','export','lost','meaning','purchase']){
        await page.locator('#supportIssue').selectOption(issue);
        await page.locator('#supportResolve').click();
        assert.equal(await page.locator('#supportAction').isVisible(),true);assert.equal(await page.evaluate(()=>document.activeElement.id),'supportResultTitle');
        const href=await page.locator('#supportAction').getAttribute('href');assert.ok(issue==='purchase'?href==='./livraison.html':href.startsWith('./outils/'));
      }
    }
    assert.equal(await page.locator('form,input,textarea').count(),0);assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=4);
    if(width!==320)await page.screenshot({path:join(evidence,'support-guide-'+width+'.png'),fullPage:true});
    await page.close();checked++;
  }
  const offlineHelp=await browser.newPage({javaScriptEnabled:false});await open(offlineHelp,'contact.html');assert.equal(await offlineHelp.locator('#supportBank').isDisabled(),true);assert.equal(await offlineHelp.locator('.support-links>div a').count(),6);await offlineHelp.close();

  // Le modèle est externe : tests d'interface avec un vrai contrat HTTP simulé,
  // sans appel payant ni fausses réponses locales dans l'application.
  const attachModel=async(page,requests)=>{
    await page.route('**/api/chat',async route=>{
      const method=route.request().method();
      const headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'Content-Type'};
      if(method==='OPTIONS')return route.fulfill({status:204,headers,body:''});
      if(method==='GET')return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ready:true,modelKind:'generative'})});
      const body=JSON.parse(route.request().postData()||'{}');
      requests.push(body);
      const isSecond=body.messages?.length>1;
      const mock={
        reply:isSecond?'Pour votre communication, préparez une newsletter qui présente votre activité.':'Pour votre atelier, un site vitrine peut présenter les réalisations et faciliter les contacts.',
        products:isSecond?[{id:'redaction',name:'Rédaction & communication',url:'/pack-redaction.html'}]:[{id:'web',name:'Sites web & prototypes',url:'/pack-sites-web.html'}]
      };
      return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(mock)});
    });
  };
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:850},deviceScaleFactor:1});
    const requests=[],errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await attachModel(page,requests);
    await open(page,'index.html');
    const toggle=page.locator('#productGuideToggle');
    assert.equal(await toggle.count(),1);
    await toggle.click();
    assert.equal(await page.locator('#productGuidePanel').isVisible(),true);
    const rect=await page.locator('#productGuidePanel').boundingBox();
    assert.ok(rect.x>=-1&&rect.x+rect.width<=width+1,'Panneau dans le viewport '+width);
    await page.locator('#productGuideInput').fill('Créer un site vitrine pour mon atelier');
    await page.locator('#productGuideSend').click();
    assert.equal(requests.length,0,'Consentement nécessaire avant envoi '+width);
    assert.match(await page.locator('#productGuideStatus').innerText(),/accord d’envoi/);
    await page.locator('#productGuideConsent').check();
    await page.locator('#productGuideSend').click();
    await page.locator('.product-guide-result').first().waitFor();
    assert.equal(requests.length,1,'Première requête modèle');
    assert.equal(requests[0].messages[0].content,'Créer un site vitrine pour mon atelier');
    assert.equal(await page.locator('.product-guide-result a').last().getAttribute('href'),'./pack-sites-web.html');
    await page.locator('#productGuideInput').fill('Et comment préparer une newsletter ?');
    await page.locator('#productGuideSend').click();
    await page.waitForFunction(()=>document.querySelectorAll('.product-guide-result').length===2);
    assert.equal(requests.length,2,'Seconde requête modèle');
    assert.equal(requests[1].messages.length,3,'Le contexte du premier échange est transmis');
    assert.match(requests[1].messages[1].content,/site vitrine/);
    assert.equal(await page.locator('.product-guide-result a').last().getAttribute('href'),'./pack-redaction.html');
    await page.locator('#productGuideReset').click();
    assert.equal(await page.locator('.product-guide-result').count(),0,'Reset');
    await page.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    assert.equal(errors.length,0,'Aucune erreur JS '+width+': '+errors.join('; '));
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=4,'Chatbot sans débordement '+width+': '+overflow);
    await toggle.click();
    await page.screenshot({path:join(evidence,'chatbot-generatif-'+width+'.png'),fullPage:false});
    await page.close();checked++;
  }
  // Cancellation race: a delayed reply must never reappear after reset, close or withdrawal.
  for(const action of ['reset','close','withdraw']){
    const page=await browser.newPage({viewport:{width:390,height:844}});const seen=[],errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    let release,first=true;const gate=new Promise(r=>release=r);
    await page.route('**/api/chat',async route=>{
      const headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'Content-Type'};
      if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers,body:''});
      seen.push(route.request().method());
      const delayed=first;first=false;if(delayed)await gate;
      try{await route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({reply:delayed?'ANCIENNE REPONSE':'NOUVELLE REPONSE',products:[{id:'constructor'},{id:'web'}]})});}catch{}
    });
    await open(page,'index.html');await page.locator('#productGuideToggle').click();
    assert.deepEqual(seen,[]);await page.locator('#productGuideConsent').check();
    await page.locator('#productGuideInput').fill('Ancienne question');await page.locator('#productGuideSend').click();
    await page.waitForFunction(()=>document.querySelector('.product-guide-thinking'));
    for(let i=0;i<50&&seen.length===0;i++)await page.waitForTimeout(20);
    assert.equal(seen.length,1);
    if(action==='reset')await page.locator('#productGuideReset').click();
    if(action==='close'){await page.locator('#productGuideClose').click();await page.locator('#productGuideToggle').click();}
    if(action==='withdraw'){await page.locator('#productGuideConsent').uncheck();assert.match(await page.locator('#productGuideStatus').innerText(),/Accord retiré/);await page.locator('#productGuideConsent').check();}
    await page.locator('#productGuideInput').fill('Nouvelle question');await page.locator('#productGuideSend').click();
    release();await page.waitForFunction(()=>document.querySelector('#productGuideMessages').textContent.includes('NOUVELLE REPONSE'));
    assert.doesNotMatch(await page.locator('#productGuideMessages').innerText(),/ANCIENNE REPONSE/);
    assert.equal(await page.locator('.product-guide-result').count(),1);assert.equal(await page.locator('.product-guide-result a').getAttribute('href'),'./pack-sites-web.html');
    assert.deepEqual(errors,[]);await page.close();checked++;
  }
  const hub=await browser.newPage({viewport:{width:390,height:844}});
  const hubReq=[];await attachModel(hub,hubReq);
  await open(hub,'produit.html');
  await hub.locator('[data-open-product-guide]').click();
  assert.equal(await hub.locator('#productGuidePanel').isVisible(),true);
  await hub.locator('#productGuideConsent').check();
  await hub.locator('.product-guide-choice').first().click();
  await hub.locator('.product-guide-result a').first().waitFor();
  assert.equal(hubReq.length,1);
  await hub.close();checked++;
  const product=await browser.newPage({viewport:{width:390,height:844}});
  const productReq=[];await attachModel(product,productReq);
  await open(product,'pack-automatisation.html');
  await product.locator('#productGuideToggle').click();
  await product.locator('#productGuideConsent').check();
  await product.locator('#productGuideInput').fill('Comment développer mon entreprise ?');
  await product.locator('#productGuideSend').click();
  await product.locator('.product-guide-result a').first().waitFor();
  assert.equal(productReq.length,1);
  await product.close();checked++;
}finally{
  await browser.close();
}
console.log('QA actuelle :',checked,'scénarios navigateur réussis. Captures : qa-screenshots/');
