(()=>{
  if(window.self===window.top){
    document.documentElement.classList.add('mango-standalone');
    const nav=document.getElementById('nav');
    if(nav){
      const back=document.createElement('a');
      back.href='../index.html#villas';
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
