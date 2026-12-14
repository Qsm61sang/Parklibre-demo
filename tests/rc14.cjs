'use strict';
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launchPersistentContext('',{...engine===chromium?{executablePath:'/usr/bin/chromium'}:{},viewport:{width:320,height:568},isMobile:true,hasTouch:true});
  try{
   const p=await browser.newPage();
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>navigator.serviceWorker.controller);
   const report=await p.evaluate(async()=>{
    const url=document.querySelector('[rel=manifest]').href;
    const manifest=await (await fetch(url)).json();
    const reg=await navigator.serviceWorker.ready;
    const icons=[...manifest.icons,{src:document.querySelector('[rel=apple-touch-icon]').href,sizes:'180x180'}];
    for(const i of icons){
     const img=new Image();img.src=new URL(i.src,url).href;await img.decode();
     if(img.naturalWidth+'x'+img.naturalHeight!==i.sizes||!await caches.match(img.src))throw Error(i.src);
    }
    return {scoped:['scope','id','start_url'].every(k=>new URL(manifest[k],url).href===reg.scope),
     cached:!!await caches.match(url),display:manifest.display,gpsStored:!!localStorage.getItem(carKey),history:localStorage.getItem(storageKeys.history)};
   });
   assert.deepEqual(report,{scoped:true,cached:true,display:'standalone',gpsStored:false,history:null});
   if(engine===chromium){
    const cdp=await p.context().newCDPSession(p);
    const result=await cdp.send('Page.getInstallabilityErrors');
    console.log(result);
    assert.deepEqual(result.installabilityErrors,[]);
   }
   await p.tap('[data-view=settings]');
   await p.tap('#install-guide summary');
   assert(await p.locator('#install-guide p').first().isVisible());
   assert(await p.locator('#settings-panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   assert.deepEqual(errors,[]);
   console.log(engine.name(),report);
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
