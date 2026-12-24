'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Slow drifting sound-wave lines for the sky-blue backgrounds.
// Decorative only: aria-hidden, no pointer events, paused when the tab is hidden,
// and left still for visitors who prefer reduced motion.

function wavePath(amp: number, cycles: number, phase: number, base: number) {
  // 2400 wide = two identical 1200 tiles, so shifting by half loops seamlessly
  let d = ''
  for (let x = 0; x <= 2400; x += 20) {
    const y = base + amp * Math.sin(((x % 1200) / 1200) * Math.PI * 2 * cycles + phase)
    d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1) + ' '
  }
  return d
}

const WAVES: [number, number, number, number, string, number][] = [
  [26, 2, 0, 150, 'rgba(255,255,255,0.95)', 1.75],
  [18, 3, 1.4, 175, 'rgba(46,120,175,0.28)', 1.5],
  [12, 5, 2.6, 200, 'rgba(255,255,255,0.7)', 1.5],
]

export default function SkyWaves({ fixed = false }: { fixed?: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tween = gsap.to(svg, { xPercent: -50, duration: 70, ease: 'none', repeat: -1 })
      const onVis = () => (document.hidden ? tween.pause() : tween.play())
      document.addEventListener('visibilitychange', onVis)
      return () => document.removeEventListener('visibilitychange', onVis)
    })
    return () => mm.revert()
  }, [])

  return (
    <div
      aria-hidden="true"
      style={{ position: fixed ? 'fixed' : 'absolute', left: 0, right: 0, bottom: 0, height: 260, overflow: 'hidden', pointerEvents: 'none', zIndex: fixed ? -1 : 0 }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 2400 240"
        preserveAspectRatio="none"
        style={{ position: 'absolute', left: 0, bottom: 0, width: '200%', height: '100%' }}
      >
        {WAVES.map(([amp, cycles, phase, base, stroke, width], i) => (
          <path
            key={i}
            d={wavePath(amp, cycles, phase, base)}
            fill="none"
            stroke={stroke}
            strokeWidth={width}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  )
}
