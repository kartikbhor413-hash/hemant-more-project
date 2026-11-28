    // Mobile-safe splash: never wait for all embedded villa images to load.
    (() => {
      const splash = document.getElementById('preloader');
      if (!splash) return;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        splash.classList.add('done');
        document.body.classList.remove('loading');
        splash.setAttribute('aria-hidden', 'true');
        setTimeout(() => splash.remove(), 420);
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finish();
        return;
      }
      setTimeout(finish, matchMedia('(max-width: 700px)').matches ? 450 : 700);
      window.addEventListener('pageshow', e => { if (e.persisted) finish(); });
      window.addEventListener('load', finish, { once: true });
    })();

    const nav = document.getElementById('navbar');
    const menuBtn = document.getElementById('menuBtn');
    const navLinks = document.getElementById('navLinks');
    let navScrolled;
    function updateNavOnScroll() {
      const scrolled = window.scrollY > 40;
      if (scrolled !== navScrolled) {
        navScrolled = scrolled;
        nav.classList.toggle('scrolled', scrolled);
      }
      const probeY = 44;
      let onLight = false;
      document.querySelectorAll('[data-light-section]').forEach(sec => {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) onLight = true;
      });
      nav.classList.toggle('on-light', onLight);
    }
    window.addEventListener('scroll', updateNavOnScroll, { passive: true });
    updateNavOnScroll();
    menuBtn.addEventListener('click', () => { const open = navLinks.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? '×' : '☰'; });
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { navLinks.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = '☰'; }));
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
