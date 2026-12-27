const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({timezoneId:'Europe/Paris',viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(process.env.BASE).origin?r.continue():r.abort());
  p.setDefaultTimeout(8000);
  for(const [date,hour] of [['20270328','03'],['20271031','02']]){
   const start=Date.UTC(2027,date==='20270328'?2:9,Number(date.slice(-2)),0,40);
   await p.clock.setFixedTime(new Date(start));
   await p.goto(process.env.BASE);
   await p.evaluate(async()=>{await firstArea;dismissShortcuts()});
   await p.tap('#car-open');
   await p.tap('#car-center');
   await p.fill('#car-note','Repère privé');
   await p.fill('#car-minutes','30');
   await p.tap('#car-save');
   await p.tap('#car-calendar-tools summary');
   for(const delay of [15,10,5,0]){
    await p.selectOption('#car-delay',String(delay));
    const clock=delay===15?(hour==='03'?'01:55':'02:55'):hour+':'+String(10-delay).padStart(2,'0');
    assert((await p.innerText('#car-alarm-preview')).includes(clock));
    const [download]=await Promise.all([p.waitForEvent('download'),p.tap('#car-calendar')]);
    assert.equal(download.suggestedFilename(),'stationnement.ics');
    const file=await require('node:fs/promises').readFile(await download.path(),'utf8');
    assert.deepEqual(file.split('\r\n'),[
     'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ParkLibre//Stationnement//FR',
     'BEGIN:VEVENT','UID:parking-'+start+'@parklibre-5rj.pages.dev',
     'DTSTAMP:'+date+'T004000Z','DTSTART:'+date+'T011000Z','DTEND:'+date+'T011100Z',
     'SUMMARY:Fin du stationnement','TRANSP:TRANSPARENT',
     'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Fin du stationnement',
     'TRIGGER:'+(delay?'-PT'+delay+'M':'PT0S'),'END:VALARM','END:VEVENT','END:VCALENDAR',''
    ]);
   }
   await p.selectOption('#car-delay','15');
   await p.clock.setFixedTime(new Date(start+15*60000));
   await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   assert(await p.locator('#car-delay option[value="15"]').evaluate(option=>option.disabled));
   assert.equal(await p.inputValue('#car-delay'),'10');
   await p.clock.setFixedTime(new Date(start+30*60000));
   await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   assert(await p.isHidden('#car-calendar-tools'));
   console.log(engine.name(),date,'OK');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}})();
