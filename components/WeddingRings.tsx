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
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const layout = () => {
        w = window.innerWidth
        h = window.innerHeight
        visible = w >= MIN_W
        host.style.display = visible ? 'block' : 'none'
        if (!visible) return
        renderer.setSize(w, h, false)
        camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -1000, 1000)
        const gap = (w - CARD_W) / 2
        const R = Math.min(gap * 0.27, 118)
        const cx = CARD_W / 2 + gap / 2
        left.holder.position.set(-cx, h * 0.08, 0)
        right.holder.position.set(cx, -h * 0.06, 0)
        left.holder.scale.setScalar(R)
        right.holder.scale.setScalar(R * 0.8)
        renderer.render(scene, camera)
      }
      layout()
      window.addEventListener('resize', layout)

      const draw = () => {
        if (visible) renderer.render(scene, camera)
      }

      const tweens: gsap.core.Animation[] = []
      if (reduce) {
        left.pair.rotation.y = 0.6
        right.pair.rotation.y = -0.6
        draw()
      } else {
        // entrance: rings settle in from small
        ;[left, right].forEach((p, i) => {
          const s = p.holder.scale.x
          p.holder.scale.setScalar(0.001)
          tweens.push(gsap.to(p.holder.scale, { x: s, y: s, z: s, duration: 1.6, delay: 0.3 + i * 0.25, ease: 'power3.out' }))
        })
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
