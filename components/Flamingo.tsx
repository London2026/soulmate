'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// A flamingo that wades slowly along the bottom of the page.
// Legs have a thigh and a lower leg: the lower leg folds up and forward as the leg
// swings, the neck sways and bobs with the stride, and now and then the head dips to feed.
// Decorative only: aria-hidden, no pointer events, paused when the tab is hidden.
// For visitors who prefer reduced motion it simply stands still.

// Joint positions in the drawing (viewBox 0 0 220 310, facing right)
const HIP: [number, number] = [104, 168]
const KNEE: [number, number] = [91, 233]
const NECK_BASE = '136 146'

function legTransforms(theta: number, flex: number) {
  // upper leg swings about the hip; lower leg follows the knee and adds its own fold
  const rad = (theta * Math.PI) / 180
  const dx = KNEE[0] - HIP[0], dy = KNEE[1] - HIP[1]
  const kx = HIP[0] + dx * Math.cos(rad) - dy * Math.sin(rad)
  const ky = HIP[1] + dx * Math.sin(rad) + dy * Math.cos(rad)
  return {
    upper: `rotate(${theta} ${HIP[0]} ${HIP[1]})`,
    lower: `translate(${(kx - KNEE[0]).toFixed(2)} ${(ky - KNEE[1]).toFixed(2)}) rotate(${(theta + flex).toFixed(2)} ${KNEE[0]} ${KNEE[1]})`,
  }
}

export default function Flamingo({ duration = 90, dipAfter = 5 }: { duration?: number; dipAfter?: number }) {
  const walkRef = useRef<HTMLDivElement>(null)
  const faceRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<SVGGElement>(null)
  const neckRef = useRef<SVGGElement>(null)
  const upARef = useRef<SVGGElement>(null)
  const lowARef = useRef<SVGGElement>(null)
  const upBRef = useRef<SVGGElement>(null)
  const lowBRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const walk = walkRef.current, face = faceRef.current, body = bodyRef.current, neck = neckRef.current
    const upA = upARef.current, lowA = lowARef.current, upB = upBRef.current, lowB = lowBRef.current
    if (!walk || !face || !body || !neck || !upA || !lowA || !upB || !lowB) return

    const setLeg = (up: SVGGElement, low: SVGGElement, theta: number, flex: number) => {
      const t = legTransforms(theta, flex)
      up.setAttribute('transform', t.upper)
      low.setAttribute('transform', t.lower)
    }

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const anims: gsap.core.Animation[] = []

      // gait: one full stride every 3.4 s, the two legs half a stride apart
      const omega = (Math.PI * 2) / 3.4
      const sway = { v: 0 }
      const feed = { v: 0 }
      let clock = 0
      const tick = (_time: number, deltaTime: number) => {
        clock += deltaTime / 1000
        const a = Math.sin(omega * clock), ca = Math.cos(omega * clock)
        const b = -a, cb = -ca
        // forward swing is a negative angle (facing right); the foot lifts while swinging forward
        setLeg(upA, lowA, -15 * a, 52 * Math.max(0, ca))
        setLeg(upB, lowB, -15 * b, 52 * Math.max(0, cb))
        // body rises a little on each step, head bobs forward and back with the stride
        gsap.set(body, { y: -2.5 * Math.abs(a) })
        gsap.set(neck, { rotation: sway.v + feed.v + 2.2 * a, svgOrigin: NECK_BASE })
      }
      gsap.ticker.add(tick)

      // neck: slow sway, plus a feeding dip every so often
      anims.push(gsap.to(sway, { v: 4, duration: 3.6, ease: 'sine.inOut', repeat: -1, yoyo: true }))
      // the feeding dip is its own value, added on top of the sway
      const dip = gsap.timeline({ repeat: -1, repeatDelay: 8, delay: dipAfter })
        .to(feed, { v: 66, duration: 1.7, ease: 'power2.inOut' })
        .to(feed, { v: 60, duration: 0.55, ease: 'sine.inOut', yoyo: true, repeat: 3 })
        .to(feed, { v: 0, duration: 1.8, ease: 'power2.inOut' })
      anims.push(dip)

      // wade across and back, turning around at each end
      gsap.set(walk, { x: -0.12 * window.innerWidth })
      const trip = gsap.timeline({ repeat: -1 })
        .set(face, { scaleX: 1 })
        .to(walk, { x: () => window.innerWidth * 1.02, duration, ease: 'none' })
        .set(face, { scaleX: -1 })
        .to(walk, { x: () => -window.innerWidth * 0.12, duration, ease: 'none' })
      anims.push(trip)

      const onVis = () => {
        if (document.hidden) { gsap.ticker.remove(tick); anims.forEach(a => a.pause()) }
        else { gsap.ticker.add(tick); anims.forEach(a => a.play()) }
      }
      document.addEventListener('visibilitychange', onVis)

      return () => {
        document.removeEventListener('visibilitychange', onVis)
        gsap.ticker.remove(tick)
        anims.forEach(a => a.kill())
      }
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      // standing still, legs together
      setLeg(upA, lowA, -4, 0)
      setLeg(upB, lowB, 4, 0)
      gsap.set(walk, { x: window.innerWidth * 0.04 })
    })

    return () => mm.revert()
  }, [duration, dipAfter])

  const legPaint = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

  return (
    <div
      ref={walkRef}
      aria-hidden="true"
      className="flamingo"
      style={{
        position: 'fixed', left: 0, bottom: 0, zIndex: 0, pointerEvents: 'none',
        aspectRatio: '220 / 310',
      }}
    >
      {/* phones: smaller, so the whole bird shows in the space under the form card */}
      <style>{`
        .flamingo { height: clamp(190px, 30vh, 320px); }
        @media (max-width: 600px) { .flamingo { height: clamp(104px, 15vh, 140px); } }
      `}</style>
      <div ref={faceRef} style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 5px 4px rgba(19,26,43,0.16))' }}>
        <svg viewBox="0 0 220 310" width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }}>
          <defs>
            <linearGradient id="fl-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f9c4cd" />
              <stop offset="0.55" stopColor="#f4a0b0" />
              <stop offset="1" stopColor="#ea7f95" />
            </linearGradient>
            <linearGradient id="fl-wing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f47a8f" />
              <stop offset="1" stopColor="#df4f6b" />
            </linearGradient>
            <linearGradient id="fl-neck" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f5aebb" />
              <stop offset="1" stopColor="#f9c4cd" />
            </linearGradient>
          </defs>

          {/* far leg (slightly darker) */}
          <g ref={upBRef}>
            <path d={`M${HIP[0] - 3} ${HIP[1]} L${KNEE[0] - 3} ${KNEE[1]}`} stroke="#d96783" strokeWidth="3.4" {...legPaint} />
          </g>
          <g ref={lowBRef}>
            <path d={`M${KNEE[0] - 3} ${KNEE[1]} L${KNEE[0] + 8} 296 M${KNEE[0] + 8} 296 L${KNEE[0] + 24} 301 M${KNEE[0] + 8} 296 L${KNEE[0] + 17} 303`} stroke="#d96783" strokeWidth="2.8" {...legPaint} />
            <circle cx={KNEE[0] - 3} cy={KNEE[1]} r="3.4" fill="#d96783" />
          </g>

          <g ref={bodyRef}>
            {/* folded wing tips and tail: long black flight feathers trailing back */}
            <path d="M44 132 C62 142 84 152 110 158 L106 166 C80 164 56 154 36 142 Z" fill="#17151c" />
            <path d="M50 128 C66 134 86 142 108 148" fill="none" stroke="#2a2733" strokeWidth="1.2" strokeLinecap="round" />
            {/* body */}
            <path d="M146 154 C150 132 130 112 100 110 C76 108 58 118 46 130 C42 135 44 141 51 142 C66 144 78 152 94 164 C112 176 140 174 146 154 Z" fill="url(#fl-body)" />
            {/* folded wing coverts, the deepest pink on the bird */}
            <path d="M62 128 C86 114 122 118 138 136 C122 154 90 158 62 146 C56 142 56 133 62 128 Z" fill="url(#fl-wing)" />
            <path d="M70 132 C92 126 114 128 128 136" fill="none" stroke="#c63d5a" strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
            <path d="M68 140 C92 136 114 138 128 144" fill="none" stroke="#c63d5a" strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
            <path d="M72 147 C92 145 108 146 120 150" fill="none" stroke="#c63d5a" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
            {/* neck, head and beak */}
            <g ref={neckRef}>
              <path d="M136 148 C162 142 168 114 150 94 C136 78 144 54 164 47" fill="none" stroke="url(#fl-neck)" strokeWidth="9" strokeLinecap="round" />
              <ellipse cx="168" cy="45" rx="9.5" ry="6.6" transform="rotate(-12 168 45)" fill="#f9c4cd" />
              {/* bill: pale pink base, black tip, bent sharply downward */}
              <path d="M174 41 C184 39 192 43 194 52 L183 55 C181 51 177 49 173 50 Z" fill="#f6bcc6" />
              <path d="M190 45 C194 49 195 56 194 63 C190 60 185 58 181 56 L183 54 L193 50 Z" fill="#17151c" />
              <circle cx="168.5" cy="42.5" r="2.3" fill="#f3d669" />
              <circle cx="169" cy="42.5" r="1.1" fill="#17151c" />
            </g>
          </g>

          {/* near leg */}
          <g ref={upARef}>
            <path d={`M${HIP[0]} ${HIP[1]} L${KNEE[0]} ${KNEE[1]}`} stroke="#ec6f89" strokeWidth="3.8" {...legPaint} />
          </g>
          <g ref={lowARef}>
            <path d={`M${KNEE[0]} ${KNEE[1]} L${KNEE[0] + 11} 296 M${KNEE[0] + 11} 296 L${KNEE[0] + 27} 301 M${KNEE[0] + 11} 296 L${KNEE[0] + 20} 303`} stroke="#ec6f89" strokeWidth="3" {...legPaint} />
            <circle cx={KNEE[0]} cy={KNEE[1]} r="3.8" fill="#e5607e" />
          </g>
        </svg>
      </div>
    </div>
  )
}
