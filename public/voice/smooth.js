/* Banduraa: smooth scroll (Lenis) + member-card slider on phones (Smooothy).
   Presentation only: no links, forms or handlers are changed. Both libraries are
   self-hosted in /vendor. Lenis follows prefers-reduced-motion by itself. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Lenis ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ autoRaf: true, lerp: 0.1, anchors: { offset: -4 } });
    if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
    // the register popup and the mobile menu scroll on their own
    document.querySelectorAll('.modal-overlay, .mobile-menu').forEach(function (el) {
      el.setAttribute('data-lenis-prevent', '');
    });
  }

  /* ---------- Smooothy: member cards as a swipeable row on phones ---------- */
  var grid = document.querySelector('.profiles-grid');
  var Slider = window.Smooothy && (window.Smooothy.default || window.Smooothy);
  if (!grid || !Slider) return;

  var mq = window.matchMedia('(max-width: 700px)');
  var slider = null;
  var dots = null;
  var tick = null;

  function build() {
    if (slider || !mq.matches) return;
    grid.classList.add('is-slider');
    // the scroll-reveal class would pin transform:none; the slider needs the transform
    Array.prototype.forEach.call(grid.children, function (c) { c.classList.remove('reveal'); c.classList.add('visible'); });

    slider = new Slider(grid, {
      infinite: false,
      snap: true,
      lerpFactor: 0.18,
      snapStrength: 0.12,
      onSlideChange: function (i) { mark(i); }
    });
    slider.init();

    dots = document.createElement('div');
    dots.className = 'slider-dots';
    dots.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < grid.children.length; i++) dots.appendChild(document.createElement('i'));
    grid.parentNode.insertBefore(dots, grid.nextSibling);
    mark(0);

    tick = function () { if (slider) slider.update(); };
    if (window.gsap) window.gsap.ticker.add(tick);
    else (function loop() { tick(); if (slider) requestAnimationFrame(loop); })();
  }

  function mark(i) {
    if (!dots) return;
    Array.prototype.forEach.call(dots.children, function (d, n) { d.classList.toggle('on', n === i); });
  }

  function teardown() {
    if (!slider) return;
    if (window.gsap && tick) window.gsap.ticker.remove(tick);
    slider.destroy();
    slider = null;
    tick = null;
    grid.classList.remove('is-slider');
    Array.prototype.forEach.call(grid.children, function (c) { c.style.transform = ''; c.classList.add('reveal'); });
    if (dots && dots.parentNode) dots.parentNode.removeChild(dots);
    dots = null;
  }

  function sync() { mq.matches ? build() : teardown(); }
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(sync);
  sync();
})();
