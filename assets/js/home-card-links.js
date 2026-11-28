    /* Forward card taps and keyboard activation to the original Explore link.
       This retains the website's existing screen transition/history behavior. */
    (() => {
      for (const card of document.querySelectorAll('.tier-card[data-collection-target]')) {
        const activate = () => {
          const link = card.querySelector('.tier-link');
          if (link) link.click();
        };
        card.addEventListener('click', event => {
          if (event.target.closest('a,button,input,select,textarea')) return;
          activate();
        });
        card.addEventListener('keydown', event => {
          if (event.target !== card) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            activate();
          }
        });
      }
    })();
