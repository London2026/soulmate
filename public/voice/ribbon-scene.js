/*
 * Hero sound-ribbon scene.
 * Adapted from the free "Ribbon Field" shader in ThreeUI Community
 * (https://threeui.com, MIT License, Copyright (c) 2026 Meng To).
 * Changes: ink / marigold / terracotta palette, no bloom blobs, no film grain,
 * plain-JS WebGL (no React), pauses off screen, honours reduced motion.
 * The MIT licence text is kept in /voice/THREEUI-LICENSE.txt.
 */
(function () {
  var host = document.getElementById('heroScene');
  if (!host) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var VERT = 'attribute vec2 position; void main(){ gl_Position = vec4(position, 0.0, 1.0); }';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 resolution; uniform float time; uniform vec2 pointer;',
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float ribbon(vec2 uv, float offset, float width, float phase){',
    '  float y = 0.55 + 0.20 * sin((uv.x * 2.15) + phase) + 0.045 * sin((uv.x * 7.0) - phase * 0.7);',
    '  float d = abs(uv.y - y - offset);',
    '  return exp(-(d * d) / width);',
    '}',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / resolution.xy;',
    '  float t = time * 0.22;',
    '  float drift = (pointer.x - 0.5) * 0.06;',
    '  float rightFade = smoothstep(0.30, 0.85, uv.x);',
    '  float textDark = 1.0 - smoothstep(0.0, 0.85, distance(uv, vec2(0.30, 0.50)));',
    '  float r1 = ribbon(vec2(uv.x + drift, uv.y),  0.03, 0.0065, t + 0.9);',
    '  float r2 = ribbon(vec2(uv.x - drift * 0.7, uv.y), -0.23, 0.0085, t + 3.25);',
    '  float r3 = ribbon(vec2(uv.x + drift * 0.4, uv.y),  0.25, 0.014,  t + 1.85);',
    '  vec3 marigold = vec3(0.851, 0.604, 0.169);',
    '  vec3 clay     = vec3(0.780, 0.376, 0.250);',
    '  vec3 paper    = vec3(0.965, 0.945, 0.905);',
    '  vec3 col = marigold * r1 * 0.95 + clay * r2 * 0.80 + paper * r3 * 0.40;',
    '  float glow = r1 * 1.1 + r2 * 1.0 + r3 * 0.45;',
    '  vec2 grid = fract(gl_FragCoord.xy / 6.0) - 0.5;',
    '  float dotShape = smoothstep(0.30, 0.10, length(grid));',
    '  float noise = hash(floor(gl_FragCoord.xy / 6.0));',
    '  float dots = dotShape * (0.55 + 0.45 * noise);',
    '  float alpha = clamp(glow * 1.4 * dots * rightFade, 0.0, 1.0);',
    '  alpha *= 1.0 - textDark * 0.88;',
    '  vec3 base = vec3(0.0745, 0.102, 0.169);',
    '  gl_FragColor = vec4(mix(base, col, clamp(alpha * 1.25, 0.0, 0.9)), 1.0);',
    '}'
  ].join('\n');

  var canvas = document.createElement('canvas');
  var gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return; // CSS still image stays visible

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch { return; }
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'position');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uRes = gl.getUniformLocation(prog, 'resolution');
  var uTime = gl.getUniformLocation(prog, 'time');
  var uPtr = gl.getUniformLocation(prog, 'pointer');

  var px = 0.72, py = 0.42, tx = 0.72, ty = 0.42, raf = 0, visible = true, t0 = performance.now();

  function resize() {
    var r = host.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.75);
    canvas.width = Math.max(1, Math.floor(r.width * dpr));
    canvas.height = Math.max(1, Math.floor(r.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    if (reduced) draw(4.0);
  }
  function draw(time) {
    px += (tx - px) * 0.035; py += (ty - py) * 0.035;
    gl.uniform1f(uTime, time);
    gl.uniform2f(uPtr, px, py);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  function frame(now) {
    draw((now - t0) * 0.001);
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  function start() { if (!raf && !reduced) raf = requestAnimationFrame(frame); }

  host.appendChild(canvas);
  new ResizeObserver(resize).observe(host);
  resize();

  if (!reduced) {
    host.parentElement.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      tx = (e.clientX - r.left) / Math.max(r.width, 1);
      ty = 1 - (e.clientY - r.top) / Math.max(r.height, 1);
    }, { passive: true });
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) start(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }).observe(host);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    start();
  }
})();
