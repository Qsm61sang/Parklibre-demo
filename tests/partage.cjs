const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url='https://parklibre-5rj.pages.dev/decouvrir';
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(5000);
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.route('https://tile.openstreetmap.org/**',r=>r.abort());
   await p.addInitScript(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>window.shared=data}));
   const base=process.env.BASE;
   await p.goto(base+(base.startsWith('http:')?'decouvrir.html':'decouvrir')+'?test=1#prive');
   for(const width of [320,390,840,1280]){
    await p.setViewportSize({width,height:700});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   await p.setViewportSize({width:320,height:568});
   await p.tap('[data-share]');
   assert.deepEqual(await p.evaluate(()=>window.shared),{url,title:'ParkLibre'});
   await p.evaluate(()=>{
    Object.defineProperty(navigator,'share',{value:undefined});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}});
   });
   await p.tap('[data-share]');
   assert.equal(await p.evaluate(()=>window.copied),url);
   await p.evaluate(()=>navigator.clipboard.writeText=()=>Promise.reject(Error()));
   await p.tap('[data-share]');
   assert.equal(await p.inputValue('output input'),url);
   await p.tap('.cta');
   await p.waitForSelector("#live-toggle");
   await p.tap('[data-view=settings]');
   await p.tap('[data-share]');
   assert.equal(await p.evaluate(()=>window.shared.url),url);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})();
