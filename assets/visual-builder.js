/* Brief Visuel — original editable SVG templates; all computation local. */
(function(){
'use strict';
const formats={post:[1080,1080,'Publication carrée'],affiche:[1080,1350,'Affiche numérique verticale'],banniere:[1600,600,'Bannière horizontale'],miniature:[1280,720,'Miniature vidéo']};
const styles={editorial:'Éditorial',minimal:'Minimal',geometric:'Géométrique'};
const presets={
 atelier:{title:'Un atelier pour créer',subtitle:'Découvrez une nouvelle activité créative. Informations et dates à confirmer.',audience:'Adultes curieux de création',cta:'Découvrir l’atelier',format:'affiche',style:'editorial',background:'#F8EFE3',foreground:'#262327',accent:'#A34C36'},
 menu:{title:'La carte du jour',subtitle:'Une sélection à découvrir en boutique. Produits et prix à compléter.',audience:'Clients du quartier',cta:'Voir la sélection',format:'post',style:'minimal',background:'#F2F5EC',foreground:'#25382E',accent:'#305E4C'},
 saison:{title:'Une nouvelle saison',subtitle:'Découvrez notre prochaine sélection. Offre fictive à adapter.',audience:'Visiteurs de la boutique',cta:'En savoir plus',format:'banniere',style:'geometric',background:'#27213A',foreground:'#F7EDE0',accent:'#E8B7A8'}
};
const limits={title:85,subtitle:150,audience:120,cta:45};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const md=s=>String(s).replace(/([\\\x60*_\[\]<>#!|])/g,'\\$1');
function luminance(hex){const rgb=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function validate(raw){
 const v={},errors=[];
 for(const [k,max] of Object.entries(limits)){
  const s=typeof raw?.[k]==='string'?raw[k].trim().replace(/\s+/g,' '):'';
  if(s.length>max||((k==='title'||k==='audience')&&!/[\p{L}\p{N}]/u.test(s)))errors.push(({title:'Titre',subtitle:'Sous-titre',audience:'Public',cta:'Action'}[k])+' : longueur ou contenu invalide.');
  if(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s))errors.push('Caractères de contrôle non autorisés.');
  v[k]=s;
 }
 for(const k of ['background','foreground','accent']){if(typeof raw?.[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(raw[k]))errors.push('Couleur hexadécimale invalide.');else v[k]=raw[k].toUpperCase();}
 if(!own(formats,raw?.format)||!own(styles,raw?.style))errors.push('Format ou style inconnu.');
 v.format=raw?.format;v.style=raw?.style;
 if(!errors.length&&contrast(v.background,v.foreground)<4.5)errors.push('Contraste texte/fond insuffisant : '+contrast(v.background,v.foreground).toFixed(2)+':1. Choisissez au moins 4,5:1.');
 return {v,errors};
}
// Conservative glyph budget; no reliance on downloadable fonts. Split long words too.
function wrap(text,capacity){
 const out=[];let line='';
 for(const word of text.split(' ')){
  const chars=Array.from(word);
  if(chars.length>capacity){
   if(line){out.push(line);line='';}
   while(chars.length>capacity)out.push(chars.splice(0,capacity).join(''));
   line=chars.join('');
  }else if(!line)line=word;
  else if(Array.from(line+' '+word).length<=capacity)line+=' '+word;
  else{out.push(line);line=word;}
 }
 if(line)out.push(line);return out;
}
function fit(text,width,height,max,min){
 if(!text)return {size:min,lines:[],height:0};
 for(let size=Math.floor(max);size>=min;size--){
  const capacity=Math.floor(width/(size*1.15));if(capacity<1)continue;
  const lines=wrap(text,capacity),used=lines.length*size*1.24;
  if(used<=height)return {size,lines,height:used};
 }
 return null;
}
function make(raw){
 const {v,errors}=validate(raw);if(errors.length)return {errors};
 const [w,h,label]=formats[v.format],m=Math.round(Math.min(w,h)*.075),wide=w/h>1.6,usable=w-2*m;
 const designWidth=Math.floor(usable*(wide&&v.style!=='minimal'?.79:1));
 const top=m+Math.round(h*.07),bottom=h-m,ctaSpace=v.cta?Math.round(h*.19):0;
 const textHeight=bottom-top-ctaSpace,subHeight=v.subtitle?Math.floor(textHeight*.37):0;
 const titleHeight=textHeight-subHeight-(v.subtitle?Math.round(h*.035):0);
 const title=fit(v.title,designWidth,titleHeight,Math.min(w*.09,h*.17),28);
 const subtitle=fit(v.subtitle,designWidth,subHeight,Math.min(w*.042,h*.065),18);
 const cta=fit(v.cta,designWidth-2*m*.36,Math.round(h*.11),Math.min(w*.035,h*.055),16);
 if(!title||!subtitle||!cta)return {errors:['Texte trop dense pour ce format : raccourcissez le titre, le sous-titre ou l’action.']};
 const ctaColor=contrast(v.accent,'#000000')>=contrast(v.accent,'#FFFFFF')?'#000000':'#FFFFFF';
 const ratio=contrast(v.background,v.foreground),buttonRatio=contrast(v.accent,ctaColor);
 const yTitle=top,ySub=top+title.height+(v.subtitle?Math.round(h*.035):0);
 const text=(block,x,y,fill,weight)=>block.lines.map((line,i)=>'<text x="'+x+'" y="'+(y+block.size+i*block.size*1.24).toFixed(2)+'" font-size="'+block.size+'" font-weight="'+weight+'" fill="'+fill+'">'+esc(line)+'</text>').join('');
 const decor=v.style==='editorial'?'<rect x="'+m+'" y="'+m+'" width="'+Math.round(usable*.22)+'" height="'+Math.max(5,Math.round(h*.012))+'" fill="'+v.accent+'"/>':v.style==='geometric'?'<path d="M '+w+' 0 L '+w+' '+Math.round(h*.28)+' L '+Math.round(w*.84)+' 0 Z" fill="'+v.accent+'"/><rect x="'+m+'" y="'+m+'" width="'+Math.round(usable*.10)+'" height="8" fill="'+v.accent+'"/>':'<rect x="'+m+'" y="'+m+'" width="'+Math.round(usable*.10)+'" height="4" fill="'+v.accent+'"/>';
 const ctaH=cta.height+Math.round(m*.5),ctaY=bottom-ctaH;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-labelledby="visual-title"><title id="visual-title">'+esc(v.title)+'</title><rect width="'+w+'" height="'+h+'" fill="'+v.background+'"/>'+decor+'<g font-family="Arial, Helvetica, sans-serif">'+text(title,m,yTitle,v.foreground,700)+text(subtitle,m,ySub,v.foreground,400)+(v.cta?'<rect x="'+m+'" y="'+ctaY+'" width="'+designWidth+'" height="'+ctaH+'" rx="'+Math.round(m*.18)+'" fill="'+v.accent+'"/>'+text(cta,Math.round(m*1.36),ctaY+Math.round(m*.25),ctaColor,700):'')+'</g></svg>';
 const brief=['# Brief visuel — '+md(v.title),'','- Support : '+label+' ('+w+' × '+h+' px)','- Public : '+md(v.audience),'- Style : '+styles[v.style],'- Titre : '+md(v.title),'- Sous-titre : '+md(v.subtitle||'Non renseigné'),'- Action : '+md(v.cta||'Non renseignée'),'- Palette : '+v.background+' / '+v.foreground+' / '+v.accent,'- Contraste texte/fond : '+ratio.toFixed(2)+':1 ; action : '+buttonRatio.toFixed(2)+':1.','- Marge de sécurité : '+m+' px.','','## Hiérarchie','1. Titre principal.','2. Sous-titre explicatif si renseigné.','3. Action si renseignée.','','## Avant diffusion','- [ ] Vérifier les faits, dates, tarifs et droits des éléments ajoutés.','- [ ] Vérifier le rendu à la taille de diffusion, sur téléphone et dans l’éditeur cible.','- [ ] Adapter les dimensions aux exigences du canal.','- [ ] Pour l’impression : vérifier fonds perdus, résolution et couleurs auprès de l’imprimeur.','','SVG éditable : les textes restent des éléments textuels. Les polices système peuvent varier selon l’appareil. Ce gabarit ne constitue ni une identité complète ni une image générée par IA.'].join('\n');
 return {errors:[],svg,brief,width:w,height:h,contrast:ratio,ctaContrast:buttonRatio,layout:{margin:m,designWidth,title,subtitle,cta}};
}
if(typeof module!=='undefined'&&module.exports)module.exports={formats,styles,presets,contrast,validate,make,fit};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),form=$('visualForm');if(!form)return;
const keys=[...Object.keys(limits),'format','style','background','foreground','accent'];
let current=null,previewURL=null,generation=0;
const preview=$('visualPreview'),status=$('visualStatus'),buttons=['downloadVisualSvg','downloadVisualPng','downloadVisualMd'].map($);
function clear(){generation++;current=null;buttons.forEach(b=>b.disabled=true);preview.removeAttribute('src');preview.hidden=true;$('visualBrief').textContent='';$('visualContrast').textContent='';if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}}
function load(k){if(!own(presets,k))return;for(const key of keys)$('visual-'+key).value=presets[k][key];clear();status.textContent='Exemple fictif chargé. Personnalisez puis générez.';}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('loadVisualCase').addEventListener('click',()=>load($('visualCase').value));
form.addEventListener('input',()=>{clear();status.textContent='Paramètres modifiés. Générez à nouveau le visuel.';});
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;clear();const r=make(Object.fromEntries(keys.map(k=>[k,$('visual-'+k).value])));if(r.errors.length){status.textContent=r.errors.join(' ');return;}current=r;previewURL=URL.createObjectURL(new Blob([r.svg],{type:'image/svg+xml;charset=utf-8'}));preview.src=previewURL;preview.hidden=false;$('visualBrief').textContent=r.brief;$('visualContrast').textContent='Texte/fond : '+r.contrast.toFixed(2)+':1 · Action : '+r.ctaContrast.toFixed(2)+':1. Seuil de 4,5:1 atteint pour ces couleurs.';buttons.forEach(b=>b.disabled=false);status.textContent='Gabarit généré localement. Vérifiez la lisibilité avant diffusion.';});
buttons[0].addEventListener('click',()=>{if(current)download(new Blob([current.svg],{type:'image/svg+xml;charset=utf-8'}),'visuel-editable.svg');});
buttons[2].addEventListener('click',()=>{if(current)download(new Blob([current.brief],{type:'text/markdown;charset=utf-8'}),'brief-visuel.md');});
buttons[1].addEventListener('click',async()=>{
 if(!current)return;const r=current,token=generation;buttons[1].disabled=true;
 const url=URL.createObjectURL(new Blob([r.svg],{type:'image/svg+xml;charset=utf-8'}));
 try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=r.width;canvas.height=r.height;canvas.getContext('2d').drawImage(img,0,0);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('PNG');if(token===generation){download(blob,'visuel.png');status.textContent='PNG préparé localement, aux dimensions du format choisi.';}}
 catch(e){if(token===generation)status.textContent='Export PNG indisponible dans ce navigateur ; utilisez le SVG.';}
 finally{URL.revokeObjectURL(url);if(token===generation)buttons[1].disabled=false;}
});
$('visualFields').disabled=false;$('visualCase').disabled=false;$('loadVisualCase').disabled=false;
const match=/^#cas-(atelier|menu|saison)$/.exec(window.location.hash);if(match){$('visualCase').value=match[1];load(match[1]);}
})();
