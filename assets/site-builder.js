/* Cadrage Site — public demonstration. No network, no storage, no AI. */
(function(){
'use strict';
const sections={
 services:{label:'Services / produits',prompt:'Décrire chaque offre, son public, ce qui est compris et les limites.'},
 about:{label:'À propos',prompt:'Présenter l’entreprise, sa méthode et son expérience vérifiable.'},
 proof:{label:'Réalisations / preuves',prompt:'Ajouter uniquement des photos autorisées, exemples réels et références vérifiées.'},
 faq:{label:'Questions fréquentes',prompt:'Répondre aux questions réelles : délais, conditions, fonctionnement.'},
 visit:{label:'Informations pratiques',prompt:'Confirmer la zone, les horaires, l’accès et les modalités de visite.'}
};
const goals={contact:'Recevoir des demandes de contact',explain:'Présenter clairement son activité',visit:'Faire venir en boutique ou en atelier'};
const themes={
 calm:{label:'Sobre',bg:'#f8f7f3',ink:'#222b35',accent:'#234e64',soft:'#e3ecef'},
 studio:{label:'Créatif',bg:'#fff5ec',ink:'#322335',accent:'#773d75',soft:'#f2dfea'},
 nature:{label:'Naturel',bg:'#f5f6ec',ink:'#213c31',accent:'#315d48',soft:'#dde9d9'}
};
const presets={
 artisan:{business:'Atelier des Cycles — fictif',sector:'Réparation de vélos',audience:'Cyclistes du quartier',offer:'Révisions et réparations de vélos sur rendez-vous.',goal:'contact',proof:'Photos de travaux à sélectionner avec autorisation.',cta:'Demander un devis',email:'',phone:'',theme:'nature',sections:['services','proof','about','faq']},
 commerce:{business:'Librairie des Rives — fictif',sector:'Librairie indépendante',audience:'Lecteurs du quartier',offer:'Sélection de livres et conseils en boutique.',goal:'visit',proof:'Photos de la boutique à vérifier.',cta:'Préparer ma visite',email:'',phone:'',theme:'studio',sections:['services','visit','about','faq']},
 consultant:{business:'Studio Cap — fictif',sector:'Conseil en organisation',audience:'Indépendants et petites équipes',offer:'Entretiens de cadrage pour clarifier les priorités.',goal:'explain',proof:'Exemples anonymisés à préparer.',cta:'Échanger sur mon projet',email:'',phone:'',theme:'calm',sections:['services','about','proof','faq']}
};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md=s=>String(s).replace(/([\\\x60*_\[\]<>#!|])/g,'\\$1');
const limits={business:80,sector:80,audience:120,offer:300,proof:300,cta:70,email:120,phone:30};
function validate(raw){
 const v={};const errors=[];
 for(const [id,max] of Object.entries(limits)){
  const s=typeof raw[id]==='string'?raw[id].trim().replace(/\s+/g,' '):'';
  if(s.length>max)errors.push(id+' : texte trop long.');
  if(['business','sector','audience','offer','cta'].includes(id)&&!/\p{L}|\p{N}/u.test(s))errors.push(id+' : information manquante.');
  v[id]=s;
 }
 if(v.email&&!/^[A-Za-z0-9.!#$%&'*+/=?^_\x60{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/.test(v.email))errors.push('Adresse e-mail invalide.');
 if(v.phone&&(!/^\+?[0-9 ()\-.]+$/.test(v.phone)||v.phone.replace(/\D/g,'').length<6||v.phone.replace(/\D/g,'').length>15))errors.push('Téléphone invalide.');
 if(!own(goals,raw.goal))errors.push('Choisissez un objectif.');
 if(!own(themes,raw.theme))errors.push('Choisissez une identité.');
 const chosen=Array.isArray(raw.sections)?raw.sections:[];
 if(chosen.some(k=>!own(sections,k)))errors.push('Section inconnue.');
 v.sections=Object.keys(sections).filter(k=>chosen.includes(k));
 v.goal=raw.goal;v.theme=raw.theme;
 return {value:v,errors};
}
function make(raw){
 const {value:v,errors}=validate(raw);if(errors.length)return {errors};
 const pageList=[{id:'accueil',label:'Accueil',prompt:'Expliquer l’offre et afficher une action principale.'},...v.sections.map(k=>({id:k,...sections[k]})),{id:'contact',label:'Contact',prompt:'Indiquer un canal de contact réel et les informations légales nécessaires.'}];
 const contact=v.email||v.phone?'Coordonnées fournies : '+[v.email,v.phone].filter(Boolean).join(' / '):'Coordonnées à compléter avant publication.';
 const brief=['# Cadrage du site — '+md(v.business),'','Prototype de site vitrine monopage, non publié.','', '- Activité : '+md(v.sector),'- Public : '+md(v.audience),'- Objectif : '+goals[v.goal],'- Offre : '+md(v.offer),'- Action principale : '+md(v.cta),'- Identité : '+themes[v.theme].label,'- '+md(contact),'','## Arborescence (sections de la page)',...pageList.map((p,i)=>(i+1)+'. '+p.label+' — #'+p.id),'','## Wireframe textuel','En-tête et navigation → titre et offre → '+(v.sections.map(k=>sections[k].label).join(' → ')||'contenu principal')+' → contact → pied de page.','','## Checklist de contenu',...pageList.flatMap(p=>['### '+p.label,'- [ ] '+p.prompt]),'- [ ] '+(v.proof?'Vérifier les preuves proposées : '+md(v.proof):'Recenser les preuves réelles disponibles.'),'- [ ] Vérifier les droits, coordonnées et mentions légales.','- [ ] Tester clavier, téléphone, liens, contraste et contenu.','- [ ] Choisir un hébergement adapté et retirer le statut prototype seulement après validation.','','Aucune publication, formulaire, vente, collecte ou réservation automatique.'].join('\n');
 const t=themes[v.theme];
 const nav=pageList.map(p=>'<a href="#'+p.id+'">'+esc(p.label)+'</a>').join('');
 const body=v.sections.map(k=>'<section id="'+k+'"><h2>'+esc(sections[k].label)+'</h2><p class="todo">À compléter : '+esc(sections[k].prompt)+'</p>'+(k==='proof'&&v.proof?'<p>Éléments à vérifier : '+esc(v.proof)+'</p>':'')+'</section>').join('');
 const html='<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="'+esc(v.offer)+'"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+esc(v.business)+' — prototype</title><style>:root{color-scheme:light;--bg:'+t.bg+';--ink:'+t.ink+';--accent:'+t.accent+';--soft:'+t.soft+'}*{box-sizing:border-box}html{scroll-behavior:auto}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 system-ui,Arial,sans-serif;overflow-wrap:anywhere}header,main,footer{max-width:1100px;margin:auto;padding:24px clamp(16px,5vw,48px)}header{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}nav{display:flex;gap:8px 20px;flex-wrap:wrap}a{color:var(--accent);text-underline-offset:3px}nav a{padding:8px 0}a:focus-visible{outline:3px solid var(--accent);outline-offset:4px}.notice{background:var(--soft);padding:14px;border-radius:10px;font-size:14px}.hero{padding:clamp(32px,7vw,86px) 0}h1{font-size:clamp(36px,6vw,68px);line-height:1.05;letter-spacing:-.045em;margin:.4em 0}h2{font-size:clamp(24px,3vw,36px);line-height:1.2}section:not(.hero){border-top:1px solid var(--accent);padding:28px 0}.button{display:inline-block;background:var(--accent);color:white;padding:14px 22px;border-radius:9px;font-weight:700;text-decoration:none}.todo{font-style:italic}.skip{position:absolute;left:8px;top:-100px;background:white;padding:8px}.skip:focus{top:8px}footer{font-size:14px}@media(max-width:500px){header{display:block}nav{margin-top:12px}}</style></head><body><a class="skip" href="#accueil">Aller au contenu</a><header><strong>'+esc(v.business)+'</strong><nav aria-label="Navigation principale">'+nav+'</nav></header><main><p class="notice">Prototype de travail — informations et mentions à vérifier avant publication.</p><section class="hero" id="accueil"><p>'+esc(v.sector)+'</p><h1>'+esc(v.business)+'</h1><p>'+esc(v.offer)+'</p><p>Pour : '+esc(v.audience)+'</p><a class="button" href="#contact">'+esc(v.cta)+'</a></section>'+body+'<section id="contact"><h2>Contact</h2><p>'+esc(contact)+'</p><p class="todo">Aucun formulaire ni envoi automatique. Ajouter et vérifier un canal de contact réel avant publication.</p></section></main><footer>Prototype non publié · Mentions légales et politique de confidentialité à compléter selon le projet.</footer></body></html>';
 return {errors:[],brief,html,pages:pageList};
}
const api={sections,goals,themes,presets,validate,make};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),form=$('siteForm');
if(!form)return;
const fields=$('siteFields'),status=$('siteStatus'),output=$('siteBrief'),preview=$('sitePreview'),htmlButton=$('downloadSite'),briefButton=$('downloadBrief');
let result=null;
const sectionInputs=Array.from(form.querySelectorAll('[data-section]'));
function read(){return {...Object.fromEntries([...Object.keys(limits),'goal','theme'].map(id=>[id,$('site-'+id).value])),sections:sectionInputs.filter(c=>c.checked).map(c=>c.dataset.section)};}
function invalidate(){result=null;output.textContent='';preview.removeAttribute('srcdoc');htmlButton.disabled=true;briefButton.disabled=true;status.textContent='Paramètres modifiés. Générez à nouveau le prototype.';}
function load(key){if(!own(presets,key))return;const p=presets[key];for(const id of [...Object.keys(limits),'goal','theme'])$('site-'+id).value=p[id];sectionInputs.forEach(c=>{c.checked=p.sections.includes(c.dataset.section);});invalidate();status.textContent='Exemple fictif chargé. Modifiez-le ou générez le prototype.';}
$('loadSiteCase').addEventListener('click',()=>load($('siteCase').value));
form.addEventListener('input',invalidate);
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const next=make(read());if(next.errors.length){invalidate();status.textContent=next.errors.join(' ');return;}result=next;output.textContent=result.brief;preview.srcdoc=result.html.replace(/href="#([a-z]+)"/g,'href="about:srcdoc#$1"');htmlButton.disabled=false;briefButton.disabled=false;status.textContent='Prototype et cahier de pages générés. Rien n’est envoyé ni publié.';});
function download(text,name,type){const blob=new Blob([text],{type:type+';charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Fichier préparé sur votre appareil.';}
htmlButton.addEventListener('click',()=>{if(result)download(result.html,'prototype-site.html','text/html');});
briefButton.addEventListener('click',()=>{if(result)download(result.brief,'cadrage-site.md','text/markdown');});
fields.disabled=false;$('siteCase').disabled=false;$('loadSiteCase').disabled=false;
const match=/^#cas-(artisan|commerce|consultant)$/.exec(window.location.hash);if(match){$('siteCase').value=match[1];load(match[1]);}
})();
