/* Two moments of motion plus two quiet ambient loops (hero photo pan, sky waves):
   1. Hero: the headline resolves word by word while the voice waveform draws.
   2. How it works: the timeline line draws as you scroll.
   Everything is visible by default; start states are set here, not in CSS. */
(function () {
  if (!window.gsap) return;
  gsap.registerPlugin(window.ScrollTrigger);

  var title = document.getElementById('heroTitle');
  var line = document.querySelector('.timeline-steps');
  var progress = null;
  if (line) {
    progress = document.createElement('div');
    progress.className = 'ts-progress';
    progress.setAttribute('aria-hidden', 'true');
    line.appendChild(progress);
  }

  var mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    if (title) {
      var words = title.textContent.trim().split(/\s+/);
      title.setAttribute('aria-label', words.join(' '));
      title.innerHTML = words.map(function (w) {
        return '<span class="w" aria-hidden="true"><span>' + w + '</span></span>';
      }).join(' ');

      var paths = document.querySelectorAll('.hero-wave path');
      paths.forEach(function (p) {
        var len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });

      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero h1 .w > span', { yPercent: 110, duration: 0.9, stagger: 0.09 })
        .to('.hero-wave .wave-a', { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }, 0.25)
        .to('.hero-wave .wave-b', { strokeDashoffset: 0, duration: 2.1, ease: 'power2.inOut' }, 0.45);
    }

    if (progress) {
      gsap.set(progress, { scaleY: 0 });
      gsap.to(progress, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: line, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 }
      });
    }
  });



  /* Hero photo: a slow pan, woman to man and back, so both are seen.
     The picture is widened to its full "cover" size and slid sideways with a
     transform (smooth on phones). Rebuilt on resize; paused off screen. */
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var photo = document.querySelector('.hero-photo .hero-bg-img-el');
    if (!photo) return;
    var box = photo.parentElement;
    var tween = null, visible = true, built = false;

    function clear() {
      if (tween) { tween.kill(); tween = null; }
      gsap.set(photo, { clearProps: 'x,width,maxWidth,right,left,objectPosition' });
      built = false;
    }
    function build() {
      clear();
      var W = box.clientWidth, H = box.clientHeight;
      if (!W || !H) return;
      var ratio = (photo.naturalWidth || 1672) / (photo.naturalHeight || 941);
      var w = Math.max(W, H * ratio);
      var travel = w - W;
      if (travel < 8) return;
      var vertical = window.matchMedia('(max-width: 900px)').matches ? '20%' : '40%';
      gsap.set(photo, { width: w, maxWidth: 'none', left: 0, right: 'auto', objectPosition: '50% ' + vertical, x: 0 });
      tween = gsap.to(photo, {
        x: -travel,
        duration: 14,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        repeatDelay: 1.5,
        delay: 1.5,
        force3D: true
      });
      if (!visible) tween.pause();
      built = true;
    }

    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (tween) { visible ? tween.play() : tween.pause(); }
      });
      io.observe(box);
    }
    var timer = null;
    function onResize() { clearTimeout(timer); timer = setTimeout(build, 200); }
    window.addEventListener('resize', onResize);
    if (photo.complete) build(); else photo.addEventListener('load', build, { once: true });

    return function () {
      window.removeEventListener('resize', onResize);
      clearTimeout(timer);
      if (io) io.disconnect();
      clear();
    };
  });

  /* 3. Sky bands: faint sound-wave lines drift slowly. Built here so the page
        is complete without JS; paused while off screen, still for reduced motion. */
  var NS = 'http://www.w3.org/2000/svg';
  function wavePath(amp, cycles, phase, base) {
    // 2400-wide strip = two identical 1200 tiles, so shifting by half loops seamlessly
    var d = '';
    for (var x = 0; x <= 2400; x += 20) {
      var y = base + amp * Math.sin((x % 1200) / 1200 * Math.PI * 2 * cycles + phase);
      d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1) + ' ';
    }
    return d;
  }
  var bands = document.querySelectorAll('#demo, #meeting, #stories, #health, .register-section');
  var layers = [];
  bands.forEach(function (band) {
    var wrap = document.createElement('div');
    wrap.className = 'sky-waves';
    wrap.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 2400 240');
    svg.setAttribute('preserveAspectRatio', 'none');
    [[26, 2, 0, 150], [18, 3, 1.4, 175], [12, 5, 2.6, 200]].forEach(function (c) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', wavePath(c[0], c[1], c[2], c[3]));
      svg.appendChild(p);
    });
    wrap.appendChild(svg);
    band.insertBefore(wrap, band.firstChild);
    layers.push({ band: band, svg: svg });
  });

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    layers.forEach(function (l, i) {
      var tween = gsap.to(l.svg, { xPercent: -50, duration: 70 + i * 6, ease: 'none', repeat: -1, paused: true });
      ScrollTrigger.create({
        trigger: l.band, start: 'top bottom', end: 'bottom top',
        onToggle: function (self) { self.isActive ? tween.play() : tween.pause(); }
      });
    });
  });

  mm.add('(prefers-reduced-motion: reduce)', function () {
    if (progress) gsap.set(progress, { scaleY: 1 });
  });
})();
