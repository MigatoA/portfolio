(() => {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const backToTop = document.getElementById('back-to-top');
  const yearEl = document.getElementById('year');

  // Year
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Header scroll state
  const onScroll = () => {
    const scrolled = window.scrollY > 10;
    if (header) header.classList.toggle('scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile nav
  const closeMenu = () => {
    if (!toggle || !menu) return;
    toggle.classList.remove('active');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('nav-open');
  };

  const openMenu = () => {
    if (!toggle || !menu) return;
    toggle.classList.add('active');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Cerrar menú');
    document.body.classList.add('nav-open');
  };

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Close when clicking a nav link
    menu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 860) {
          closeMenu();
        }
      }, 100);
    });
  }

  // Back to top
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Smooth-scroll offset for fixed header (native CSS scroll-behavior handles most,
  // but this ensures correct position for in-page anchors on all browsers)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 10;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      // Update hash without jump
      history.pushState(null, '', targetId);
    });
  });
})();

// Carousels
document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
  const prev = carousel.querySelector('.carousel-btn--prev');
  const next = carousel.querySelector('.carousel-btn--next');
  const dotsWrap = carousel.querySelector('.carousel-dots');
  if (slides.length === 0) return;

  let index = 0;

  // Build dots
  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', 'Ir a imagen ' + (i + 1));
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      goTo(i);
    });
    if (dotsWrap) dotsWrap.appendChild(dot);
    return dot;
  });

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('is-active', idx === index));
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === index));
  }

  if (prev) prev.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goTo(index - 1); });
  if (next) next.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goTo(index + 1); });

  // Hide controls if single slide
  if (slides.length <= 1) {
    if (prev) prev.style.display = 'none';
    if (next) next.style.display = 'none';
    if (dotsWrap) dotsWrap.style.display = 'none';
  }
});

// Lightbox
(() => {
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-image');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbCounter = document.getElementById('lightbox-counter');
  const btnClose = document.getElementById('lightbox-close');
  const btnPrev = document.getElementById('lightbox-prev');
  const btnNext = document.getElementById('lightbox-next');
  const backdrop = document.getElementById('lightbox-backdrop');
  if (!lb || !lbImg) return;

  let items = [];
  let index = 0;
  let lastFocus = null;

  function render() {
    if (!items.length) return;
    const item = items[index];
    lbImg.src = item.src;
    lbImg.alt = item.alt || '';
    if (lbCaption) lbCaption.textContent = item.alt || '';
    if (lbCounter) lbCounter.textContent = (index + 1) + ' / ' + items.length;
    const many = items.length > 1;
    if (btnPrev) btnPrev.style.display = many ? '' : 'none';
    if (btnNext) btnNext.style.display = many ? '' : 'none';
  }

  function open(group, startIndex) {
    items = group;
    index = Math.max(0, Math.min(startIndex, items.length - 1));
    lastFocus = document.activeElement;
    render();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (btnClose) btnClose.focus();
  }

  function close() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lbImg.src = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function move(step) {
    if (!items.length) return;
    index = (index + step + items.length) % items.length;
    render();
  }

  if (btnClose) btnClose.addEventListener('click', close);
  if (backdrop) backdrop.addEventListener('click', close);
  if (btnPrev) btnPrev.addEventListener('click', () => move(-1));
  if (btnNext) btnNext.addEventListener('click', () => move(1));

  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  });

  // Bind carousel images
  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const group = slides.map((img) => ({ src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' }));
    slides.forEach((img, i) => {
      img.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        open(group, i);
      });
    });
  });

  // Also bind any standalone project-media images (non-carousel) if present
  document.querySelectorAll('.project-media:not([data-carousel]) > img').forEach((img) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      open([{ src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' }], 0);
    });
  });
})();
