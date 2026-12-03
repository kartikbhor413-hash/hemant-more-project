(() => {
  // Also allow the extracted download to open directly from a desktop folder.
  if (location.protocol === 'file:') {
    for (const a of document.querySelectorAll('a[href^="villas/bridge/"],a[href^="villas/divian/"]')) {
      const u = new URL(a.href);
      if (u.pathname.endsWith('/')) { u.pathname += 'index.html'; a.href = u.href; }
    }
  }
  const dialog = document.querySelector('#ms-featured');
  if (!dialog || window.top !== window.self || !dialog.showModal) return;
  const key = 'mango-featured-shown-v1';
  const close = dialog.querySelector('.ms-close');
  const track = dialog.querySelector('.ms-track');
  const dots = [...dialog.querySelectorAll('.ms-dots button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, previous, cancelled = false, observer;
  try { if (sessionStorage.getItem(key)) return; } catch {}
  const onHome = () => !document.body.matches('.premium-active,.luxury-active,.ultra-active') && !/^#(?:villa-\d+|(?:premium|luxury|ultra-luxury)-villas)$/.test(location.hash);
  function cancel() { cancelled = true; clearTimeout(timer); observer?.disconnect(); }
  function dismiss(immediate = false) {
    if (!dialog.open) return;
    if (immediate || reduced.matches) { dialog.close(); return; }
    if (!dialog.classList.contains('ms-exit')) { dialog.classList.add('ms-exit'); setTimeout(() => { if (dialog.open) dialog.close(); }, 220); }
  }
  function restore() {
    document.documentElement.classList.remove('ms-lock'); dialog.classList.remove('ms-exit');
    previous?.focus({preventScroll:true});
  }
  close.addEventListener('click', () => dismiss());
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
  dialog.addEventListener('close', restore);
  dialog.addEventListener('click', e => {
    if(e.target.closest('.ms-card')) dismiss(true);
    else if(e.target === dialog) { const b=dialog.getBoundingClientRect(); if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dismiss(); }
  });
  dots.forEach((dot,i) => dot.addEventListener('click', () => track.scrollTo({left: i * (track.children[1].offsetLeft-track.children[0].offsetLeft),behavior:reduced.matches?'instant':'smooth'})));
  track.addEventListener('scroll', () => dots.forEach((dot,i) => dot.setAttribute('aria-pressed',String(i===Number(track.scrollLeft>track.clientWidth/2)))),{passive:true});
  window.addEventListener('pagehide', () => {cancel();dismiss(true);restore();});
  document.addEventListener('mango-screen', e => { if(e.detail!=='home'){cancel();dismiss(true);} });
  function start() {
    if(cancelled || !onHome()) return;
    dialog.querySelectorAll('img[data-src]').forEach(img => { img.src=img.dataset.src; });
    timer=setTimeout(() => {
      if(cancelled || !onHome()) return;
      previous=document.activeElement;
      dialog.showModal(); document.documentElement.classList.add('ms-lock');
      try {sessionStorage.setItem(key,'1');} catch {}
    },5000);
  }
  if (!document.querySelector('#preloader')) start();
  else {
    observer=new MutationObserver(() => { if (!document.querySelector('#preloader')) { observer.disconnect();start(); } });
    observer.observe(document.body,{childList:true});
  }
})();
