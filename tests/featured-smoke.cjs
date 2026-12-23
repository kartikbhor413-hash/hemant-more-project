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
 await p.goto(base);await p.locator('#preloader').waitFor({state:'detached'});
 await p.waitForTimeout(6000);
 assert.equal(await p.locator('#ms-featured').count(),0);
 assert.equal(await p.locator('script[src*="featured.js"],link[href*="featured.css"]').count(),0);
 assert.equal(await p.locator('dialog:modal').count(),0);
 console.log('PASS no automatic featured popup.');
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
