(()=>{
 const url='https://parklibre-5rj.pages.dev/decouvrir';
 for(const button of document.querySelectorAll('[data-share]')){
  const status=button.nextElementSibling;
  button.hidden=false;
  button.onclick=async()=>{
   status.replaceChildren();
   if(navigator.share){
    try{
     await navigator.share({title:'ParkLibre',url});
     return;
    } catch(error){
     if(error.name==='AbortError')return;
    }
   }
   try{
    await navigator.clipboard.writeText(url);
    status.textContent='Lien de présentation copié.';
   } catch{
    const field=document.createElement('input');
    field.readOnly=true;
    field.value=url;
    field.setAttribute('aria-label','Lien public à copier');
    field.style.width='100%';
    status.append('Copie ce lien pour le partager.',field);
    field.focus();
    field.select();
   }
  };
 }
})();
