'use client'

import { useEffect, useRef } from 'react'

// A slowly drifting sky of soft white clouds, drawn with a small WebGL shader
// (value-noise fbm, written for this site). Decorative only:
// - fixed behind the page, no pointer events
// - paused when the tab is hidden or the page is off screen
// - one still frame for visitors who prefer reduced motion
// - the CSS gradient underneath is what shows if WebGL is unavailable

const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res;
uniform float t;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = vec2(uv.x * res.x / res.y, uv.y) * 2.4;

  // two layers drifting left to right at different speeds
  float far  = fbm(p * 1.6 + vec2(t * 0.010, 4.0));
  float near = fbm(p * 0.9 + vec2(t * 0.018, 0.0));

  // more cloud near the top, thinning out toward the bottom (like the reference sky)
  float bias = mix(0.54, 0.41, smoothstep(0.0, 1.0, uv.y));
  float density = near * 0.62 + far * 0.38;
  float cloud = smoothstep(bias, bias + 0.13, density);
  float thick = smoothstep(bias + 0.05, bias + 0.30, density);

  vec3 top    = vec3(0.30, 0.62, 0.93);
  vec3 bottom = vec3(0.80, 0.92, 0.99);
  vec3 sky = mix(bottom, top, pow(uv.y, 0.9));

  // soft blue-grey underside on the thickest parts, white on top
  vec3 shade = vec3(0.80, 0.88, 0.96);
  vec3 white = vec3(1.0);
  vec3 cloudCol = mix(white, shade, thick * 0.55 * (1.0 - uv.y * 0.4));

  vec3 col = mix(sky, cloudCol, cloud * 0.96);
  gl_FragColor = vec4(col, 1.0);
}
`

export default function CloudSky({ speed = 1 }: { speed?: number }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    if (!gl) return

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }
    let prog: WebGLProgram
    try {
      prog = gl.createProgram()!
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link')
    } catch {
      return // gradient fallback stays visible
    }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, 'res')
    const uT = gl.getUniformLocation(prog, 't')

    const t0 = performance.now()
    let raf = 0
    let visible = true

    const draw = (time: number) => {
      gl.uniform1f(uT, time)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
    const resize = () => {
      // clouds are soft, so a reduced resolution looks the same and is cheap on phones
      const scale = Math.min(window.devicePixelRatio || 1, 1) * 0.6
      const w = Math.max(1, Math.floor(host.clientWidth * scale))
      const h = Math.max(1, Math.floor(host.clientHeight * scale))
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
      if (reduced) draw(30)
    }
    const frame = (now: number) => {
      draw(((now - t0) / 1000) * speed + 30)
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0
    }
    const start = () => { if (!raf && !reduced) raf = requestAnimationFrame(frame) }

    host.appendChild(canvas)
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    let io: IntersectionObserver | null = null
    const onVis = () => { if (!document.hidden) start() }
    if (!reduced) {
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        if (visible) start()
        else if (raf) { cancelAnimationFrame(raf); raf = 0 }
      })
      io.observe(host)
      document.addEventListener('visibilitychange', onVis)
      start()
    }

    return () => {
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.remove()
    }
  }, [speed])

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
        background: 'linear-gradient(180deg, #4d9fe8 0%, #a9d6f5 55%, #d4ecfb 100%)',
      }}
    />
  )
}
