/* Cartographe du flux — simulation locale, aucune action externe. */
(function(){
'use strict';
const fields={
 title:['Nom du processus',80],trigger:['Déclencheur',180],source:['Source / canal',120],data:['Données minimales fictives',240],rule:['Condition à vérifier',240],draft:['Brouillon ou préparation',240],approver:['Responsable de validation (rôle)',100],action:['Action envisagée après validation',240],fallback:['Repli manuel et retour arrière',300]
};
const presets={
 devis:{title:'Demande de devis — fictive',trigger:'Une demande de devis est reçue.',source:'Boîte de réception de test',data:'Référence fictive, type de prestation et besoin.',rule:'La prestation demandée est couverte par notre offre.',draft:'Préparer un brouillon de questions pour préciser le projet.',approver:'Responsable des devis',action:'Préparer la réponse validée pour un envoi manuel.',fallback:'Ne rien envoyer ; demander les éléments manquants, corriger le brouillon et revalider.'},
 rappel:{title:'Rappel de rendez-vous — fictif',trigger:'Un rendez-vous fictif approche.',source:'Agenda de test',data:'Référence de rendez-vous, date et créneau fictifs.',rule:'Le rendez-vous est confirmé et le rappel est autorisé.',draft:'Préparer le texte du rappel sans coordonnées personnelles.',approver:'Responsable de l’agenda',action:'Mettre le rappel validé à disposition pour un envoi manuel.',fallback:'Suspendre le rappel ; vérifier le créneau et le consentement avec le responsable.'},
 reponse:{title:'Réponse à une demande — fictive',trigger:'Une question arrive.',source:'Formulaire de test hors ligne',data:'Référence fictive et thème de la question.',rule:'La question est comprise et la réponse s’appuie sur des informations vérifiées.',draft:'Préparer une réponse à relire, sans inventer de faits.',approver:'Responsable de la relation client',action:'Préparer la réponse validée pour une diffusion manuelle.',fallback:'Suspendre la réponse ; orienter vers une personne compétente et corriger avant validation.'}
};
const scenarios={normal:'Données complètes, condition satisfaite',missing:'Entrée incomplète',condition:'Condition non satisfaite',duplicate:'Doublon déjà connu',error:'Canal indisponible / erreur simulée'};
const approvals={accepted:'Accord humain simulé',refused:'Refus humain simulé',timeout:'Absence de réponse / délai dépassé'};
const outcomes={success:'Action simulée uniquement',missing:'Bloqué : données incomplètes',condition:'Bloqué : condition non satisfaite',duplicate:'Bloqué : doublon',refused:'Bloqué : validation refusée',timeout:'Bloqué : validation expirée',error:'Bloqué : erreur simulée'};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const clean=s=>typeof s==='string'?s.trim().replace(/\s+/g,' '):'';
const md=s=>String(s).replace(/([\\\x60*_\[\]<>#!|])/g,'\\$1');
function validate(raw){
 const plan={},errors=[];
 for(const [key,[label,max]] of Object.entries(fields)){
  const v=clean(raw?.[key]);if(!/[\p{L}\p{N}]/u.test(v)||v.length>max)errors.push(label+' : renseignez un texte de 1 à '+max+' caractères.');
  plan[key]=v;
 }
 return {plan,errors};
}
function simulate(raw,options,seen=[]){
 const {plan,errors}=validate(raw);const reference=clean(options?.reference).toUpperCase();
 if(!/^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(reference))errors.push('Utilisez une référence fictive de 1 à 40 caractères (lettres, chiffres, tirets).');
 if(!own(scenarios,options?.scenario))errors.push('Choisissez un scénario valide.');
 if(!own(approvals,options?.approval))errors.push('Choisissez une validation humaine simulée.');
 if(errors.length)return {errors};
 const trace=[];const add=(step,state,detail)=>trace.push({step,state,detail});
 const finish=(outcome)=>{
  add('Journal de résultat','journal',outcomes[outcome]+'. Aucun envoi, appel API ni changement réel.');
  return {errors:[],kind:'simulation-documentaire',version:1,executable:false,realAction:false,plan,test:{reference,scenario:options.scenario,approval:options.approval},outcome,trace,manualFallback:outcome==='success'?'Avant tout déploiement réel, vérifier les droits, les données, les coûts et l’autorisation.':plan.fallback};
 };
 add('Déclencheur','ok',plan.trigger+' Source : '+plan.source+'. Référence fictive : '+reference+'.');
 if(options.scenario==='missing'){add('Validation des entrées','blocked','Données requises incomplètes. Aucun brouillon ni action.');return finish('missing');}
 add('Validation des entrées','ok','Hypothèse de test : données fictives complètes. '+plan.data);
 if(options.scenario==='duplicate'||seen.includes(reference)){add('Contrôle des doublons','blocked','Référence déjà traitée dans cette simulation. Ne pas répéter l’action.');return finish('duplicate');}
 add('Contrôle des doublons','ok','Référence non traitée dans ce test.');
 if(options.scenario==='condition'){add('Condition','blocked','Hypothèse de test : la condition n’est pas satisfaite.');return finish('condition');}
 add('Condition','ok','Hypothèse de test : condition satisfaite. '+plan.rule);
 add('Brouillon','ok',plan.draft);
 if(options.approval==='refused'){add('Validation humaine','blocked','Refus simulé du rôle : '+plan.approver+'.');return finish('refused');}
 if(options.approval==='timeout'){add('Validation humaine','blocked','Délai dépassé : aucun accord présumé.');return finish('timeout');}
 add('Validation humaine','ok','Accord simulé du rôle : '+plan.approver+'.');
 if(options.scenario==='error'){add('Action simulée','blocked','Canal indisponible : arrêt, vérification humaine et aucun nouvel essai automatique.');return finish('error');}
 add('Action simulée','simulated',plan.action+' (description uniquement, non exécutée).');
 return finish('success');
}
function markdown(r){
 return ['# Simulation documentaire — '+md(r.plan.title),'','**Aucune action réelle.** Fichier non exécutable.','', '## Plan du flux',...Object.entries(fields).map(([k,[label]])=>'- '+label+' : '+md(r.plan[k])),'','## Test fictif','- Référence : '+r.test.reference,'- Scénario : '+scenarios[r.test.scenario],'- Approbation : '+approvals[r.test.approval],'- Résultat : '+outcomes[r.outcome],'','## Journal',...r.trace.map((t,i)=>(i+1)+'. **'+t.step+'** — '+md(t.detail)),'','## Repli et suite manuelle',md(r.manualFallback),'','## Avant un déploiement réel','- [ ] Vérifier les autorisations, le consentement et les règles de suppression.','- [ ] Utiliser un environnement de test distinct, sans données personnelles ni secrets.','- [ ] Définir les droits minimaux, coûts et limites du connecteur réel.','- [ ] Tester les doublons, erreurs, refus et la reprise manuelle.','- [ ] Prévoir un arrêt immédiat et un journal sans données inutiles.','- [ ] Ne jamais réessayer une action réelle sans vérifier son résultat précédent.'].join('\n');
}
if(typeof module!=='undefined'&&module.exports)module.exports={fields,presets,scenarios,approvals,outcomes,validate,simulate,markdown};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),form=$('flowForm');if(!form)return;
const status=$('flowStatus'),log=$('flowTrace'),summary=$('flowOutcome'),json=$('downloadFlowJson'),mdBtn=$('downloadFlowMd'),seen=new Set();
let current=null;
function clear(){current=null;log.replaceChildren();summary.textContent='Aucun résultat pour ces paramètres.';summary.removeAttribute('data-outcome');json.disabled=true;mdBtn.disabled=true;}
function read(){return Object.fromEntries(Object.keys(fields).map(k=>[k,$('flow-'+k).value]));}
function options(){return {reference:$('flowReference').value,scenario:$('flowScenario').value,approval:$('flowApproval').value};}
function count(){$('flowHistory').textContent=seen.size+' référence(s) fictive(s) traitée(s) dans ce plan, en mémoire de l’onglet.';}
function load(k){if(!own(presets,k))return;for(const [key,value] of Object.entries(presets[k]))$('flow-'+key).value=value;$('flowReference').value='TEST-001';$('flowScenario').value='normal';$('flowApproval').value='accepted';seen.clear();count();clear();status.textContent='Cas fictif chargé. Vérifiez le plan puis choisissez les conditions du test.';}
$('loadFlowCase').addEventListener('click',()=>load($('flowCase').value));
form.addEventListener('input',e=>{if(e.target.closest('#flowPlan')){seen.clear();count();}clear();status.textContent='Paramètres modifiés : lancez un nouveau test.';});
$('clearFlowHistory').addEventListener('click',()=>{seen.clear();count();clear();status.textContent='Historique fictif effacé. Le prochain test repart de zéro.';});
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const r=simulate(read(),options(),Array.from(seen));clear();if(r.errors.length){status.textContent=r.errors.join(' ');return;}current=r;if(r.outcome==='success')seen.add(r.test.reference);count();summary.textContent=outcomes[r.outcome];summary.dataset.outcome=r.outcome;for(const row of r.trace){const item=document.createElement('li'),heading=document.createElement('strong'),detail=document.createElement('p');item.dataset.state=row.state;heading.textContent=row.step;detail.textContent=row.detail;item.append(heading,detail);log.append(item);}status.textContent='Simulation terminée. '+r.manualFallback;json.disabled=false;mdBtn.disabled=false;});
function download(text,name,mime){const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Document de simulation téléchargé localement.';}
json.addEventListener('click',()=>{if(current)download(JSON.stringify(current,null,2)+'\n','simulation-flux.json','application/json');});
mdBtn.addEventListener('click',()=>{if(current)download(markdown(current),'simulation-flux.md','text/markdown');});
$('flowFields').disabled=false;$('flowCase').disabled=false;$('loadFlowCase').disabled=false;
const match=/^#cas-(devis|rappel|reponse)$/.exec(window.location.hash);if(match){$('flowCase').value=match[1];load(match[1]);}count();
})();
