(() => {
  'use strict';

  function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) reveal(target);
      }
    }, { threshold: 0.12 });

    function reveal(element) {
      element.classList.remove('reveal-pending');
      element.removeEventListener('focusin', revealOnFocus);
      observer.unobserve(element);
    }

    function revealOnFocus(event) {
      reveal(event.currentTarget);
    }

    for (const element of document.querySelectorAll('.rv')) {
      element.classList.add('reveal-pending');
      element.addEventListener('focusin', revealOnFocus);
      observer.observe(element);
    }
  }

  function initParallax() {
    const desktopMotion = matchMedia('(width > 860px) and (prefers-reduced-motion: no-preference)');
    const items = Array.from(document.querySelectorAll('[data-depth]'), (element) => ({
      element,
      depth: Number(element.dataset.depth),
      reference: element.closest('.plx') ?? element.parentElement,
    }));
    const references = new Set(items.map(({ reference }) => reference));
    let frame = 0;

    function update() {
      frame = 0;
      const midpoint = window.innerHeight / 2;
      // Read every rect first: mixing reads with style writes would force a layout per item.
      const distances = new Map();
      for (const reference of references) {
        const { top, height } = reference.getBoundingClientRect();
        distances.set(reference, top + height / 2 - midpoint);
      }
      for (const { element, depth, reference } of items) {
        const offset = distances.get(reference) * depth;
        element.style.setProperty('--parallax-offset', `0 ${offset.toFixed(1)}px`);
      }
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function syncMotion() {
      if (desktopMotion.matches) {
        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate);
        update();
        return;
      }

      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      cancelAnimationFrame(frame);
      frame = 0;
      for (const { element } of items) element.style.removeProperty('--parallax-offset');
    }

    desktopMotion.addEventListener('change', syncMotion);
    syncMotion();
  }

  function initPortrait() {
    const trigger = document.querySelector('.portrait-trigger');
    if (!trigger) return;

    const dialog = document.querySelector('.lightbox');
    trigger.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));
    trigger.disabled = false;
  }

  function initComingSoonCursor() {
    const cards = document.querySelectorAll('.case.soon, .more');
    if (!cards.length) return;

    const cursor = document.createElement('div');
    cursor.className = 'cs-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.append('Coming', document.createElement('br'), 'Soon');
    document.body.append(cursor);
    document.body.classList.add('has-coming-soon-cursor');

    function moveCursor(event) {
      cursor.style.translate = `${event.clientX}px ${event.clientY}px`;
    }

    for (const card of cards) {
      card.addEventListener('mouseenter', (event) => {
        moveCursor(event);
        cursor.classList.add('on');
      });
      card.addEventListener('mousemove', moveCursor);
      card.addEventListener('mouseleave', () => cursor.classList.remove('on'));
    }
  }

  function initGalleries() {
    for (const gallery of document.querySelectorAll('.flowband')) {
      const flow = gallery.querySelector('.flow');
      const next = gallery.querySelector('.flow-next');

      const updateNextButton = () => {
        const atEnd = flow.scrollWidth - flow.clientWidth - flow.scrollLeft <= 1;
        // Hiding the button while it has focus would drop focus to <body>.
        if (atEnd && document.activeElement === next) {
          flow.focus({ preventScroll: true });
        }
        next.hidden = atEnd;
      };

      next.addEventListener('click', () => {
        const slideWidth = flow.firstElementChild.getBoundingClientRect().width;
        const gap = Number.parseFloat(getComputedStyle(flow).columnGap);
        flow.scrollBy({ left: slideWidth + gap });
      });
      flow.addEventListener('scroll', updateNextButton, { passive: true });
      new ResizeObserver(updateNextButton).observe(flow);
      updateNextButton();
    }
  }

  function initHomeHeader() {
    const header = document.querySelector('.site-head.home');
    if (!header) return;

    const updateHeight = () => {
      document.documentElement.style.setProperty('--nav-h', `${header.offsetHeight}px`);
    };
    new ResizeObserver(updateHeight).observe(header);
    updateHeight();
  }

  initScrollReveal();
  initParallax();
  initPortrait();
  initComingSoonCursor();
  initGalleries();
  initHomeHeader();
})();
