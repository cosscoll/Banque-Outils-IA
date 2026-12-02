/* Matrice de sources — documentary comparison only, no web verification. */
(function(){
'use strict';
const sourceFields={title:120,author:100,url:300,date:10,type:20,excerpt:300,limits:240};
const labels={title:'Titre',author:'Auteur / organisme',url:'URL (facultative)',date:'Date de publication',type:'Nature',excerpt:'Information reformulée',limits:'Limites / incertitudes'};
const types={primary:'Primaire',secondary:'Secondaire',unknown:'Indéterminée'};
const clean=s=>typeof s==='string'?s.trim().replace(/\s+/g,' '):'';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const has=s=>/[\p{L}\p{N}]/u.test(s);
function makeCase(question,assumptions,criteria,options,notes){
 return {question,assumptions,uncertainties:notes,contradiction:'unknown',criteria:criteria.map(([name,weight])=>({name,weight})),options:options.map(([name,scores,why],i)=>({name,ratings:scores.map((score,k)=>({score:String(score),why:why[k],source:String(i+1)}))})),sources:options.map(([name],i)=>({title:'Document de travail fictif '+(i+1)+' — '+name,author:'Auteur fictif',url:'',date:'',type:'primary',excerpt:'Hypothèse pédagogique pour comparer '+name+'.',limits:'Aucune donnée réelle ; vérifier un document original avant décision.'}))};
}
const presets={
 prestataires:makeCase('Quel prestataire fictif retenir pour une vitrine ?', 'Budget et délai à confirmer ; échelle 0 à 5, plus haut = plus favorable.',[['Budget maîtrisé',40],['Qualité du dossier',35],['Délai compatible',25]],[['Atelier A (fictif)',[4,3,5],['Budget hypothétique acceptable','Dossier de démonstration partiel','Créneau fictif compatible']],['Studio B (fictif)',[3,5,3],['Budget hypothétique supérieur','Dossier fictif plus complet','Délai fictif à confirmer']]],'Les deux devis sont imaginaires. Aucun choix réel ne peut être fait.'),
 concurrence:makeCase('Quels positionnements locaux fictifs étudier ?', 'Comparaison de deux commerces fictifs, sans données réelles de fréquentation.',[['Clarté de l’offre',35],['Différenciation',40],['Accès à l’information',25]],[['Commerce A (fictif)',[4,2,4],['Offre fictive lisible','Différenciation supposée limitée','Informations de test présentes']],['Commerce B (fictif)',[3,4,3],['Offre de test à préciser','Positionnement supposé distinct','Informations fictives partielles']]],'Aucune observation réelle du marché ; enquêter auprès de sources indépendantes.'),
 logiciel:makeCase('Quel logiciel fictif tester en premier ?', 'Le score mesure une adéquation estimée, pas une mesure de performance.',[['Coût estimé',30],['Fonctions utiles',40],['Facilité de prise en main',30]],[['Outil A (fictif)',[5,3,4],['Coût fictif faible','Fonctions de test limitées','Parcours de test simple']],['Outil B (fictif)',[3,5,3],['Coût fictif supérieur','Fonctions de test plus larges','Formation à prévoir']]],'Vérifier prix, licences, sécurité et essai réel avant achat.')
};
function dateValid(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
function validURL(s){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}}
function build(raw){
 const errors=[],warnings=[],project={};
 for(const [k,max] of Object.entries({question:240,assumptions:500,uncertainties:500})){const s=clean(raw?.[k]);if(s.length>max||(k==='question'&&!has(s)))errors.push('Question ou texte de contexte invalide.');project[k]=s;}
 if(!['unknown','none','unresolved','resolved'].includes(raw?.contradiction))errors.push('Statut de contradiction inconnu.');
 project.contradiction=raw?.contradiction;
 if(!project.assumptions)warnings.push('Hypothèses non renseignées.');
 if(!project.uncertainties)warnings.push('Incertitudes non documentées.');
 if(project.contradiction==='unresolved')warnings.push('Contradiction non résolue : ne pas conclure avant clarification.');
 if(project.contradiction==='unknown')warnings.push('Contradictions non vérifiées : recherche complémentaire nécessaire.');
 if(project.contradiction==='resolved'&&!project.uncertainties)warnings.push('Documentez la résolution de la contradiction.');
 const criteria=(Array.isArray(raw?.criteria)?raw.criteria:[]).map((c,i)=>{
  const name=clean(c?.name),w=String(c?.weight??'').trim(),weight=Number(w);
  if(!has(name)||name.length>100||!/^\d{1,3}$/.test(w)||weight<1||weight>100)errors.push('Critère '+(i+1)+' : nom et poids entier de 1 à 100 requis.');
  return {name,weight};
 });
 if(criteria.length!==3||new Set(criteria.map(c=>c.name.toLowerCase())).size!==3)errors.push('Renseignez trois critères distincts.');
 const sum=criteria.reduce((a,c)=>a+c.weight,0);
 const src=Array.isArray(raw?.sources)?raw.sources:[];if(src.length>3)errors.push('Trois sources maximum dans cette démonstration.');
 const sources=src.map((s,i)=>{
  const v={id:i+1};for(const [k,max] of Object.entries(sourceFields)){v[k]=clean(s?.[k]);if(v[k].length>max)errors.push('Source '+(i+1)+' : '+labels[k]+' trop long.');}
  const active=['title','author','url','date','excerpt','limits'].some(k=>v[k]);
  if(!active)return null;
  if(!own(types,v.type))errors.push('Nature de source invalide.');
  if(v.url&&!validURL(v.url))errors.push('Source '+(i+1)+' : URL HTTP(S) valide requise, sans identifiants.');
  if(v.date&&!dateValid(v.date))errors.push('Source '+(i+1)+' : date invalide.');
  for(const [k,word] of [['title','titre'],['author','auteur'],['url','lien'],['date','date'],['excerpt','information'],['limits','limites']])if(!v[k])warnings.push('Source '+(i+1)+' : '+word+' manquant.');
  return v;
 }).filter(Boolean);
 if(!sources.length)warnings.push('Aucune source renseignée.');
 else if(sources.length<2)warnings.push('Une seule source : recoupement non démontré.');
 const input=Array.isArray(raw?.options)?raw.options:[];if(input.length<2||input.length>3)errors.push('Deux ou trois options sont nécessaires.');
 const options=input.map((o,i)=>{
  const name=clean(o?.name);if(!has(name)||name.length>100)errors.push('Option '+(i+1)+' : nom invalide.');
  const ratings=Array.isArray(o?.ratings)?o.ratings:[];
  if(ratings.length!==3)errors.push('Trois évaluations attendues par option.');
  let complete=true;
  const cells=ratings.map((r,j)=>{
   const s=String(r?.score??'').trim(),why=clean(r?.why),source=String(r?.source??'').trim();let score=null;
   if(s!==''){if(!/^[0-5]$/.test(s))errors.push('Note invalide : 0 à 5 ou vide.');else score=Number(s);}
   if(why.length>240)errors.push('Justification trop longue.');
   if(source&&!/^[1-3]$/.test(source))errors.push('Référence source invalide.');
   const context=name+' / '+(criteria[j]?.name||'critère');
   if(score===null){warnings.push(context+' : note indéterminée.');complete=false;}
   if(score!==null&&!has(why)){warnings.push(context+' : justification manquante.');complete=false;}
   if(score!==null&&(!source||!sources.some(s=>String(s.id)===source))){warnings.push(context+' : source non renseignée ou absente.');complete=false;}
   return {score,why,source};
  });
  const score=complete&&sum>0&&cells.length===3&&criteria.length===3?cells.reduce((a,c,j)=>a+c.score*criteria[j].weight,0)/sum:null;
  return {name,cells,score};
 });
 if(new Set(options.map(o=>o.name.toLowerCase())).size!==options.length)errors.push('Les options doivent avoir des noms distincts.');
 if(errors.length)return {errors};
 const comparable=options.every(o=>o.score!==null);
 if(!comparable)warnings.push('Comparaison incomplète : aucun classement global, les notes absentes ne sont pas remplacées par zéro.');
 return {errors:[],project,criteria,weightTotal:sum,options,sources,warnings,comparable,verified:false};
}
const md=s=>String(s).replace(/([\\\x60*_\[\]<>#!|])/g,'\\$1');
const scoreText=n=>n===null?'Indéterminé':n.toFixed(2)+' / 5';
function note(r){
 return ['# Note de décision — '+md(r.project.question),'','**Analyse documentaire non vérifiée. Aucune recommandation automatique.**','- Hypothèses : '+md(r.project.assumptions||'Non renseignées'),'- Incertitudes : '+md(r.project.uncertainties||'Non renseignées'),'- Contradictions : '+({unknown:'Non vérifiées',none:'Aucune signalée',unresolved:'Non résolues',resolved:'Résolution déclarée'}[r.project.contradiction]),'','## Critères et pondération',...r.criteria.map(c=>'- '+md(c.name)+' : '+c.weight+' / '+r.weightTotal+' ('+(100*c.weight/r.weightTotal).toFixed(1)+' %)'),'','## Comparaison',...r.options.flatMap(o=>['### '+md(o.name),'- Score indicatif : '+scoreText(o.score),...o.cells.map((c,i)=>'- '+md(r.criteria[i].name)+' : '+(c.score===null?'Indéterminé':c.score+' / 5')+' ; '+md(c.why||'Sans justification')+' ; '+(c.source?'source '+c.source:'source absente'))]),r.comparable?'Les scores sont comparables sur les critères saisis, mais ne valident pas les sources.':'Aucun classement : données insuffisantes.','','## Historique des sources',...r.sources.flatMap(s=>['### Source '+s.id+' — '+md(s.title||'Sans titre'),...Object.keys(sourceFields).filter(k=>k!=='title').map(k=>'- '+labels[k]+' : '+md(k==='type'?types[s[k]]:s[k]||'Non renseigné'))]),'','## Alertes et vérifications',...(r.warnings.length?r.warnings.map(w=>'- '+md(w)):['- Aucun champ manquant détecté ; vérifier les sources manuellement.']),'','Décision à prendre par une personne après vérification des preuves, dates, contradictions et contraintes.'].join('\n');
}
function cell(v){let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(r){const rows=[['Type','Option / source','Critère / champ','Poids','Note /5','Justification / valeur','Référence source','Score indicatif /5'],...r.options.flatMap(o=>o.cells.map((c,i)=>['Évaluation',o.name,r.criteria[i].name,r.criteria[i].weight,c.score===null?'':c.score,c.why,c.source,o.score===null?'':o.score.toFixed(2)])),...r.sources.flatMap(s=>Object.keys(sourceFields).map(k=>['Source',s.id,labels[k],'','',k==='type'?types[s[k]]:s[k],'',''])),...r.warnings.map(w=>['Alerte','','','','',w,'','']),['Question','','','','',r.project.question,'',''],['Hypothèses','','','','',r.project.assumptions,'',''],['Incertitudes','','','','',r.project.uncertainties,'','']];return '\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';}
if(typeof module!=='undefined'&&module.exports)module.exports={presets,types,build,note,csv,cell};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),form=$('matrixForm');if(!form)return;
let current=null;const out=$('matrixResults'),alerts=$('matrixAlerts'),status=$('matrixStatus'),brief=$('matrixNote'),buttons=[$('matrixCsv'),$('matrixMd')];
function clear(){current=null;buttons.forEach(b=>b.disabled=true);out.replaceChildren();alerts.replaceChildren();brief.textContent='';$('matrixSummary').textContent='Générez la comparaison après avoir renseigné les preuves.';}
function load(k){if(!own(presets,k))return;const p=presets[k];for(const k of ['question','assumptions','uncertainties','contradiction'])$('matrix-'+k).value=p[k];for(let i=0;i<3;i++){for(const k of ['name','weight'])$('criterion-'+i+'-'+k).value=p.criteria[i][k];for(const k of Object.keys(sourceFields))$('source-'+i+'-'+k).value=p.sources[i]?.[k]|| (k==='type'?'unknown':'');const o=p.options[i];$('option-'+i+'-name').value=o?.name||'';for(let j=0;j<3;j++)for(const k of ['score','why','source'])$('rating-'+i+'-'+j+'-'+k).value=o?.ratings[j]?.[k]||'';}$('matrixThird').checked=false;toggleThird();clear();status.textContent='Dossier fictif chargé ; aucun fait réel ni lien vérifié.';}
function toggleThird(){const node=$('matrixOption3');node.hidden=!$('matrixThird').checked;node.disabled=!$('matrixThird').checked;}
function read(){return {...Object.fromEntries(['question','assumptions','uncertainties','contradiction'].map(k=>[k,$('matrix-'+k).value])),criteria:Array.from({length:3},(_,i)=>Object.fromEntries(['name','weight'].map(k=>[k,$('criterion-'+i+'-'+k).value]))),sources:Array.from({length:3},(_,i)=>Object.fromEntries(Object.keys(sourceFields).map(k=>[k,$('source-'+i+'-'+k).value]))),options:Array.from({length:$('matrixThird').checked?3:2},(_,i)=>({name:$('option-'+i+'-name').value,ratings:Array.from({length:3},(_,j)=>Object.fromEntries(['score','why','source'].map(k=>[k,$('rating-'+i+'-'+j+'-'+k).value])))}))};}
function render(r){$('matrixSummary').textContent=r.comparable?'Scores indicatifs sur 5 — pondération normalisée. Aucune source vérifiée.':'Données insuffisantes : aucun classement global.';for(const o of r.options){const li=document.createElement('li'),h=document.createElement('strong'),p=document.createElement('p');h.textContent=o.name;p.textContent=scoreText(o.score);li.append(h,p);out.append(li);}for(const warning of r.warnings){const li=document.createElement('li');li.textContent=warning;alerts.append(li);}brief.textContent=note(r);buttons.forEach(b=>b.disabled=false);}
function download(s,name,type){const url=URL.createObjectURL(new Blob([s],{type:type+';charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Document préparé sur votre appareil.';}
$('matrixThird').addEventListener('change',toggleThird);$('loadMatrixCase').addEventListener('click',()=>load($('matrixCase').value));form.addEventListener('input',()=>{clear();status.textContent='Paramètres modifiés : générez une nouvelle note.';});form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;clear();const r=build(read());if(r.errors.length){status.textContent=r.errors.join(' ');return;}current=r;render(r);status.textContent='Note générée. Vérifiez les sources et les alertes avant décision.';});
buttons[0].addEventListener('click',()=>{if(current)download(csv(current),'matrice-sources.csv','text/csv');});buttons[1].addEventListener('click',()=>{if(current)download(note(current),'note-decision.md','text/markdown');});
$('matrixFields').disabled=false;$('matrixCase').disabled=false;$('loadMatrixCase').disabled=false;toggleThird();const match=/^#cas-(prestataires|concurrence|logiciel)$/.exec(window.location.hash);if(match){$('matrixCase').value=match[1];load(match[1]);}
})();
