'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Two linked gold rings that turn slowly in the empty space beside the signup card.
// Decorative only: aria-hidden, no pointer events. Three.js is loaded on demand,
// the loop pauses off-screen / when the tab is hidden, and visitors who prefer
// reduced motion (or have no WebGL) get a still frame or nothing.

const CARD_W = 420 // matches .auth-card max-width
const MIN_W = 860 // below this there is no side space, so the rings are not drawn

export default function WeddingRings() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      const THREE = await import('three')
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')
      if (disposed) return

      let renderer: import('three').WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      } catch {
        return // no WebGL: leave the sky as it is
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
      host.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

      const gold = new THREE.MeshStandardMaterial({ color: '#e2a93a', metalness: 1, roughness: 0.22 })
      const paleGold = new THREE.MeshStandardMaterial({ color: '#f1d089', metalness: 1, roughness: 0.28 })
      const geo = new THREE.TorusGeometry(1, 0.13, 40, 120)

      // two circles in perpendicular planes, centres 2d apart (d < 1) are linked
      const D = 0.55
      const makePair = (phase: number) => {
        const pair = new THREE.Group()
        const a = new THREE.Mesh(geo, gold)
        a.position.x = -D
        const b = new THREE.Mesh(geo, paleGold)
        b.rotation.x = Math.PI / 2
        b.position.x = D
        pair.add(a, b)
        pair.rotation.x = 0.5
        pair.rotation.z = phase
        const holder = new THREE.Group()
        holder.add(pair)
        scene.add(holder)
        return { holder, pair }
      }
      const left = makePair(-0.25)
      const right = makePair(0.3)

      let w = 0
      let h = 0
      let camera = new THREE.OrthographicCamera(0, 1, 1, 0, -1000, 1000)
      let visible = false
      const appear = { l: 1, r: 1 } // entrance scale factor
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      // Where the rings go depends on the screen:
      //  - wide screens: one pair in each side gap beside the card
      //  - phones: one pair in the free space under the card (hidden if there is no room)
      const place = () => {
        const card = document.querySelector('.auth-card') as HTMLElement | null
        const r = card?.getBoundingClientRect()
        const cw = r?.width ?? CARD_W
        let R = 0
        let showRight = false
        if (w >= MIN_W) {
          const gap = (w - cw) / 2
          R = Math.min(gap * 0.27, 118)
          const cx = cw / 2 + gap / 2
          left.holder.position.set(-cx, h * 0.08, 0)
          right.holder.position.set(cx, -h * 0.06, 0)
          showRight = true
        } else {
          const below = h - (r ? r.bottom : h * 0.7) - 46 // leave room for the footer line
          if (below >= 84) {
            R = Math.min(below * 0.3, w * 0.15, 62)
            const yTop = (r ? r.bottom : h * 0.7) + 46 + below / 2
            left.holder.position.set(0, h / 2 - yTop, 0)
          }
        }
        visible = R > 0
        host.style.display = visible ? 'block' : 'none'
        left.holder.visible = visible
        right.holder.visible = visible && showRight
        left.holder.scale.setScalar(Math.max(R * appear.l, 0.001))
        right.holder.scale.setScalar(Math.max(R * 0.8 * appear.r, 0.001))
      }

      const layout = () => {
        w = window.innerWidth
        h = window.innerHeight
        renderer.setSize(w, h, false)
        camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -1000, 1000)
        place()
        renderer.render(scene, camera)
      }
      layout()
      window.addEventListener('resize', layout)
      window.addEventListener('scroll', layout, { passive: true })

      let frame = 0
      const draw = () => {
        if (++frame % 20 === 0) place() // follows the card when its height changes (e.g. the code step)
        if (visible) renderer.render(scene, camera)
      }

      const tweens: gsap.core.Animation[] = []
      if (reduce) {
        left.pair.rotation.y = 0.6
        right.pair.rotation.y = -0.6
        draw()
      } else {
        // entrance: rings settle in from small
        appear.l = 0
        appear.r = 0
        tweens.push(gsap.to(appear, { l: 1, duration: 1.6, delay: 0.3, ease: 'power3.out' }))
        tweens.push(gsap.to(appear, { r: 1, duration: 1.6, delay: 0.55, ease: 'power3.out' }))
        // slow turn + gentle bob
        tweens.push(gsap.to(left.pair.rotation, { y: Math.PI * 2, duration: 26, ease: 'none', repeat: -1 }))
        tweens.push(gsap.to(right.pair.rotation, { y: -Math.PI * 2, duration: 32, ease: 'none', repeat: -1 }))
        tweens.push(gsap.to(left.pair.position, { y: 0.12, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }))
        tweens.push(gsap.to(right.pair.position, { y: -0.12, duration: 4.1, ease: 'sine.inOut', yoyo: true, repeat: -1 }))

        // soft parallax toward the pointer
        const tiltL = gsap.quickTo(left.holder.rotation, 'x', { duration: 1.2, ease: 'power2.out' })
        const tiltR = gsap.quickTo(right.holder.rotation, 'x', { duration: 1.2, ease: 'power2.out' })
        const onMove = (e: PointerEvent) => {
          const t = (e.clientY / (window.innerHeight || 1) - 0.5) * 0.5
          tiltL(t)
          tiltR(-t)
        }
        window.addEventListener('pointermove', onMove)

        gsap.ticker.add(draw)
        const onVis = () => (document.hidden ? gsap.ticker.remove(draw) : gsap.ticker.add(draw))
        document.addEventListener('visibilitychange', onVis)
        cleanup = () => {
          window.removeEventListener('pointermove', onMove)
          document.removeEventListener('visibilitychange', onVis)
          gsap.ticker.remove(draw)
        }
      }

      const prev = cleanup
      cleanup = () => {
        prev()
        window.removeEventListener('resize', layout)
        window.removeEventListener('scroll', layout)
        tweens.forEach((t) => t.kill())
        geo.dispose()
        gold.dispose()
        paleGold.dispose()
        pmrem.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    })()

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return <div ref={hostRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }} />
}
