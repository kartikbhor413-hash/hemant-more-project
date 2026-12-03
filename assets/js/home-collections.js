    (function () {
      const names = ["The Mango Stay", "Serivaas | The Lakeview Estate", "Nature Villa", "Swapnkiran Villa"];
      const pages = ["villas/villa-01.html", "villas/villa-02.html", "villas/villa-03.html", "villas/villa-04.html"];
      const view = document.getElementById('premium-villas'), trigger = document.getElementById('premiumExplore'), close = document.getElementById('premiumClose');
      const overlay = document.getElementById('villaWebsiteOverlay'), frame = document.getElementById('villaWebsiteFrame');
      // Navigation is represented by real history entries so Android/iOS Back returns to the previous view.
      let currentScreen = 'home';
      function showScreen(screen, index = 0) {
        if (screen === 'villa' && !pages[index]) screen = 'luxury';
        const isPremium = screen === 'premium' || screen === 'luxury' || screen === 'ultra' || screen === 'villa';
        const isLuxury = screen === 'luxury' || (screen === 'villa' && index >= 4 && index < 8 && index !== 5);
        const isUltra = screen === 'ultra' || (screen === 'villa' && (index === 1 || index >= 8));
        document.body.classList.toggle('ultra-active', isUltra);
        const ultraView = document.getElementById('ultra-luxury-villas');
        ultraView.classList.toggle('is-open', isUltra);
        ultraView.setAttribute('aria-hidden', String(!isUltra));
        document.body.classList.toggle('luxury-active', isLuxury);
        const luxuryView = document.getElementById('luxury-villas');
        luxuryView.classList.toggle('is-open', isLuxury);
        luxuryView.setAttribute('aria-hidden', String(!isLuxury));
        view.classList.toggle('is-open', isPremium && !isLuxury && !isUltra);
        view.setAttribute('aria-hidden', String(!isPremium || isLuxury || isUltra));
        document.body.classList.toggle('premium-active', isPremium);
        if (screen === 'villa') {
          document.getElementById('villaTopName').textContent = names[index];
          overlay.style.display = 'block';
          document.body.style.overflow = 'hidden';
          if (currentScreen !== 'villa' || frame.dataset.villa !== String(index)) {
            frame.removeAttribute('srcdoc'); frame.src = pages[index] + (location.protocol === 'file:' && pages[index].endsWith('/') ? 'index.html' : '');
            frame.dataset.villa = String(index);
          }
        } else {
          overlay.style.display = 'none';
          document.body.style.overflow = '';
          if (currentScreen === 'villa') {
            frame.removeAttribute('srcdoc'); frame.src = 'about:blank'; delete frame.dataset.villa;
          }
        }
        currentScreen = screen;
        document.dispatchEvent(new CustomEvent('mango-screen',{detail:screen}));
      }
      function navigateTo(screen, index = 0) {
        if (screen === currentScreen && screen !== 'villa') return;
        history.pushState({ mangoScreen: screen, villaIndex: index }, '', screen === 'home' ? '#villas' : screen === 'premium' ? '#premium-villas' : screen === 'luxury' ? '#luxury-villas' : screen === 'ultra' ? '#ultra-luxury-villas' : '#villa-' + (index + 1));
        showScreen(screen, index);
      }
      function premiumOpen() { navigateTo('premium') }
      function premiumClose() { if (currentScreen === 'premium' && history.state?.mangoScreen === 'premium') history.back(); else navigateTo('home') }
      function openVilla(i) { navigateTo('villa', i) }
      function backVilla() { const i = Number(frame.dataset.villa || 0); const parent = (i === 1 || i >= 8) ? 'ultra' : (i >= 4 && i !== 5) ? 'luxury' : 'premium'; if (history.state?.mangoScreen === 'villa' && history.length > 1) { history.back(); } else { history.replaceState({ mangoScreen: parent }, '', parent === 'ultra' ? '#ultra-luxury-villas' : parent === 'luxury' ? '#luxury-villas' : '#premium-villas'); showScreen(parent); } }
      trigger.addEventListener('click', e => { e.preventDefault(); premiumOpen() });
      close.addEventListener('click', premiumClose);
      document.getElementById('villaBack').addEventListener('click', backVilla);
      window.addEventListener('popstate', e => {
        const state = e.state;
        if (state?.mangoScreen === 'villa') showScreen('villa', Math.max(0, Math.min(pages.length-1, state.villaIndex || 0)));
        else if (state?.mangoScreen === 'ultra' || location.hash === '#ultra-luxury-villas') showScreen('ultra');
        else if (state?.mangoScreen === 'luxury' || location.hash === '#luxury-villas') showScreen('luxury');
        else if (state?.mangoScreen === 'premium' || location.hash === '#premium-villas') showScreen('premium');
        else showScreen('home');
      });
      view.querySelectorAll('.premium-villa').forEach((card) => { const i = Number(card.dataset.villa); card.querySelector('.premium-view-btn').addEventListener('click', () => openVilla(i)); card.querySelector('img').addEventListener('click', () => openVilla(i)); card.querySelector('img').style.cursor = 'pointer' });
      view.querySelectorAll('.premium-filter').forEach(btn => btn.addEventListener('click', () => { view.querySelectorAll('.premium-filter').forEach(x => x.classList.remove('active')); btn.classList.add('active'); let n = 0; view.querySelectorAll('.premium-villa').forEach(card => { let ok = btn.dataset.filter === 'all' || card.dataset.features.split(' ').includes(btn.dataset.filter); card.hidden = !ok; if (ok) n++ }); view.querySelector('.premium-empty').classList.toggle('show', n === 0) }));
      document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (overlay.style.display === 'block') backVilla(); else if (view.classList.contains('is-open')) premiumClose() } });

      {
        const luxury = document.getElementById('luxury-villas');
        const link = document.getElementById('luxuryExplore');
        const close = document.getElementById('luxuryClose');
        // Reserve the retired villa slot so existing preview links keep their villa numbers.
        const luxuryNames = ["Bandish Villa", "Beze Villa", "Manas Villa", null];
        const luxuryPages = ["villas/villa-05.html", "villas/villa-06.html", "villas/villa-07.html", null];
        names.push(...luxuryNames); pages.push(...luxuryPages);
        link.addEventListener('click', function (e) { e.preventDefault(); navigateTo('luxury') });
        close.addEventListener('click', function () { if (currentScreen === 'luxury' && history.state?.mangoScreen === 'luxury') history.back(); else navigateTo('home') });
        luxury.querySelectorAll('.premium-filter').forEach(btn => btn.addEventListener('click', () => { luxury.querySelectorAll('.premium-filter').forEach(x => x.classList.remove('active')); btn.classList.add('active'); let n = 0; luxury.querySelectorAll('.luxury-villa').forEach(card => { const ok = btn.dataset.filter === 'all' || card.dataset.features.split(' ').includes(btn.dataset.filter); card.hidden = !ok; if (ok) n++ }); luxury.querySelector('.premium-empty').classList.toggle('show', n === 0) }));
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && currentScreen === 'luxury') close.click() });
        const cards = luxury.querySelectorAll('.luxury-villa');
        luxury.querySelector('[data-luxury-count]').textContent = cards.length + ' luxury villas';
        luxury.querySelector('[data-filter="all"]').textContent = 'All Villas (' + cards.length + ')';
        cards.forEach(function (card, position) {
          card.querySelector('.counter').textContent = 'Villa ' + (position + 1) + ' of ' + cards.length;
          const i = Number(card.dataset.index); card.querySelector('.premium-view-btn').addEventListener('click', () => openVilla(i)); card.querySelector('img').addEventListener('click', () => openVilla(i))
        });
        const back = document.getElementById('villaBack');
        window.addEventListener('popstate', function (e) { if (e.state?.mangoScreen === 'villa' && e.state.villaIndex >= 4) showScreen('villa', e.state.villaIndex); else if (e.state?.mangoScreen === 'luxury') showScreen('luxury') });
        // Update back-button label for the active collection.
        const observer = new MutationObserver(function () { back.textContent = document.body.classList.contains('ultra-active') ? '← Back to Ultra Luxury Villas' : document.body.classList.contains('luxury-active') ? '← Back to Luxury Villas' : '← Back to Premium Villas' });
        observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
        if (location.hash === '#luxury-villas') showScreen('luxury');
      }


      {
        const ultra = document.getElementById('ultra-luxury-villas');
        const link = document.getElementById('ultraExplore');
        const close = document.getElementById('ultraClose');
        const ultraNames = ["APB1 Villa", "APB2 Villa", "APB3 Villa", "APB4 Villa", "APB5 Villa", "Bridge Villa", "Divian Villa"];
        const ultraPages = ["villas/villa-09.html", "villas/villa-10.html", "villas/villa-11.html", "villas/villa-12.html", "villas/villa-13.html", "villas/bridge/", "villas/divian/"];
        names.push(...ultraNames); pages.push(...ultraPages);
        if (link) link.addEventListener('click', e => { e.preventDefault(); navigateTo('ultra') });
        close.addEventListener('click', () => { if (currentScreen === 'ultra' && history.state?.mangoScreen === 'ultra') history.back(); else navigateTo('home') });
        ultra.querySelectorAll('.premium-filter').forEach(btn => btn.addEventListener('click', () => {
          ultra.querySelectorAll('.premium-filter').forEach(x => x.classList.remove('active')); btn.classList.add('active'); let n = 0;
          ultra.querySelectorAll('.ultra-villa').forEach(card => { const ok = btn.dataset.filter === 'all' || card.dataset.features.split(' ').includes(btn.dataset.filter); card.hidden = !ok; if (ok) n++ });
          ultra.querySelector('.premium-empty').classList.toggle('show', n === 0)
        }));
        ultra.querySelectorAll('.ultra-villa').forEach(card => { const i = Number(card.dataset.index); card.querySelector('.premium-view-btn').addEventListener('click', () => openVilla(i)); card.querySelector('img').addEventListener('click', () => openVilla(i)); card.querySelector('img').style.cursor = 'pointer' });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && currentScreen === 'ultra') close.click() });
        if (location.hash === '#ultra-luxury-villas') showScreen('ultra');
      }

      // Restore a deep link without creating an unwanted extra Back entry.
      const hashVilla = location.hash.match(/^#villa-(1[0-5]|[1-9])$/);
      if (hashVilla) {
        const i = Number(hashVilla[1]) - 1;
        if (pages[i]) { history.replaceState({ mangoScreen: 'villa', villaIndex: i }, '', location.href); showScreen('villa', i) }
        else { history.replaceState({ mangoScreen: 'luxury' }, '', '#luxury-villas'); showScreen('luxury') }
      }
      else if (location.hash === '#ultra-luxury-villas') { history.replaceState({ mangoScreen: 'ultra' }, '', location.href); showScreen('ultra') }
      else if (location.hash === '#luxury-villas') { history.replaceState({ mangoScreen: 'luxury' }, '', location.href); showScreen('luxury') }
      else if (location.hash === '#premium-villas') { history.replaceState({ mangoScreen: 'premium' }, '', location.href); showScreen('premium') }
      else { history.replaceState({ mangoScreen: 'home' }, '', location.href) }
      window.__mangoOpenVilla = openVilla;
      window.__mangoOpenCollection = (targetSel, filterName) => {
        const col = document.querySelector(targetSel);
        if (!col) return;
        if (targetSel === '#premium-villas') navigateTo('premium');
        else if (targetSel === '#luxury-villas') navigateTo('luxury');
        else if (targetSel === '#ultra-luxury-villas') navigateTo('ultra');
        if (filterName) {
          const btn = col.querySelector(`.premium-filter[data-filter="${filterName}"]`);
          if (btn) btn.click();
        }
      };
    })();
