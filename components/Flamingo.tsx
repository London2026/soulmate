'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// A flamingo that wades slowly along the bottom of the page: long legs stepping,
// neck swaying, and now and then the head dips down to feed.
// Decorative only: aria-hidden, no pointer events, paused when the tab is hidden.
// For visitors who prefer reduced motion it simply stands still.

export default function Flamingo({ duration = 90 }: { duration?: number }) {
  const walkRef = useRef<HTMLDivElement>(null)   // moves across the screen
  const faceRef = useRef<HTMLDivElement>(null)   // flips to face the walking direction
  const bodyRef = useRef<SVGGElement>(null)      // small step bob
  const neckRef = useRef<SVGGElement>(null)
  const legARef = useRef<SVGGElement>(null)
  const legBRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const walk = walkRef.current, face = faceRef.current, body = bodyRef.current
    const neck = neckRef.current, legA = legARef.current, legB = legBRef.current
    if (!walk || !face || !body || !neck || !legA || !legB) return

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const all: gsap.core.Animation[] = []
      const keep = <T extends gsap.core.Animation>(a: T) => { all.push(a); return a }

      // legs swing in opposite phase around the hips, the body rises a little on each step
      gsap.set([legA, legB], { svgOrigin: '97 152' })
      keep(gsap.fromTo(legA, { rotation: -20 }, { rotation: 20, duration: 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true }))
      keep(gsap.fromTo(legB, { rotation: 20 }, { rotation: -20, duration: 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true }))
      keep(gsap.to(body, { y: -3, duration: 0.75, ease: 'sine.inOut', repeat: -1, yoyo: true }))

      // neck: constant slow sway, plus a feeding dip every so often
      gsap.set(neck, { svgOrigin: '122 118' })
      keep(gsap.fromTo(neck, { rotation: -4 }, { rotation: 4, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true }))
      const dip = keep(
        gsap.timeline({ repeat: -1, repeatDelay: 7, delay: 5 })
          .to(neck, { rotation: 62, duration: 1.5, ease: 'power2.inOut', overwrite: 'auto' })
          .to(neck, { rotation: 58, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 3 })
          .to(neck, { rotation: -4, duration: 1.6, ease: 'power2.inOut' })
      )

      // wade across and back, turning around at each end
      const place = () => {
        const w = window.innerWidth
        gsap.set(walk, { x: -0.1 * w })
      }
      place()
      const trip = keep(
        gsap.timeline({ repeat: -1 })
          .set(face, { scaleX: 1 })
          .to(walk, { x: () => window.innerWidth * 1.02, duration, ease: 'none' })
          .set(face, { scaleX: -1 })
          .to(walk, { x: () => -window.innerWidth * 0.1, duration, ease: 'none' })
      )

      const onVis = () => all.forEach(a => (document.hidden ? a.pause() : a.play()))
      document.addEventListener('visibilitychange', onVis)
      void dip; void trip

      return () => {
        document.removeEventListener('visibilitychange', onVis)
        all.forEach(a => a.kill())
      }
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      // standing still, left of the card
      gsap.set(walk, { x: window.innerWidth * 0.04 })
    })

    return () => mm.revert()
  }, [duration])

  return (
    <div
      ref={walkRef}
      aria-hidden="true"
      style={{
        position: 'fixed', left: 0, bottom: 0, zIndex: 0, pointerEvents: 'none',
        height: 'clamp(150px, 24vh, 250px)', aspectRatio: '190 / 240',
      }}
    >
      <div ref={faceRef} style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 5px 4px rgba(19,26,43,0.16))' }}>
        <svg viewBox="0 0 190 240" width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }}>
          {/* legs (behind the body) */}
          <g ref={legBRef}>
            <path d="M97 152 V230 L106 235" fill="none" stroke="#e0607f" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g ref={legARef}>
            <path d="M97 152 V232 L108 237" fill="none" stroke="#ef7a97" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          <g ref={bodyRef}>
            {/* tail feathers */}
            <path d="M58 128 C38 128 22 138 14 154 C30 152 46 148 60 142 Z" fill="#f58aa3" />
            <path d="M32 140 C24 146 18 152 14 162 C26 158 38 152 48 144 Z" fill="#1d2233" />
            {/* body */}
            <ellipse cx="94" cy="128" rx="44" ry="27" transform="rotate(-8 94 128)" fill="#f58aa3" />
            {/* wing */}
            <path d="M68 124 C84 108 110 110 124 124 C110 138 84 142 64 136 Z" fill="#ef6f8f" />
            <path d="M74 130 C88 124 104 124 116 128" fill="none" stroke="#d9536f" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M72 135 C88 131 104 131 114 134" fill="none" stroke="#d9536f" strokeWidth="1.2" strokeLinecap="round" />
            {/* neck + head */}
            <g ref={neckRef}>
              <path d="M122 122 C148 114 152 86 134 68 C120 52 126 36 144 29" fill="none" stroke="#f7a1b4" strokeWidth="11" strokeLinecap="round" />
              <circle cx="148" cy="27" r="8.5" fill="#f7a1b4" />
              <path d="M153 23 C166 21 175 27 175 38 C167 36 160 34 154 33 Z" fill="#fbcfd6" />
              <path d="M167 29 C172 31 175 34 175 38 C171 37 169 35 167 33 Z" fill="#1d2233" />
              <circle cx="149.5" cy="25" r="2.4" fill="#fff" />
              <circle cx="150" cy="25" r="1.3" fill="#1d2233" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  )
}
