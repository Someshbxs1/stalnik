/* ============================================================
   STALNIK — script.js
   Responsibilities:
     1. Hamburger nav open/close + overlay
     2. Staggered menu link entrance (CSS drives timing, JS triggers class)
     3. Scroll-triggered reveal for [data-delay] elements
     4. Active nav link highlighting based on current page
   No frameworks. No libraries. Performance-first.
   ============================================================ */

(function () {
  'use strict';

  // ── DOM REFERENCES ───────────────────────────────────────
  const hamburger   = document.querySelector('.hamburger');
  const drawer      = document.querySelector('.nav__drawer');
  const overlay     = document.querySelector('.nav__overlay');
  const navLinks    = document.querySelectorAll('.nav__link');

  // ── 1. HAMBURGER TOGGLE ──────────────────────────────────
  // Open and close share the same toggle so the X → lines
  // animation is symmetrical and feels intentional.
  function toggleMenu(open) {
    hamburger.classList.toggle('is-open', open);
    drawer.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
    // Prevent body scroll while menu is open
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('is-open');
      toggleMenu(!isOpen);
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => toggleMenu(false));
  }

  // Close on Escape key — accessibility best practice
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      toggleMenu(false);
    }
  });

  // ── 2. ACTIVE NAV LINK ───────────────────────────────────
  // Derive current page from pathname; highlight the matching link.
  // Decision: use data-page attribute on each link for explicit mapping
  // rather than fragile URL parsing.
  (function setActiveLink() {
    const path = window.location.pathname;
    const file = path.split('/').pop() || 'index.html';

    navLinks.forEach((link) => {
      const page = link.getAttribute('data-page');
      if (page && page === file) {
        link.classList.add('is-active');
      }
    });
  })();

  // ── 3. SCROLL-TRIGGERED REVEAL ───────────────────────────
  // Elements with [data-delay] are hidden by default (CSS).
  // IntersectionObserver watches them; once in viewport they
  // get .is-visible, triggering the CSS transition.
  // Decision: using IO instead of scroll event for perf —
  // it doesn't fire on every scroll frame.
  (function initScrollReveal() {
    const targets = document.querySelectorAll('[data-delay]');
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-delay') || '0';
          // Apply delay as inline transition-delay for staggering
          entry.target.style.transitionDelay = delay + 'ms';
          entry.target.classList.add('is-visible');
          // Unobserve after reveal — no need to keep watching
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,        // trigger early — feels responsive
      rootMargin: '0px 0px -40px 0px'  // slight bottom offset
    });

    targets.forEach((el) => observer.observe(el));
  })();

})();
