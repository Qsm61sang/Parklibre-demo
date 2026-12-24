'use strict';
const el=id=>document.getElementById(id);
const message=text=>{el('message').textContent=text};
el('generate').onclick=async()=>{
 el('generate').disabled=true;
 try{
  const code=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));
  el('key').value=code;
  el('fingerprint').value='PL-TEST-'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
  el('start').hidden=true;
  el('private').hidden=false;
 }catch{message('Ouvre cette page dans Safari en HTTPS.');el('generate').disabled=false}
};
async function copy(field,success){
 try{
  await navigator.clipboard.writeText(field.value);
  message(success);
 }catch{
  field.hidden=false;
  field.focus();
  field.select();
  message('Appui long sur le texte, puis Copier.');
 }
}
el('copy').onclick=()=>copy(el('key'),'Code privé copié. Enregistre-le dans Mots de passe.');
el('saved').onclick=()=>{
 el('key').value='';
 el('private').hidden=true;
 el('public').hidden=false;
 message('Copie l’empreinte avant de revenir à la conversation.');
};
el('share').onclick=()=>copy(el('fingerprint'),'Empreinte copiée. Vérifie que le texte commence par PL-TEST-.');
window.addEventListener('pagehide',()=>{el('key').value='';if(!el('private').hidden){el('private').hidden=true;el('start').hidden=false;el('generate').disabled=false;message('')}});
