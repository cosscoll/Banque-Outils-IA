/* Banque Outils IA — générateur de brouillons local.
   Ne transmet aucun champ. Compose des modèles, sans IA générative. */
(()=>{
  'use strict';
  const form=document.getElementById('messageForm');
  if(!form)return;
  const output=document.getElementById('messageOutput');
  const status=document.getElementById('messageStatus');
  const copy=document.getElementById('copyMessage');
  const save=document.getElementById('saveMessage');
  const value=id=>document.getElementById(id).value.trim().replace(/\s+/g,' ');
  const fragment=s=>s.replace(/[.!?;,:…\s]+$/g,'').trim();
  const sentence=s=>{
    const clean=s.trim().replace(/[,;:]+$/,'').trimEnd();
    return /[.!?…]$/.test(clean)?clean:clean+'.';
  };
  const hasContent=s=>/[\p{L}\p{N}]/u.test(s);
  // A leading article does not prove that the input is a noun phrase.
  // Neutral labels preserve both a description and a complete sentence.
  const offerLine=v=>'Offre : '+sentence(v.offer);
  const upper=s=>s.charAt(0).toLocaleUpperCase('fr')+s.slice(1);
  const validChannel=new Set(['email','post','web']);
  const validTone=new Set(['pro','warm','direct']);
  const limits={business:80,audience:110,offer:160,benefit:160,cta:160};
  const cases={
    artisan:{business:'Atelier des Cycles (fictif)',audience:'les cyclistes du quartier',offer:'Nous proposons une révision de vélo sur rendez-vous.',benefit:'identifier les points d’entretien à prévoir',cta:'Contactez-nous pour demander un créneau.',channel:'email',tone:'pro'},
    commerce:{business:'Librairie des Rives (fictive)',audience:'les lecteurs du quartier',offer:'une sélection de livres à découvrir en boutique',benefit:'trouver une lecture adaptée à ses envies',cta:'Venez découvrir la sélection en boutique.',channel:'post',tone:'warm'},
    consultant:{business:'Studio Cap (fictif)',audience:'les indépendants qui lancent leur activité',offer:'Un entretien permet de clarifier les priorités du projet.',benefit:'identifier les prochaines étapes du projet',cta:'Demandez un premier échange.',channel:'web',tone:'direct'}
  };
  const caseSelect=document.getElementById('messageCase');
  const caseButton=document.getElementById('loadMessageCase');
  const checklist=document.getElementById('reviewChecklist');
  const reviewStatus=document.getElementById('reviewStatus');
  const checks=checklist?Array.from(checklist.querySelectorAll('input[type="checkbox"]')):[];
  let edited=false;
  function refreshReview(){
    if(!reviewStatus)return;
    const count=checks.filter(check=>check.checked).length;
    reviewStatus.textContent=count+'/'+checks.length+' points vérifiés'+(count===checks.length?' par vous. Cela ne garantit pas la conformité du message.':'.');
  }
  function clearReview(){
    checks.forEach(check=>{check.checked=false;});
    refreshReview();
  }
  checks.forEach(check=>check.addEventListener('change',refreshReview));
  function mayReplace(){
    return !edited||!output.value.trim()||window.confirm('Votre brouillon a été modifié. Voulez-vous vraiment le remplacer ? Copiez ou téléchargez-le avant si nécessaire.');
  }
  function loadCase(key){
    if(!Object.prototype.hasOwnProperty.call(cases,key))return false;
    caseSelect.value=key;
    Object.entries(cases[key]).forEach(([id,text])=>{document.getElementById(id).value=text;});
    status.textContent='Exemple fictif chargé. '+(output.value.trim()?'Votre brouillon est conservé. ':'')+'Cliquez sur « Créer mon brouillon » pour générer le texte.';
    return true;
  }
  if(caseButton&&caseSelect){
    caseButton.addEventListener('click',()=>loadCase(caseSelect.value));
    // Only the three fixed public case IDs are read; no arbitrary URL content is reflected.
    const hash=typeof window!=='undefined'&&window.location?window.location.hash:'';
    const match=/^#cas-(artisan|commerce|consultant)$/.exec(hash);
    if(match)loadCase(match[1]);
  }
  const introductions={
    pro:'Nous vous présentons notre offre.',
    warm:'Nous souhaitons partager avec vous une idée à découvrir.',
    direct:'Voici notre proposition, en bref.'
  };
  const hooks={
    pro:'Une proposition à découvrir',
    warm:'Une idée à partager',
    direct:'En bref'
  };
  const webHeadings={
    pro:'Notre approche',
    warm:'Avançons ensemble',
    direct:'L’essentiel'
  };

  function build(v){
    if(v.channel==='email'){
      return [
        'Objet : '+upper(fragment(v.benefit))+' — '+v.business,'',
        'Bonjour,','',
        introductions[v.tone],'',
        'Notre activité : '+sentence(v.business),
        'Notre offre : '+sentence(v.offer),
        'Public concerné : '+sentence(v.audience),
        'Bénéfice recherché : '+sentence(v.benefit),'',
        sentence(v.cta),'',
        v.tone==='warm'?'Au plaisir d’échanger,':'Bien cordialement,',
        v.business
      ].join('\n');
    }
    if(v.channel==='post'){
      return [
        hooks[v.tone]+' · '+v.business,'',
        offerLine(v),
        'Public concerné : '+sentence(v.audience),
        'Objectif : '+sentence(v.benefit),'',
        sentence(v.cta)
      ].join('\n');
    }
    return [
      webHeadings[v.tone],'',
      'Notre objectif : '+sentence(v.benefit),'',
      'Activité : '+sentence(v.business),'',
      offerLine(v),
      'Public concerné : '+sentence(v.audience),'',
      sentence(v.cta)
    ].join('\n');
  }

  function syncExport(){
    const hasText=output.value.trim().length>0;
    copy.disabled=!hasText;
    save.disabled=!hasText;
  }

  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const values={
      business:value('business'),audience:value('audience'),
      offer:value('offer'),benefit:value('benefit'),cta:value('cta'),
      channel:value('channel'),tone:value('tone')
    };
    if(Object.values(values).some(x=>!hasContent(x))||Object.entries(limits).some(([id,max])=>values[id].length>max)||!validChannel.has(values.channel)||!validTone.has(values.tone)){
      status.textContent='Complétez les champs requis avec du texte ou des chiffres et choisissez un format valide. Le brouillon précédent reste inchangé.';
      return;
    }
    if(!mayReplace()){status.textContent='Remplacement annulé. Votre brouillon est conservé.';return;}
    output.value=build(values);
    edited=false;
    clearReview();
    syncExport();
    status.textContent='Brouillon créé sur votre appareil. Relisez-le et modifiez-le librement.';
  });

  output.addEventListener('input',()=>{
    edited=true;
    clearReview();
    syncExport();
    status.textContent=output.value.trim()?'Brouillon modifié. Vous pouvez copier ou exporter cette version.':'Brouillon vide. Créez un nouveau texte.';
  });
  form.addEventListener('input',()=>{
    if(output.value.trim())status.textContent='Les champs ont changé. Cliquez sur « Créer mon brouillon » pour recalculer le texte.';
  });

  copy.addEventListener('click',async()=>{
    if(!output.value.trim())return;
    if(navigator.clipboard&&navigator.clipboard.writeText){
      try{
        await navigator.clipboard.writeText(output.value);
        status.textContent='Texte copié.';
        return;
      }catch(error){/* Sélection manuelle de secours. */}
    }
    output.focus();output.select();
    status.textContent='Texte sélectionné : utilisez Ctrl+C ou Cmd+C pour le copier.';
  });

  save.addEventListener('click',()=>{
    if(!output.value.trim())return;
    const blob=new Blob([output.value],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download='banque-outils-ia-brouillon.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent='Fichier texte préparé sur votre appareil.';
  });

  form.addEventListener('reset',event=>{
    if(!mayReplace()){event.preventDefault();status.textContent='Réinitialisation annulée. Votre brouillon est conservé.';return;}
    output.value='';
    edited=false;
    clearReview();
    syncExport();
    status.textContent='Exemple restauré.';
  });
  // Fail closed: inputs cannot be submitted by the browser without the local controller.
  const fields=document.getElementById('messageFields');
  if(fields)fields.disabled=false;
  if(caseButton)caseButton.disabled=false;
  if(caseSelect)caseSelect.disabled=false;
  refreshReview();
})();
