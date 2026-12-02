/* Shared progressive enhancement: never changes tool data or generates output. */
(function(){
'use strict';
const form=document.querySelector('[data-tool-form]'),jump=document.getElementById('tool-result-jump'),exportButton=document.querySelector('[data-tool-export]');
if(!form||!jump||!exportButton)return;
function sync(){jump.hidden=exportButton.disabled;}
const obs=new MutationObserver(sync);obs.observe(exportButton,{attributes:true,attributeFilter:['disabled']});sync();
for(const link of document.querySelectorAll('[data-tool-jump]')){
 link.addEventListener('click',e=>{
  const id=link.getAttribute('href')?.slice(1);const target=id&&document.getElementById(id);
  if(!target)return;e.preventDefault();target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});
 });
}
})();
