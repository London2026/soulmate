'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(MotionPathPlugin)

// One yellow butterfly that drifts across the page on a winding path, wings beating.
// Decorative only: aria-hidden, no pointer events, paused when the tab is hidden,
// and not shown at all for visitors who prefer reduced motion.

// Waypoints as fractions of the viewport (x, y). The route enters and leaves past the
// edges so the butterfly seems to come and go, then loops.
const ROUTE: [number, number][] = [
  [-0.08, 0.72], [0.12, 0.58], [0.26, 0.82], [0.44, 0.64], [0.60, 0.88],
  [0.80, 0.70], [1.08, 0.46], [0.86, 0.22], [0.64, 0.10], [0.44, 0.26],
  [0.22, 0.14], [0.06, 0.34], [-0.08, 0.72],
]

export default function Butterfly({ duration = 60 }: { duration?: number }) {
  const flyRef = useRef<HTMLDivElement>(null)
  const bobRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<SVGGElement>(null)
  const bottomRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const fly = flyRef.current, bob = bobRef.current, top = topRef.current, bottom = bottomRef.current
    if (!fly || !bob || !top || !bottom) return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(fly, { autoAlpha: 1 })

      // wings: close in toward the body and open again (scaleY about the body line)
      const flap = gsap.to([top, bottom], {
        scaleY: 0.2,
        svgOrigin: '50 40',
        duration: 0.17,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })
      // the beat speeds up and relaxes, like real flight
      const pace = gsap.to(flap, { timeScale: 0.55, duration: 2.2, ease: 'sine.inOut', repeat: -1, yoyo: true })

      // gentle up-and-down bob on top of the path
      const bobTween = gsap.to(bob, { y: 14, duration: 0.9, ease: 'sine.inOut', repeat: -1, yoyo: true })

      let flight: gsap.core.Tween | null = null
      const build = () => {
        const progress = flight ? flight.progress() : 0
        flight?.kill()
        const w = window.innerWidth, h = window.innerHeight
        const points = ROUTE.map(([x, y]) => ({ x: x * w, y: y * h }))
        flight = gsap.to(fly, {
          motionPath: { path: points, curviness: 1.6, autoRotate: true, alignOrigin: [0.5, 0.5] },
          duration,
          ease: 'none',
          repeat: -1,
        })
        flight.progress(progress)
      }
      build()

      let timer: ReturnType<typeof setTimeout>
      const onResize = () => { clearTimeout(timer); timer = setTimeout(build, 250) }
      const onVis = () => {
        const all = [flap, pace, bobTween, flight]
        all.forEach(t => t && (document.hidden ? t.pause() : t.play()))
      }
      window.addEventListener('resize', onResize)
      document.addEventListener('visibilitychange', onVis)

      return () => {
        clearTimeout(timer)
        window.removeEventListener('resize', onResize)
        document.removeEventListener('visibilitychange', onVis)
        flap.kill(); pace.kill(); bobTween.kill(); flight?.kill()
      }
    })
    return () => mm.revert()
  }, [duration])

  return (
    <div
      ref={flyRef}
      aria-hidden="true"
      style={{
        position: 'fixed', top: 0, left: 0, zIndex: 5, pointerEvents: 'none',
        width: 'clamp(38px, 5vw, 64px)', visibility: 'hidden',
      }}
    >
      <div ref={bobRef} style={{ filter: 'drop-shadow(0 6px 5px rgba(19,26,43,0.22))' }}>
        <svg viewBox="0 0 100 80" width="100%" style={{ display: 'block', overflow: 'visible' }}>
          <defs>
            <linearGradient id="bf-wing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffd84a" />
              <stop offset="1" stopColor="#f2a516" />
            </linearGradient>
          </defs>
          {/* upper pair */}
          <g ref={topRef}>
            <path d="M54 38 C48 22 56 6 74 4 C84 4 80 20 70 30 C64 35 58 38 54 38 Z" fill="url(#bf-wing)" stroke="#6b4a00" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M50 39 C40 34 30 24 22 28 C14 32 20 40 34 42 Z" fill="url(#bf-wing)" stroke="#6b4a00" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M56 36 C58 24 64 14 72 9" fill="none" stroke="#b87700" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M46 38 C40 33 32 30 26 31" fill="none" stroke="#b87700" strokeWidth="0.8" strokeLinecap="round" />
          </g>
          {/* lower pair, mirrored */}
          <g ref={bottomRef}>
            <g transform="translate(0 80) scale(1 -1)">
              <path d="M54 38 C48 22 56 6 74 4 C84 4 80 20 70 30 C64 35 58 38 54 38 Z" fill="url(#bf-wing)" stroke="#6b4a00" strokeWidth="1.1" strokeLinejoin="round" />
              <path d="M50 39 C40 34 30 24 22 28 C14 32 20 40 34 42 Z" fill="url(#bf-wing)" stroke="#6b4a00" strokeWidth="1.1" strokeLinejoin="round" />
              <path d="M56 36 C58 24 64 14 72 9" fill="none" stroke="#b87700" strokeWidth="0.8" strokeLinecap="round" />
              <path d="M46 38 C40 33 32 30 26 31" fill="none" stroke="#b87700" strokeWidth="0.8" strokeLinecap="round" />
            </g>
          </g>
          {/* body, head, antennae */}
          <ellipse cx="50" cy="40" rx="22" ry="2.7" fill="#131a2b" />
          <circle cx="73.5" cy="40" r="3.2" fill="#131a2b" />
          <path d="M75 38 C80 34 84 33 88 33" fill="none" stroke="#131a2b" strokeWidth="1" strokeLinecap="round" />
          <path d="M75 42 C80 46 84 47 88 47" fill="none" stroke="#131a2b" strokeWidth="1" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  )
}
