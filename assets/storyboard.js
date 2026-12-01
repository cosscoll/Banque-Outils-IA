/* Storyboard — local planning tool. No media generation or external connection. */
(function(){
'use strict';
const targets=[15,30,60],formats={vertical:'Vertical 9:16',horizontal:'Horizontal 16:9'};
const presets={
 artisan:{title:'Découvrir un artisan — fictif',objective:'Présenter une activité de réparation de vélos',audience:'Cyclistes du quartier',target:30,format:'vertical',cta:'Demandez les disponibilités.',shots:[
 {title:'Accroche',duration:5,action:'Plan large de l’atelier, sans client identifiable.',voice:'Votre vélo a besoin d’entretien ?',caption:'Votre vélo a besoin d’entretien ?',reference:''},
 {title:'Le geste',duration:12,action:'Gros plan sur le contrôle des freins.',voice:'Découvrez les points que nous pouvons vérifier lors d’une révision.',caption:'Contrôle des freins et des points d’entretien',reference:''},
 {title:'Présentation',duration:8,action:'Montrer un poste de travail rangé.',voice:'Nous examinons votre vélo avant de proposer les travaux nécessaires.',caption:'Un diagnostic avant les travaux',reference:''},
 {title:'Action',duration:5,action:'Carton final avec le nom fictif de l’atelier.',voice:'Demandez les disponibilités.',caption:'Demandez les disponibilités.',reference:''}]},
 tutoriel:{title:'Tutoriel produit — fictif',objective:'Expliquer comment ranger un carnet de notes',audience:'Clients d’une papeterie',target:15,format:'vertical',cta:'Découvrez le carnet en boutique.',shots:[
 {title:'Départ',duration:4,action:'Montrer le carnet fermé sur une table.',voice:'Voici comment organiser ce carnet.',caption:'Organiser son carnet',reference:''},
 {title:'Démonstration',duration:7,action:'Séparer les pages en trois rubriques.',voice:'Créez trois rubriques : idées, tâches et suivi.',caption:'Idées · tâches · suivi',reference:''},
 {title:'Action',duration:4,action:'Montrer le résultat sans informations privées.',voice:'Découvrez le carnet en boutique.',caption:'Découvrez le carnet en boutique.',reference:''}]},
 visite:{title:'Visite d’atelier — fictive',objective:'Faire comprendre les étapes de création d’un objet',audience:'Visiteurs et futurs clients',target:60,format:'horizontal',cta:'Renseignez-vous sur les visites.',shots:[
 {title:'Entrée',duration:8,action:'Plan extérieur sans plaque ni personne identifiable.',voice:'Bienvenue dans notre atelier fictif.',caption:'Bienvenue à l’atelier',reference:''},
 {title:'Préparation',duration:15,action:'Présenter les matériaux autorisés.',voice:'Nous commençons par choisir les matériaux selon le projet.',caption:'Choisir les matériaux',reference:''},
 {title:'Fabrication',duration:17,action:'Filmer un geste de fabrication en sécurité.',voice:'Chaque pièce est préparée puis assemblée selon les étapes prévues.',caption:'Préparation et assemblage',reference:''},
 {title:'Contrôle',duration:12,action:'Montrer un contrôle visuel de l’objet.',voice:'Nous vérifions le résultat avant de présenter la pièce.',caption:'Vérifier le résultat',reference:''},
 {title:'Action',duration:8,action:'Carton final, sans coordonnées non vérifiées.',voice:'Renseignez-vous sur les visites de l’atelier.',caption:'Renseignez-vous sur les visites.',reference:''}]}
};
const limits={title:100,objective:180,audience:120,cta:100};
const shotLimits={title:80,action:300,voice:220,caption:160,reference:120};
const clean=x=>typeof x==='string'?x.trim().replace(/\s+/g,' '):'';
const has=x=>/[\p{L}\p{N}]/u.test(x);
function build(raw){
 const errors=[],p={};
 for(const [k,max] of Object.entries(limits)){p[k]=clean(raw?.[k]);if(p[k].length>max||(k!=='cta'&&!has(p[k])))errors.push('Projet : champ '+k+' invalide.');}
 p.target=Number(raw?.target);p.format=raw?.format;
 if(!targets.includes(p.target))errors.push('Durée cible invalide.');
 if(!Object.prototype.hasOwnProperty.call(formats,p.format))errors.push('Orientation invalide.');
 const input=Array.isArray(raw?.shots)?raw.shots:[];
 if(input.length<1||input.length>12)errors.push('Prévoyez de 1 à 12 plans.');
 const shots=[];let total=0;
 for(const [i,s] of input.slice(0,12).entries()){
  const item={};for(const [k,max] of Object.entries(shotLimits)){item[k]=clean(s?.[k]);if(item[k].length>max||(['title','action'].includes(k)&&!has(item[k])))errors.push('Plan '+(i+1)+' : champ '+k+' invalide.');}
  const duration=typeof s?.duration==='number'?s.duration:Number(s?.duration);if(!Number.isInteger(duration)||duration<1||duration>60)errors.push('Plan '+(i+1)+' : durée entière de 1 à 60 secondes requise.');
  item.duration=duration;item.start=total;total+=duration;item.end=total;
  shots.push(item);
 }
 if(errors.length)return {errors};
 const warnings=[];if(total>p.target)warnings.push('Dépassement de '+(total-p.target)+' s : réduisez les plans avant tournage.');
 else if(total<p.target)warnings.push('Il reste '+(p.target-total)+' s sur la durée cible. La durée exportée est celle des plans.');
 else warnings.push('Durée totale égale à la cible.');
 if(!p.cta)warnings.push('Aucune action finale renseignée (facultative).');
 else warnings.push('Action souhaitée : '+p.cta+' — vérifiez sa présence dans le dernier plan.');
 shots.forEach((s,i)=>{const words=s.voice?s.voice.split(/\s+/).length:0;if(words/s.duration>2.5)warnings.push('Plan '+(i+1)+' : voix off potentiellement trop rapide (>150 mots/min).');if(s.caption&&Array.from(s.caption).length/s.duration>17)warnings.push('Plan '+(i+1)+' : sous-titre potentiellement trop dense (>17 caractères/s).');});
 return {errors:[],project:p,shots,total,delta:total-p.target,warnings};
}
const pad=(n,k=2)=>String(n).padStart(k,'0');
function stamp(n){return pad(Math.floor(n/3600))+':'+pad(Math.floor(n/60)%60)+':'+pad(n%60);}
function safeCell(x){let s=String(x??'');if(/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(r){return '\uFEFF'+[['Plan','Titre','Début (s)','Fin (s)','Durée (s)','Action / cadrage','Voix off','Sous-titre','Référence locale (nom uniquement)'],...r.shots.map((s,i)=>[i+1,s.title,s.start,s.end,s.duration,s.action,s.voice,s.caption,s.reference])].map(row=>row.map(safeCell).join(';')).join('\r\n')+'\r\n';}
function plain(r){const p=r.project;return ['STORYBOARD — '+p.title,'Plan de travail : aucune vidéo ou voix générée.','Objectif : '+p.objective,'Public : '+p.audience,'Format : '+formats[p.format],'Durée prévue : '+r.total+' s / '+p.target+' s','Action souhaitée : '+(p.cta||'Non renseignée'),'','PLANS',...r.shots.flatMap((s,i)=>[(i+1)+'. '+stamp(s.start)+' → '+stamp(s.end)+' — '+s.title,'Action : '+s.action,'Voix : '+(s.voice||'Sans voix off'),'Sous-titre : '+(s.caption||'À définir / sans dialogue'),'Référence : '+(s.reference||'Aucune'),'']),'SCRIPT DE VOIX OFF',...r.shots.filter(s=>s.voice).map(s=>'['+stamp(s.start)+'] '+s.voice),'','VÉRIFICATIONS',...r.warnings.map(w=>'- '+w),'- Vérifier les droits des images, musiques, voix, lieux et personnes.','- Confirmer tous les faits et les autorisations ; tester cadrage, lumière et son.','- Relire les sous-titres après montage, ajuster les timings et transcrire les sons utiles.','- Ne pas publier avant relecture humaine.'].join('\n');}
function captions(r){return r.shots.filter(s=>s.caption).map((s,i)=>(i+1)+'\n'+stamp(s.start)+',000 --> '+stamp(s.end)+',000\n'+s.caption.replace(/[<>]/g,c=>c==='<'?'‹':'›')).join('\n\n')+'\n';}
if(typeof module!=='undefined'&&module.exports)module.exports={targets,formats,presets,build,csv,plain,captions,stamp,safeCell};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),form=$('storyForm');if(!form)return;
const keys=[...Object.keys(limits),'target','format'];const shots=$('storyShots'),status=$('storyStatus'),result=$('storyResult'),summary=$('storySummary'),timeline=$('storyTimeline'),warnings=$('storyWarnings'),buttons=['storyCsv','storyTxt','storySrt'].map($);
let current=null;
function clear(){current=null;buttons.forEach(b=>b.disabled=true);result.textContent='';timeline.replaceChildren();warnings.replaceChildren();summary.textContent='Générez un storyboard pour voir les durées.';summary.removeAttribute('data-state');}
function changed(){clear();status.textContent='Paramètres modifiés : générez à nouveau le plan.';}
function renumber(){const nodes=Array.from(shots.children);nodes.forEach((el,i)=>{el.querySelector('legend').textContent='Plan '+(i+1);el.querySelector('[data-move="up"]').disabled=i===0;el.querySelector('[data-move="down"]').disabled=i===nodes.length-1;el.querySelector('[data-remove]').disabled=nodes.length===1;});$('addStoryShot').disabled=nodes.length>=12;}
function add(s={title:'',duration:5,action:'',voice:'',caption:'',reference:''}){
 if(shots.children.length>=12)return;const el=document.createElement('fieldset');el.className='sb-sections story-shot';const legend=document.createElement('legend');el.append(legend);
 const fields=[['title','Titre du plan',80],['duration','Durée en secondes',0],['action','Action / cadrage',300],['voice','Voix off (facultatif)',220],['caption','Sous-titre (facultatif)',160],['reference','Nom de fichier de référence (facultatif)',120]];
 for(const [key,label,max] of fields){const l=document.createElement('label');l.textContent=label;const input=document.createElement(key==='action'||key==='voice'||key==='caption'?'textarea':'input');input.dataset.field=key;if(input.tagName==='TEXTAREA')input.rows=2;if(max)input.maxLength=max;if(key==='duration'){input.type='number';input.min='1';input.max='60';input.step='1';}input.required=['title','duration','action'].includes(key);input.value=String(s[key]??'');l.append(input);el.append(l);}
 const actions=document.createElement('div');actions.className='sb-actions';
 for(const [label,direction] of [['Monter','up'],['Descendre','down'],['Supprimer','remove']]){const b=document.createElement('button');b.type='button';b.className='sb-button';b.textContent=label;if(direction==='remove')b.dataset.remove='true';else b.dataset.move=direction;b.addEventListener('click',()=>{if(direction==='up'&&el.previousElementSibling)shots.insertBefore(el,el.previousElementSibling);if(direction==='down'&&el.nextElementSibling)shots.insertBefore(el.nextElementSibling,el);if(direction==='remove'&&shots.children.length>1)el.remove();renumber();changed();if(direction==='remove')$('addStoryShot').focus();else b.focus();});actions.append(b);}el.append(actions);shots.append(el);renumber();
}
function load(k){if(!Object.prototype.hasOwnProperty.call(presets,k))return;const p=presets[k];for(const key of keys)$('story-'+key).value=String(p[key]);shots.replaceChildren();p.shots.forEach(add);clear();status.textContent='Cas fictif chargé. Personnalisez les plans et lancez la génération.';}
function read(){return {...Object.fromEntries(keys.map(k=>[k,$('story-'+k).value])),shots:Array.from(shots.children).map(el=>Object.fromEntries(Array.from(el.querySelectorAll('[data-field]')).map(n=>[n.dataset.field,n.value])))};}
function render(r){summary.textContent=r.total+' s / '+r.project.target+' s — '+(r.delta>0?'dépassement de '+r.delta+' s':r.delta<0?'reste '+(-r.delta)+' s':'durée exacte');summary.dataset.state=r.delta>0?'over':'ok';r.shots.forEach((s,i)=>{const item=document.createElement('li'),head=document.createElement('strong'),txt=document.createElement('p'),bar=document.createElement('div'),fill=document.createElement('span');head.textContent=(i+1)+'. '+s.title+' · '+stamp(s.start)+' → '+stamp(s.end);txt.textContent=s.action;bar.className='story-bar';fill.style.width=(s.duration/Math.max(r.total,r.project.target)*100)+'%';bar.append(fill);item.append(head,bar,txt);timeline.append(item);});r.warnings.forEach(w=>{const li=document.createElement('li');li.textContent=w;warnings.append(li);});result.textContent=plain(r);buttons.forEach(b=>b.disabled=false);buttons[2].disabled=!r.shots.some(s=>s.caption);}
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Fichier préparé sur votre appareil.';}
$('loadStoryCase').addEventListener('click',()=>load($('storyCase').value));$('addStoryShot').addEventListener('click',()=>{add();changed();shots.lastElementChild.querySelector('input').focus();});
form.addEventListener('input',changed);form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;clear();const r=build(read());if(r.errors.length){status.textContent=r.errors.join(' ');return;}current=r;render(r);status.textContent='Storyboard généré. Vérifiez le rythme et les droits avant tournage.';});
buttons[0].addEventListener('click',()=>{if(current)download(csv(current),'storyboard.csv','text/csv');});buttons[1].addEventListener('click',()=>{if(current)download(plain(current),'storyboard.txt','text/plain');});buttons[2].addEventListener('click',()=>{if(current&&current.shots.some(s=>s.caption))download(captions(current),'sous-titres-brouillon.srt','text/plain');});
$('storyFields').disabled=false;$('storyCase').disabled=false;$('loadStoryCase').disabled=false;add();const match=/^#cas-(artisan|tutoriel|visite)$/.exec(window.location.hash);if(match){$('storyCase').value=match[1];load(match[1]);}
})();
