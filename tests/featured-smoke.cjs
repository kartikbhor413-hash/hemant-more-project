/* Run with Playwright installed. Set CHROME_PATH to use an existing Chromium browser. */
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const headers=Object.fromEntries(fs.readFileSync(path.join(root,'_headers'),'utf8').trim().split(/\r?\n/).slice(1).map(l=>{let i=l.indexOf(':');return [l.slice(0,i).trim(),l.slice(i+1).trim()]}));
const server=http.createServer((req,res)=>{let p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)&&p!==root){res.writeHead(403).end();return}try{if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.writeHead(200,{...headers,'Content-Type':(mime[path.extname(p)]||'application/octet-stream')+(/^text/.test(mime[path.extname(p)]||'')?'; charset=utf-8':'')});fs.createReadStream(p).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let base='http://127.0.0.1:'+server.address().port;
let browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});let errors=[];
try {
 const ctx=await browser.newContext({viewport:{width:390,height:844}});
 await ctx.route(/^https:\/\//,route=>route.abort());
 await ctx.addInitScript(()=>{window.open=u=>{window.testDraft=u;return null};});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/Content Security Policy|Refused to/i.test(m.text())&&m.type()==='error')errors.push(m.text())});
 p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.goto(base);await p.locator('#preloader').waitFor({state:'detached'});let started=Date.now();
 await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,340);}); const y=await p.evaluate(()=>scrollY);
 const d=p.locator('#ms-featured');await d.waitFor({state:'visible',timeout:9000});assert(Date.now()-started>=4500);
 await p.waitForTimeout(520);
 if(process.env.CAPTURE){
   fs.mkdirSync('qa',{recursive:true});
   await p.screenshot({path:'qa/featured-mobile.png'});
   const cdp=await ctx.newCDPSession(p);
   await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});
   const box=await d.locator('.ms-track').boundingBox(),cy=box.y+50;
   for(const [type,x] of [['touchStart',.88],['touchMove',.73],['touchMove',.54],['touchMove',.34],['touchMove',.13],['touchEnd',0]]){
     await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width*x,y:cy}]});await p.waitForTimeout(35);
   }
   await p.waitForFunction(()=>document.querySelectorAll('.ms-dots button')[1].getAttribute('aria-pressed')==='true');
   await p.setViewportSize({width:1440,height:900});await p.waitForTimeout(250);
   await p.screenshot({path:'qa/featured-desktop.png'});
   assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS touch swipe and screenshots');return;
 }
 for(const w of [320,375,390,430,768,1024,1440,1920]) {
   await p.setViewportSize({width:w,height:w<651?740:900});
   const state=await d.evaluate(e=>{let r=e.getBoundingClientRect(),c=e.querySelector('.ms-close').getBoundingClientRect();return [r.left>=0&&r.right<=innerWidth+1,r.height<=innerHeight*.91,c.width>=44&&c.height>=44,[...e.querySelectorAll('.ms-image img')].every(i=>i.naturalWidth>0)]});assert(state.every(Boolean),'popup '+w+' '+state);
 }
 await p.setViewportSize({width:390,height:844});
 await d.getByRole('button',{name:'Show Divian Villa'}).click();await p.waitForTimeout(600);await p.waitForFunction(()=>document.querySelectorAll('.ms-dots button')[1].getAttribute('aria-pressed')==='true');
 await d.getByRole('link',{name:'Explore Divian Villa'}).click();assert(p.url().includes('/divian/'));await p.goBack();assert(!(await d.isVisible()));
 // Exercise explicit dismissal paths in fresh sessions.
 for(const action of ['Escape','outside','close','bridge','cancel']){
  await p.evaluate(()=>sessionStorage.clear());await p.goto(base);await p.locator('#preloader').waitFor({state:'detached'});
  if(action==='cancel'){await p.evaluate(()=>window.__mangoOpenCollection('#ultra-luxury-villas'));await p.waitForTimeout(5200);assert(!await d.isVisible());continue}
  await p.evaluate(v=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,v)},y);await d.waitFor({state:'visible',timeout:9000});
  if(action==='bridge'){await d.getByRole('link',{name:'Explore Bridge Villa'}).click();assert(p.url().includes('/bridge/'));continue}
  if(action==='Escape')await p.keyboard.press('Escape');else if(action==='outside')await p.mouse.click(2,2);else await d.locator('.ms-close').click();
  await d.waitFor({state:'hidden'});assert(Math.abs(await p.evaluate(()=>scrollY)-y)<3,'scroll restored');
  await p.reload();await p.waitForTimeout(5300);assert(!await d.isVisible());
 }
 console.log('PASS popup timer, 8 widths, controls, carousel selection, both routes, scroll, session and cancellation.');
 let pages=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>https:\/\/mangostay\.in(.*?)<\/loc>/g)].map(m=>m[1]);
 for(const route of pages.filter(x=>x!=='/')){
  await p.goto(base+route); await p.evaluate(()=>document.querySelector('#sendBooking').click());assert(!await p.evaluate(()=>window.testDraft),'empty submit');
  await p.evaluate(()=>{document.querySelector('#nextMonth').click();document.querySelectorAll('#calendarDays button')[2].click();document.querySelectorAll('#calendarDays button')[4].click();let g=document.querySelector('#calendarGuests');g.value='3';document.querySelector('#sendBooking').click()});
  const raw=await p.evaluate(()=>window.testDraft);assert(raw,route+' no draft');const u=new URL(raw);assert(u.host==='wa.me'&&u.pathname==='/919699486524');let msg=u.searchParams.get('text');assert(/Nights: 2/.test(msg)&&/Guests: 3/.test(msg)&&/Check-in:/.test(msg)&&/Check-out:/.test(msg)&&/Villa:/.test(msg),route+' wrong enquiry');assert(await p.locator('#location a').count()===1);
  for(const w of [320,390,768,1440]){await p.setViewportSize({width:w,height:800});let overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(overflow>1)errors.push(route+' overflow '+w+': '+overflow);}
  console.log('PASS booking '+route);
 }
 await p.goto(base+'/#villa-15');await p.waitForFunction(()=>document.querySelector('#villaWebsiteFrame').src.endsWith('/villas/divian/'));
 assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS browser checks with deployment headers applied.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
