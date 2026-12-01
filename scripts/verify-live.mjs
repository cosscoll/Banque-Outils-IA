// Checks the exact GitHub Pages HTML deployed from the checked-out main
// and real, anonymous desktop/mobile Chromium interactions.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const url=process.env.SITE_URL,kind=process.env.SITE_KIND;
if(!['pack-pro','banque-ia'].includes(kind)||!['https://cosscoll.github.io/Pack-Proc-dures-Pro/','https://cosscoll.github.io/Banque-Outils-IA/'].includes(url)){console.error('Unrecognized public site configuration');process.exit(2)}
const hash=b=>createHash('sha256').update(b).digest('hex');
const out='artifacts/public-browser-smoke';await mkdir(out,{recursive:true});
const report={site:kind,url,started_at:new Date().toISOString(),main_html_match:false,desktop:false,mobile:false,files_match:{},errors:[]};
const expectedPaths=kind==='banque-ia'?['index.html','produit.html','pack-redaction.html','outils/assistant-messages.html','assets/message-generator.js','assets/product-showroom.css']:['index.html'];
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
report.verified_online=expectedPaths.every(path=>report.files_match[path]===true)&&report.desktop&&report.mobile&&(kind!=='banque-ia'||(report.desktop_writing===true&&report.mobile_writing===true));
await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');
if(process.env.GITHUB_STEP_SUMMARY){
 const {appendFile}=await import('node:fs/promises');
 await appendFile(process.env.GITHUB_STEP_SUMMARY,'## '+kind+' — recette publique\n\n'+
  '| Contrôle | Résultat |\n|---|---|\n'+
  '| Fichiers publics identiques au code main | '+(expectedPaths.every(path=>report.files_match[path]===true)?'OK':'NON')+' |\n'+
  '| Chromium bureau avec interaction | '+(report.desktop?'OK':'NON')+' |\n'+
  '| Chromium mobile avec interaction | '+(report.mobile?'OK':'NON')+' |\n\n'+
  (kind==='banque-ia'?'| Assistant Rédaction (bureau + mobile, export) | '+(report.desktop_writing&&report.mobile_writing?'OK':'NON')+' |\n\n':'')+
  'Ne valide pas les accès privés, achats ou performances sur appareils physiques.\n');
}
console.log('Public deployment: '+(report.verified_online?'VERIFIED':'NOT VERIFIED'),JSON.stringify(report.errors));
if(!report.verified_online)process.exitCode=1;
