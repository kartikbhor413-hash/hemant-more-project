    /* Scroll progress hairline, back-to-top, directory filters, and experience chips */
    (() => {
      const bar = document.getElementById('scrollProgress');
      const topBtn = document.getElementById('mangoTopBtn');
      const updateScrollUI = () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        if (bar && max > 0) bar.style.width = Math.min(100, (window.scrollY / max) * 100) + '%';
        if (topBtn) topBtn.classList.toggle('show', window.scrollY > 420);
      };
      window.addEventListener('scroll', updateScrollUI, { passive: true });
      updateScrollUI();
      if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

      document.querySelectorAll('.dir-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.dir-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          const tier = tab.dataset.tier;
          document.querySelectorAll('.dir-card').forEach(card => {
            card.hidden = tier !== 'all' && card.dataset.tier !== tier;
          });
        });
      });

      document.querySelectorAll('[data-open-villa]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.openVilla);
          if (typeof window.__mangoOpenVilla === 'function') window.__mangoOpenVilla(idx);
        });
      });

      document.querySelectorAll('[data-jump-collection]').forEach(chip => {
        chip.addEventListener('click', () => {
          const target = chip.dataset.jumpCollection;
          const filter = chip.dataset.jumpFilter;
          if (typeof window.__mangoOpenCollection === 'function') window.__mangoOpenCollection(target, filter);
        });
      });
    })();
