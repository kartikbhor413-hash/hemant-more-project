    // Fail-safe: mobile must never be trapped behind the splash screen.
    window.setTimeout(function () { var p = document.getElementById('preloader'); if (p) { p.classList.add('done'); p.style.pointerEvents = 'none'; p.style.visibility = 'hidden'; } if (document.body) document.body.classList.remove('loading'); }, 4500);
