// Checks the exact GitHub Pages HTML deployed from the checked-out main
// and real, anonymous desktop/mobile Chromium interactions.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const url=process.env.SITE_URL,kind=process.env.SITE_KIND;
if(!['pack-pro','banque-ia'].includes(kind)||!['https://cosscoll.github.io/Pack-Proc-dures-Pro/','https://cosscoll.github.io/Banque-Outils-IA/'].includes(url)){console.error('Unrecognized public site configuration');process.exit(2)}
const hash=b=>createHash('sha256').update(b).digest('hex');
const out='artifacts/public-browser-smoke';await mkdir(out,{recursive:true});
const report={site:kind,url,started_at:new Date().toISOString(),main_html_match:false,desktop:false,mobile:false,files_match:{},errors:[]};
const expectedPaths=kind==='banque-ia'?['index.html','produit.html','pack-redaction.html','outils/assistant-messages.html','assets/message-generator.js','assets/product-showroom.css','pack-sites-web.html','outils/cadrage-site.html','assets/site-builder.js','assets/site-builder.css','pack-automatisation.html','outils/cartographe-flux.html','assets/flow-builder.js','assets/flow-builder.css','pack-visuel.html','outils/brief-visuel.html','assets/visual-builder.js','assets/visual-builder.css','pack-video-audio.html','outils/storyboard.html','assets/storyboard.js','assets/storyboard.css','pack-recherche-analyse.html','outils/matrice-sources.html','assets/matrix-builder.js','assets/matrix-builder.css','assets/tool-discovery.css','assets/tool-onboarding.css','assets/tool-onboarding.js','livraison.html','assets/delivery-preview.css','assets/candidate-details.css','contact.html','assets/contact-public.js','assets/support-guide.css','assets/product-advisor.js']:['index.html'];
try{
 const expected=Object.fromEntries(await Promise.all(expectedPaths.map(async path=>[path,hash(await readFile(path))])));
 for(let attempt=0;attempt<8;attempt++){
  report.files_match={};
  const results=await Promise.all(expectedPaths.map(async path=>{
   try{
    const target=new URL(path,url);target.searchParams.set('v',String(Date.now()));
    const r=await fetch(target,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'github-actions-public-pages-smoke'}});
    if(!r.ok||new URL(r.url).origin!==target.origin||new URL(r.url).pathname!==target.pathname)throw Error('HTTP '+r.status+' / unexpected location');
    const same=hash(Buffer.from(await r.arrayBuffer()))===expected[path];
    report.files_match[path]=same;
    return same?null:path+': content differs from checked-out main';
   }catch(e){report.files_match[path]=false;return path+': '+String(e.message||e)}
  }));
  report.errors=results.filter(Boolean);
  report.main_html_match=report.files_match['index.html']===true;
  if(report.errors.length===0)break;
  if(attempt<7)await new Promise(r=>setTimeout(r,20000));
 }
 if(expectedPaths.every(path=>report.files_match[path]===true)){
  report.errors=[];
  const {chromium}=await import('playwright');
  const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
  try{
   for(const mode of ['desktop','mobile']){
    const ctx=await browser.newContext({viewport:mode==='mobile'?{width:390,height:844}:{width:1360,height:850},isMobile:mode==='mobile',hasTouch:mode==='mobile',reducedMotion:'reduce'});
    const page=await ctx.newPage(),runtime=[];
    page.on('pageerror',e=>runtime.push(String(e.message||e)));
    try{
     const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
     if(!response||response.status()!==200)throw Error('Browser HTTP status '+(response?.status()??'none'));
     await page.locator('main h1').first().waitFor({state:'visible',timeout:12000});
     const metrics=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth,headings:document.querySelectorAll('h1').length}));
     if(metrics.pageWidth>metrics.viewport+4||metrics.headings!==1)throw Error('Viewport/heading regression '+JSON.stringify(metrics));
     if(kind==='pack-pro'){
      await page.locator('[data-scenario="pending"]').click();
      if(await page.locator('[data-scenario="pending"]').getAttribute('aria-pressed')!=='true')throw Error('Scenario button did not update aria-pressed');
      if(!(await page.locator('#flowStatus').innerText()).includes('EN ATTENTE'))throw Error('Scenario did not update business flow status');
     }else{
      if(await page.locator('.op-card').count()!==5)throw Error('Obscure Pop hero must show five cards');
      await page.locator('#kineticToggle').click();
      if(await page.locator('#kineticToggle').getAttribute('aria-pressed')!=='true')throw Error('Hero toggle did not update aria-pressed');
      if(await page.locator('#kineticStage').getAttribute('data-open')!=='true')throw Error('Five-card 3D CSS stage did not open');
      if(await page.locator('a[href="./produit.html"]').count()===0)throw Error('Products navigation missing');
      // Follow the public product route and exercise the real deployed writing tool.
      runtime.length=0;
      const productResponse=await page.goto(new URL('pack-redaction.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(productResponse?.status()!==200)throw Error('Writing product HTTP '+productResponse?.status());
      if(await page.locator('.showroom-case').count()!==3)throw Error('Missing three writing exercises');
      const exercised=mode==='desktop'?'artisan':'commerce';
      await page.locator('.showroom-case[href$="#cas-'+exercised+'"]').click();
      await page.waitForURL('**/outils/assistant-messages.html#cas-'+exercised);
      await page.locator('#loadMessageCase').waitFor({state:'visible'});
      const expectedName=mode==='desktop'?'Atelier des Cycles':'Librairie des Rives';
      if(!(await page.locator('#business').inputValue()).includes(expectedName))throw Error('Selected public case not loaded');
      if(await page.locator('#messageOutput').inputValue()!=='')throw Error('Unexpected automatic generation');
      await page.locator('#messageForm button[type="submit"]').click();
      if(!(await page.locator('#messageOutput').inputValue()).includes(expectedName))throw Error('Public draft generation failed');
      const check=page.locator('#reviewChecklist input').first();await check.check();
      if(!(await page.locator('#reviewStatus').innerText()).includes('1/5'))throw Error('Checklist counter failed');
      const custom='Recette publique fictive : é, œ, 20 €.';
      await page.locator('#messageOutput').fill(custom);
      if(await check.isChecked())throw Error('Checklist not reset after edit');
      page.once('dialog',dialog=>dialog.dismiss());
      await page.locator('#messageForm button[type="submit"]').click();
      if(await page.locator('#messageOutput').inputValue()!==custom)throw Error('Cancelled edit replacement lost the draft');
      const downloadPromise=page.waitForEvent('download');await page.locator('#saveMessage').click();
      const download=await downloadPromise;
      if((await readFile(await download.path(),'utf8'))!==custom)throw Error('Public TXT export differs from edited draft');
      const toolMetrics=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth}));
      if(toolMetrics.pageWidth>toolMetrics.viewport+4)throw Error('Writing tool overflow '+JSON.stringify(toolMetrics));
      if(runtime.length)throw Error('Writing route JS errors '+runtime.join('; '));
      report[mode+'_writing']=true;report[mode+'_writing_metrics']=toolMetrics;
      await page.screenshot({path:out+'/redaction-'+mode+'.png',fullPage:true,timeout:10000});
      runtime.length=0;
      const webResponse=await page.goto(new URL('pack-sites-web.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(webResponse?.status()!==200)throw Error('Site product HTTP '+webResponse?.status());
      const webCase=mode==='desktop'?'artisan':'commerce';
      await page.locator('.showroom-case[href$="#cas-'+webCase+'"]').click();
      await page.waitForURL('**/outils/cadrage-site.html#cas-'+webCase);
      const business=mode==='desktop'?'Atelier des Cycles':'Librairie des Rives';
      if(!(await page.locator('#site-business').inputValue()).includes(business))throw Error('Site case not loaded');
      await page.locator('#siteForm button[type="submit"]').click();
      const siteFrame=page.frameLocator('#sitePreview');
      if(!(await siteFrame.locator('h1').innerText()).includes(business))throw Error('Site preview not generated');
      const siteDownload=page.waitForEvent('download');await page.locator('#downloadSite').click();
      const siteHtml=await readFile(await (await siteDownload).path(),'utf8');
      if(!siteHtml.includes(business)||!siteHtml.includes('href="#contact"')||siteHtml.includes('about:srcdoc'))throw Error('Standalone HTML export incorrect');
      const planDownload=page.waitForEvent('download');await page.locator('#downloadBrief').click();
      const plan=await readFile(await (await planDownload).path(),'utf8');
      if(!plan.includes('Checklist de contenu')||!plan.includes(business))throw Error('Markdown plan export incorrect');
      await page.locator('#site-offer').fill('Offre fictive révisée');
      if(!await page.locator('#downloadSite').isDisabled())throw Error('Stale site export still enabled');
      const siteMetrics=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth}));
      if(siteMetrics.pageWidth>siteMetrics.viewport+4||runtime.length)throw Error('Site builder runtime or overflow '+JSON.stringify({siteMetrics,runtime}));
      report[mode+'_site_builder']=true;report[mode+'_site_builder_metrics']=siteMetrics;
      await page.locator('#siteForm button[type="submit"]').click();
      await page.screenshot({path:out+'/cadrage-site-'+mode+'.png',fullPage:true,timeout:10000});
      runtime.length=0;
      const autoResponse=await page.goto(new URL('pack-automatisation.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(autoResponse?.status()!==200)throw Error('Automation product HTTP '+autoResponse?.status());
      const autoCase=mode==='desktop'?'devis':'rappel';
      await page.locator('.showroom-case[href$="#cas-'+autoCase+'"]').click();await page.waitForURL('**/outils/cartographe-flux.html#cas-'+autoCase);
      const runFlow=()=>page.locator('#flowForm button[type="submit"]').click();await runFlow();
      if(await page.locator('#flowOutcome').getAttribute('data-outcome')!=='success')throw Error('Flow success simulation failed');
      const flowJson=page.waitForEvent('download');await page.locator('#downloadFlowJson').click();const simulation=JSON.parse(await readFile(await (await flowJson).path(),'utf8'));
      if(simulation.realAction!==false||simulation.executable!==false||simulation.outcome!=='success')throw Error('Flow document contract failed');
      const flowMd=page.waitForEvent('download');await page.locator('#downloadFlowMd').click();if(!(await readFile(await (await flowMd).path(),'utf8')).includes('Aucune action réelle'))throw Error('Flow Markdown export missing');
      await runFlow();if(await page.locator('#flowOutcome').getAttribute('data-outcome')!=='duplicate')throw Error('Duplicate not blocked');
      await page.locator('#flowReference').fill('TEST-REFUS');await page.locator('#flowApproval').selectOption('refused');await runFlow();
      if(await page.locator('#flowOutcome').getAttribute('data-outcome')!=='refused'||await page.locator('#flowTrace li[data-state="simulated"]').count())throw Error('Refusal not blocked');
      const flowMetrics=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth}));
      if(flowMetrics.pageWidth>flowMetrics.viewport+4||runtime.length)throw Error('Flow runtime or overflow '+JSON.stringify({flowMetrics,runtime}));
      report[mode+'_flow']=true;report[mode+'_flow_metrics']=flowMetrics;
      await page.screenshot({path:out+'/cartographe-flux-'+mode+'.png',fullPage:true,timeout:10000});
      runtime.length=0;
      const visualResponse=await page.goto(new URL('pack-visuel.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(visualResponse?.status()!==200)throw Error('Visual product HTTP '+visualResponse?.status());
      await page.locator('.showroom-case[href$="#cas-menu"]').click();await page.waitForURL('**/outils/brief-visuel.html#cas-menu');
      await page.locator('#visualForm button[type="submit"]').click();await page.waitForFunction(()=>document.querySelector('#visualPreview').naturalWidth===1080);
      const svg=page.waitForEvent('download');await page.locator('#downloadVisualSvg').click();const vector=await readFile(await (await svg).path(),'utf8');if(!vector.includes('La carte du jour')||!vector.includes('width="1080" height="1080"')||vector.includes('<script'))throw Error('SVG export invalid');
      const png=page.waitForEvent('download');await page.locator('#downloadVisualPng').click();const bytes=await readFile(await (await png).path());if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==1080||bytes.readUInt32BE(20)!==1080)throw Error('PNG export invalid');
      const visualMd=page.waitForEvent('download');await page.locator('#downloadVisualMd').click();if(!(await readFile(await (await visualMd).path(),'utf8')).includes('Avant diffusion'))throw Error('Visual brief missing');
      await page.locator('#visual-foreground').fill('#f2f5ec');await page.locator('#visualForm button[type="submit"]').click();if(!await page.locator('#downloadVisualSvg').isDisabled())throw Error('Low contrast export not blocked');
      await page.locator('#visual-foreground').fill('#25382e');await page.locator('#visualForm button[type="submit"]').click();
      const visualMetrics=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth}));
      if(visualMetrics.pageWidth>visualMetrics.viewport+4||runtime.length)throw Error('Visual runtime or overflow '+JSON.stringify({visualMetrics,runtime}));
      report[mode+'_visual']=true;report[mode+'_visual_metrics']=visualMetrics;
      await page.screenshot({path:out+'/brief-visuel-'+mode+'.png',fullPage:true,timeout:10000});
      runtime.length=0;
      const storyResponse=await page.goto(new URL('pack-video-audio.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(storyResponse?.status()!==200)throw Error('Storyboard product HTTP '+storyResponse?.status());
      await page.locator('.showroom-case[href$="#cas-artisan"]').click();await page.waitForURL('**/outils/storyboard.html#cas-artisan');
      const runStory=()=>page.locator('#storyForm button[type="submit"]').click();await runStory();
      if(!(await page.locator('#storySummary').innerText()).includes('30 s / 30 s'))throw Error('Storyboard duration incorrect');
      for(const [id,expected] of [['storyCsv','Début (s)'],['storyTxt','SCRIPT DE VOIX OFF'],['storySrt','00:00:25,000 --> 00:00:30,000']]){
       const d=page.waitForEvent('download');await page.locator('#'+id).click();if(!(await readFile(await (await d).path(),'utf8')).includes(expected))throw Error('Invalid storyboard export '+id);
      }
      await page.locator('#storyShots [data-field="duration"]').first().fill('6');
      if(!await page.locator('#storyCsv').isDisabled())throw Error('Stale storyboard export still enabled');
      await runStory();if(await page.locator('#storySummary').getAttribute('data-state')!=='over')throw Error('Duration warning missing');
      const storyMetrics=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth}));
      if(storyMetrics.pageWidth>storyMetrics.viewport+4||runtime.length)throw Error('Storyboard runtime or overflow '+JSON.stringify({storyMetrics,runtime}));
      report[mode+'_story']=true;report[mode+'_story_metrics']=storyMetrics;
      await page.screenshot({path:out+'/storyboard-'+mode+'.png',fullPage:true,timeout:10000});
      runtime.length=0;
      const matrixResponse=await page.goto(new URL('pack-recherche-analyse.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(matrixResponse?.status()!==200)throw Error('Matrix product HTTP '+matrixResponse?.status());
      await page.locator('.showroom-case[href$="#cas-prestataires"]').click();await page.waitForURL('**/outils/matrice-sources.html#cas-prestataires');
      const runMatrix=()=>page.locator('#matrixForm button[type="submit"]').click();await runMatrix();
      if(!(await page.locator('#matrixResults').innerText()).includes('3.90 / 5'))throw Error('Matrix calculation incorrect');
      for(const [id,expected] of [['matrixCsv','Évaluation'],['matrixMd','Historique des sources']]){const d=page.waitForEvent('download');await page.locator('#'+id).click();if(!(await readFile(await (await d).path(),'utf8')).includes(expected))throw Error('Matrix export invalid');}
      await page.locator('#rating-0-0-score').fill('');if(!await page.locator('#matrixCsv').isDisabled())throw Error('Stale matrix export still enabled');await runMatrix();
      if(!(await page.locator('#matrixResults').innerText()).includes('Indéterminé'))throw Error('Missing score not preserved');
      const matrixMetrics=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth}));
      if(matrixMetrics.pageWidth>matrixMetrics.viewport+4||runtime.length)throw Error('Matrix runtime or overflow '+JSON.stringify({matrixMetrics,runtime}));
      report[mode+'_matrix']=true;report[mode+'_matrix_metrics']=matrixMetrics;
      await page.screenshot({path:out+'/matrice-sources-'+mode+'.png',fullPage:true,timeout:10000});
      runtime.length=0;
      const hub=await page.goto(new URL('produit.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(hub?.status()!==200||await page.locator('.collection-try').count()!==6)throw Error('Direct tools missing');
      await page.locator('.collection-try[href$="storyboard.html#cas-artisan"]').click();await page.waitForURL('**/outils/storyboard.html#cas-artisan');
      if(await page.locator('#tool-result-jump').isVisible())throw Error('Result jump visible before generation');
      await page.locator('#storyForm button[type="submit"]').click();await page.locator('#tool-result-jump').waitFor({state:'visible'});
      await page.locator('#tool-result-jump').click();if(await page.evaluate(()=>document.activeElement.id)!=='tool-result')throw Error('Result keyboard focus missing');
      await page.locator('.tool-return').click();if(await page.evaluate(()=>document.activeElement.id)!=='tool-parameters')throw Error('Parameter keyboard focus missing');
      if(runtime.length)throw Error('Shared tool navigation runtime '+runtime.join('; '));
      report[mode+'_onboarding']=true;
      const hubDelivery=await page.goto(new URL('produit.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(hubDelivery?.status()!==200)throw Error('Product hub unavailable');
      await page.locator('#delivery-info').click();await page.waitForURL('**/livraison.html');
      if(!(await page.locator('#deliveryStatus').innerText()).includes('Vente et livraison non activées')||await page.locator('form,input,[download]').count())throw Error('Delivery preview boundary missing');
      await page.locator('.delivery-faq summary').nth(1).click();
      if(await page.locator('.delivery-faq details').nth(1).getAttribute('open')===null)throw Error('Delivery FAQ not functional');
      if(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)>4)throw Error('Delivery preview overflow');
      report[mode+'_delivery_preview']=true;
      const candidateSpecs=[{"slug":"redaction","count":12,"unit":"modèles de texte","fileCount":29},{"slug":"visuel","count":10,"unit":"gabarits SVG","fileCount":28},{"slug":"sites-web","count":10,"unit":"sections HTML","fileCount":24},{"slug":"video-audio","count":10,"unit":"scripts","fileCount":30},{"slug":"automatisation","count":10,"unit":"modèles de flux","fileCount":23},{"slug":"recherche-analyse","count":10,"unit":"matrices CSV","fileCount":35}];
      for(const d of candidateSpecs){
        const response=await page.goto(new URL('pack-'+d.slug+'.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
        if(response?.status()!==200)throw Error('Candidate page unavailable '+d.slug);
        const info=await page.locator('.candidate-detail').innerText();
        if(!info.includes(d.count+' '+d.unit)||!info.includes(d.fileCount+' fichiers au total')||!info.includes("non disponible à l'achat"))throw Error('Candidate inventory mismatch '+d.slug);
        if(await page.locator('a[href$=".zip"],a[href*="checkout"]').count())throw Error('Private or checkout link '+d.slug);
        if(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)>4)throw Error('Candidate overflow '+d.slug);
      }
      report[mode+'_candidate_offers']=true;
      const help=await page.goto(new URL('contact.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      if(help?.status()!==200||await page.locator('form,input,textarea').count())throw Error('Contact boundary');
      await page.locator('#supportBank').selectOption('video-audio');await page.locator('#supportIssue').selectOption('export');await page.locator('#supportResolve').click();
      if(!(await page.locator('#supportAction').getAttribute('href')).includes('storyboard.html#cas-artisan'))throw Error('Support route incorrect');
      if(await page.evaluate(()=>document.activeElement.id)!=='supportResultTitle')throw Error('Support focus incorrect');
      await page.locator('#supportIssue').selectOption('purchase');await page.locator('#supportResolve').click();
      if(await page.locator('#supportAction').getAttribute('href')!=='./livraison.html')throw Error('Support purchase boundary');
      if(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)>4)throw Error('Support overflow');
      report[mode+'_support']=true;
      let chatCalls=0;await page.route('**/api/chat',async route=>{chatCalls++;await route.abort();});
      await page.goto(new URL('index.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      await page.locator('#productGuideToggle').click();
      if(!(await page.locator('#productGuidePanel').innerText()).includes('Yahya'))throw Error('Yahya name missing');
      await page.locator('#productGuideInput').fill('Question fictive de recette');await page.locator('#productGuideSend').click();
      if(chatCalls!==0||!(await page.locator('#productGuideStatus').innerText()).includes('accord d’envoi'))throw Error('Yahya consent boundary');
      await page.locator('#productGuideReset').click();await page.locator('#productGuideClose').click();
      report[mode+'_yahya_boundary']=true;
      await page.unroute('**/api/chat');
      await page.goto(new URL('livraison.html',url).href,{waitUntil:'domcontentloaded',timeout:30000});
      await page.screenshot({path:out+'/delivery-preview-'+mode+'.png',fullPage:true,timeout:10000});
     }
     report[mode]=true;report[mode+'_metrics']=metrics;
     if(runtime.length)report[mode+'_warnings']=runtime.slice(0,3);
    }catch(e){report.errors.push(mode+': '+String(e.message||e));try{await page.screenshot({path:out+'/'+kind+'-'+mode+'.png',timeout:10000})}catch{}}
    finally{await ctx.close()}
   }
  }finally{await browser.close()}
 }
}catch(e){report.errors.push(String(e.message||e))}
report.ended_at=new Date().toISOString();
report.verified_online=expectedPaths.every(path=>report.files_match[path]===true)&&report.desktop&&report.mobile&&(kind!=='banque-ia'||(report.desktop_writing===true&&report.mobile_writing===true&&report.desktop_site_builder===true&&report.mobile_site_builder===true&&report.desktop_flow===true&&report.mobile_flow===true&&report.desktop_visual===true&&report.mobile_visual===true&&report.desktop_story===true&&report.mobile_story===true&&report.desktop_matrix===true&&report.mobile_matrix===true&&report.desktop_onboarding===true&&report.mobile_onboarding===true&&report.desktop_delivery_preview===true&&report.mobile_delivery_preview===true&&report.desktop_candidate_offers===true&&report.mobile_candidate_offers===true&&report.desktop_support===true&&report.mobile_support===true&&report.desktop_yahya_boundary===true&&report.mobile_yahya_boundary===true));
await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');
if(process.env.GITHUB_STEP_SUMMARY){
 const {appendFile}=await import('node:fs/promises');
 await appendFile(process.env.GITHUB_STEP_SUMMARY,'## '+kind+' — recette publique\n\n'+
  '| Contrôle | Résultat |\n|---|---|\n'+
  '| Fichiers publics identiques au code main | '+(expectedPaths.every(path=>report.files_match[path]===true)?'OK':'NON')+' |\n'+
  '| Chromium bureau avec interaction | '+(report.desktop?'OK':'NON')+' |\n'+
  '| Chromium mobile avec interaction | '+(report.mobile?'OK':'NON')+' |\n\n'+
  (kind==='banque-ia'?'| Assistant Rédaction (bureau + mobile, export) | '+(report.desktop_writing&&report.mobile_writing?'OK':'NON')+' |\n| Cadrage Site (bureau + mobile, HTML et Markdown) | '+(report.desktop_site_builder&&report.mobile_site_builder?'OK':'NON')+' |\n| Cartographe du flux (bureau + mobile, exports et refus) | '+(report.desktop_flow&&report.mobile_flow?'OK':'NON')+' |\n| Brief Visuel (bureau + mobile, SVG/PNG/brief) | '+(report.desktop_visual&&report.mobile_visual?'OK':'NON')+' |\n| Storyboard (bureau + mobile, CSV/TXT/SRT) | '+(report.desktop_story&&report.mobile_story?'OK':'NON')+' |\n| Matrice de sources (bureau + mobile, CSV/MD et note absente) | '+(report.desktop_matrix&&report.mobile_matrix?'OK':'NON')+' |\n| Navigation directe et retour résultat/paramètres | '+(report.desktop_onboarding&&report.mobile_onboarding?'OK':'NON')+' |\n| Information livraison (sans achat) | '+(report.desktop_delivery_preview&&report.mobile_delivery_preview?'OK':'NON')+' |\n| Six inventaires candidats et absence de lien d’achat | '+(report.desktop_candidate_offers&&report.mobile_candidate_offers?'OK':'NON')+' |\n| Aide locale sans formulaire public | '+(report.desktop_support&&report.mobile_support?'OK':'NON')+' |\n| Yahya : interface et consentement, sans appel fournisseur | '+(report.desktop_yahya_boundary&&report.mobile_yahya_boundary?'OK':'NON')+' |\n\n':'')+
  'Ne valide pas les accès privés, achats ou performances sur appareils physiques.\n');
}
console.log('Public deployment: '+(report.verified_online?'VERIFIED':'NOT VERIFIED'),JSON.stringify(report.errors));
if(!report.verified_online)process.exitCode=1;
