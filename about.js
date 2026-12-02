/* Rejuv4All — About page: subtle scroll reveals.
   Elements marked data-ab fade up / wipe in once as they enter the viewport (IntersectionObserver).
   The hidden starting state only exists when the page added .ab-js; reduced-motion visitors and browsers
   without IntersectionObserver see everything immediately. */
(function () {
  'use strict';

  var items = Array.prototype.slice.call(document.querySelectorAll('[data-ab]'));
  if (!items.length) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    document.documentElement.classList.remove('ab-js');
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

  items.forEach(function (el) { io.observe(el); });
})();

/* Navbar dropdowns and mobile menu toggle: same behaviour as the homepage.
   Drawer open/close state, scroll state and the cart badge come from home.js. */
(function () {
  'use strict';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (!document.getElementById('site-header') || !document.getElementById('mobile-nav')) return;

  /* Header mega menus: hover with a mouse, click or keyboard everywhere */
  var header = document.getElementById('site-header'), triggers = $$('[data-mega]'), closeTimer;
  var canHover = window.matchMedia('(hover: hover)').matches;
  function openMega(btn) {
    clearTimeout(closeTimer);
    triggers.forEach(function (t) {
      var on = t === btn;
      t.setAttribute('aria-expanded', String(on));
      document.getElementById(t.getAttribute('data-mega')).classList.toggle('is-open', on);
    });
  }
  triggers.forEach(function (t) {
    var hoveredAt = 0;
    t.addEventListener('mouseenter', function () { if (canHover) { hoveredAt = Date.now(); openMega(t); } });
    t.addEventListener('click', function () {
      var open = t.getAttribute('aria-expanded') === 'true';
      openMega(open && Date.now() - hoveredAt > 400 ? null : t);
    });
  });
  header.addEventListener('mouseleave', function () { closeTimer = setTimeout(function () { openMega(null); }, 180); });
  header.addEventListener('mouseenter', function () { clearTimeout(closeTimer); });
  header.addEventListener('focusout', function (e) { if (e.relatedTarget && !header.contains(e.relatedTarget)) openMega(null); });
  $$('.mega a').forEach(function (a) { a.addEventListener('click', function () { openMega(null); }); });
  $$('.site-logo, .mainnav > a, .site-tools').forEach(function (el) { el.addEventListener('mouseenter', function () { openMega(null); }); });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) openMega(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = triggers.filter(function (t) { return t.getAttribute('aria-expanded') === 'true'; })[0];
    if (open) { openMega(null); open.focus(); }
  });

  /* Mobile menu: the header toggle also closes it (home.js owns the open/close state) */
  var menuBtn = document.getElementById('mobile-menu-btn'), drawer = document.getElementById('mobile-nav'), closeBtn = document.getElementById('mobile-close-btn');
  function closeMenu() { if (drawer.classList.contains('is-open')) closeBtn.click(); }
  menuBtn.addEventListener('click', function (e) {
    if (!drawer.classList.contains('is-open')) return;
    e.stopImmediatePropagation();
    closeMenu();
  }, true);
  document.querySelector('.site-logo').addEventListener('click', closeMenu);
  new MutationObserver(function () {
    menuBtn.setAttribute('aria-label', drawer.classList.contains('is-open') ? 'Close navigation menu' : 'Open navigation menu');
  }).observe(drawer, { attributes: true, attributeFilter: ['class'] });
})();
