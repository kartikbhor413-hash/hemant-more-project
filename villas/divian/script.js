// villa-02.js
const nav=document.getElementById('nav'),menu=document.getElementById('menu'),links=document.getElementById('navlinks');
const onScroll=()=>nav.classList.toggle('scrolled',window.scrollY>35);
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
menu.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'×':'☰';});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='☰';}));
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
document.getElementById('year').textContent=new Date().getFullYear();

const today=new Date();today.setHours(0,0,0,0);
let viewMonth=new Date(today.getFullYear(),today.getMonth(),1);
let arrival=null,departure=null;
const monthLabel=document.getElementById('monthLabel'),daysWrap=document.getElementById('calendarDays');
const checkinDisplay=document.getElementById('checkinDisplay'),checkoutDisplay=document.getElementById('checkoutDisplay');
const feedback=document.getElementById('calendarFeedback');
const monthFmt=new Intl.DateTimeFormat('en-IN',{month:'long',year:'numeric'});
const shortFmt=new Intl.DateTimeFormat('en-IN',{month:'short',day:'numeric'});
const fullFmt=new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const sameDay=(a,b)=>a&&b&&a.toDateString()===b.toDateString();
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function renderCalendar(){
 monthLabel.textContent=monthFmt.format(viewMonth);
 document.getElementById('prevMonth').disabled=viewMonth.getFullYear()===today.getFullYear()&&viewMonth.getMonth()===today.getMonth();
 daysWrap.innerHTML='';
 const first=new Date(viewMonth.getFullYear(),viewMonth.getMonth(),1);
 const offset=first.getDay(),count=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+1,0).getDate();
 for(let i=0;i<offset;i++){const blank=document.createElement('span');blank.className='calendar-day empty';daysWrap.appendChild(blank);}
 for(let n=1;n<=count;n++){
  const d=new Date(viewMonth.getFullYear(),viewMonth.getMonth(),n);
  const b=document.createElement('button');b.type='button';b.className='calendar-day';b.textContent=n;
  b.setAttribute('aria-label',fullFmt.format(d));
  if(d<today)b.disabled=true;
  if(sameDay(d,today))b.classList.add('today');
  if(sameDay(d,arrival))b.classList.add('selected','range-start');
  if(sameDay(d,departure))b.classList.add('selected','range-end');
  if(arrival&&departure&&d>arrival&&d<departure)b.classList.add('in-range');
  if(sameDay(d,arrival)&&sameDay(d,departure))b.classList.add('range-start','range-end');
  b.addEventListener('click',()=>chooseDate(d));daysWrap.appendChild(b);
 }
 checkinDisplay.textContent=arrival?shortFmt.format(arrival):'Choose date';
 checkoutDisplay.textContent=departure?shortFmt.format(departure):'Choose date';
 document.getElementById('nextMonth').disabled=false;
}
function chooseDate(d){
 feedback.textContent='';
 if(!arrival||departure||d<=arrival){arrival=d;departure=null;}
 else{departure=d;}
 renderCalendar();
 if(arrival&&!departure)feedback.textContent='Now select your check-out date.';
 else if(arrival&&departure)feedback.textContent='Your stay: '+Math.round((departure-arrival)/86400000)+' night(s).';
}
document.getElementById('prevMonth').addEventListener('click',()=>{if(!document.getElementById('prevMonth').disabled){viewMonth=new Date(viewMonth.getFullYear(),viewMonth.getMonth()-1,1);renderCalendar();}});
document.getElementById('nextMonth').addEventListener('click',()=>{viewMonth=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+1,1);renderCalendar();});
document.getElementById('sendBooking').addEventListener('click',()=>{
 if(!arrival||!departure){feedback.textContent='Please select both your check-in and check-out dates.';return;}
 if(departure<=arrival){feedback.textContent='Check-out must be after check-in.';return;}
 const guests=document.getElementById('calendarGuests').value;
 if (!Number.isInteger(Number(guests)) || Number(guests) < 1) { feedback.textContent='Enter the number of guests.'; return; }
 const time=document.getElementById('calendarTime').value;
 const nights=Math.round((departure-arrival)/86400000);
 const msg=[
  'Hello Divian! I would like to enquire about a booking.',
  '',
  'Check-in: '+fullFmt.format(arrival),
  'Check-out: '+fullFmt.format(departure),
  'Nights: '+nights,
  'Preferred check-in time: '+time,
  'Guests: '+guests,
  '',
  'Please confirm availability and final pricing. Thank you.'
 ].join('\n');
 const url='https://wa.me/919699486524?text='+encodeURIComponent('Villa: Divian\n'+msg);
 window.open(url,"_blank","noopener,noreferrer");
 feedback.textContent='Opening WhatsApp with your stay details. Please press Send there.';
 const retry=document.createElement('a'); retry.href=url; retry.target='_blank'; retry.rel='noopener noreferrer'; retry.textContent='Open WhatsApp enquiry'; feedback.append(' ',retry);
});


renderCalendar();

// Accessible gallery lightbox: tap/click to enlarge, navigate, or close.
(()=>{
 const items=[...document.querySelectorAll('.gallery-item')];
 const box=document.getElementById('photoLightbox');
 const image=document.getElementById('lightboxImage');
 const caption=document.getElementById('lightboxCaption');
 const count=document.getElementById('lightboxCount');
 const close=document.getElementById('lightboxClose');
 const prev=document.getElementById('lightboxPrev');
 const next=document.getElementById('lightboxNext');
 if(!items.length||!box)return;
 let index=0,lastFocus=null;
 const show=i=>{
  index=(i+items.length)%items.length;
  const source=items[index].querySelector('img');
  image.src=source.currentSrc||source.src;
  image.alt=source.alt||'Villa photograph';
  caption.textContent=items[index].querySelector('span')?.textContent||source.alt||'';
  count.textContent=(index+1)+' / '+items.length;
 };
 const open=i=>{
  lastFocus=document.activeElement;
  show(i);box.classList.add('open');box.setAttribute('aria-hidden','false');
  document.body.classList.add('lightbox-open');close.focus();
 };
 const shut=()=>{
  box.classList.remove('open');box.setAttribute('aria-hidden','true');
  document.body.classList.remove('lightbox-open');image.removeAttribute('src');
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
 };
 items.forEach((item,i)=>{
  item.setAttribute('tabindex','0');item.setAttribute('role','button');
  item.setAttribute('aria-label','Enlarge photo: '+(item.querySelector('img')?.alt||'villa photo'));
  item.addEventListener('click',()=>open(i));
  item.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i);}});
 });
 close.addEventListener('click',shut);
 prev.addEventListener('click',()=>show(index-1));
 next.addEventListener('click',()=>show(index+1));
 box.addEventListener('click',e=>{if(e.target===box)shut();});
 document.addEventListener('keydown',e=>{
  if(!box.classList.contains('open'))return;
  if(e.key==='Escape')shut();
  if(e.key==='ArrowLeft')show(index-1);
  if(e.key==='ArrowRight')show(index+1);
 });
 let touchX=0;
 box.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].screenX;},{passive:true});
 box.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].screenX-touchX;
  if(Math.abs(dx)>55){show(index+(dx<0?1:-1));}
  },{passive:true});
})();

;
// villa-02-whatsapp.js
(function(){const villa="Divian";function fix(url){try{let u=new URL(url,location.href);if(!/(^|\.)wa\.me$|(^|\.)api\.whatsapp\.com$/.test(u.hostname))return url;let t=u.searchParams.get('text')||'';if(!t.includes('Villa: '+villa))u.searchParams.set('text','Villa: '+villa+'\n'+t);return u.toString()}catch(e){return url}}document.addEventListener('click',function(e){let a=e.target.closest('a[href]');if(a)a.href=fix(a.href)},true);const old=window.open;window.open=function(url,...args){return old.call(window,fix(url),...args)}})();

;
// villa-standalone.js
(()=>{
  if(window.self===window.top){
    document.documentElement.classList.add('mango-standalone');
    const nav=document.getElementById('nav');
    if(nav){
      const back=document.createElement('a');
      back.href='../../index.html#all-villas';
      back.className='mango-standalone-back';
      back.textContent='← All Villas';
      nav.insertBefore(back, nav.children[1]||null);
    }
  }
  const bar=document.getElementById('villaScrollBar');
  const onScr=()=>{
    const max=document.documentElement.scrollHeight-window.innerHeight;
    if(bar&&max>0)bar.style.width=Math.min(100,(window.scrollY/max)*100)+'%';
  };
  window.addEventListener('scroll',onScr,{passive:true});
  onScr();
})();
