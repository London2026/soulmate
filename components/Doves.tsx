'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// A small flock of white doves gliding slowly across the sky behind the card.
// Decorative only: aria-hidden, no pointer events. Three.js is loaded on demand,
// the loop stops when the tab is hidden, visitors who prefer reduced motion get
// a still pair of doves, and browsers without WebGL simply see the sky.

export default function Doves() {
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
        return
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
      host.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environmentIntensity = 0.55
      const sun = new THREE.DirectionalLight('#fff1d6', 2.6)
      sun.position.set(-4, 6, 5)
      scene.add(sun)
      const fill = new THREE.DirectionalLight('#7fb4e0', 0.9)
      fill.position.set(4, -3, 3)
      scene.add(fill)
      scene.add(new THREE.HemisphereLight('#ffffff', '#cfe3f5', 1.1))

      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
      camera.position.set(0, 1.4, 12)
      camera.lookAt(0, 0, 0)

      const feather = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, metalness: 0, side: THREE.DoubleSide })
      const underWing = new THREE.MeshStandardMaterial({ color: '#dbe6f2', roughness: 0.8, metalness: 0, side: THREE.DoubleSide })
      const beakMat = new THREE.MeshStandardMaterial({ color: '#d9a07a', roughness: 0.6 })
      const eyeMat = new THREE.MeshBasicMaterial({ color: '#131a2b' })
      const disposables: { dispose(): void }[] = [feather, underWing, beakMat, eyeMat, pmrem]

      // one continuous wing outline (x = chord, y = span), cut into inner and outer halves so the
      // tip can lag behind the shoulder; turned so the span runs along -Z
      const leading = (u: number) => 0.2 - 0.5 * Math.pow(u, 1.6)
      const trailing = (u: number) => -0.4 - 0.3 * Math.pow(u, 1.3) + 0.03 * Math.sin(u * Math.PI * 7) * (u > 0.15 ? 1 : 0) + (u > 0.93 ? (u - 0.93) * 6 : 0)
      const segment = (u0: number, u1: number) => {
        const s = new THREE.Shape()
        const steps = 14
        const SPAN = 1.0
        s.moveTo(leading(u0), 0)
        for (let i = 1; i <= steps; i++) {
          const u = u0 + ((u1 - u0) * i) / steps
          s.lineTo(leading(u), (u - u0) * SPAN)
        }
        for (let i = steps; i >= 0; i--) {
          const u = u0 + ((u1 - u0) * i) / steps
          s.lineTo(trailing(u), (u - u0) * SPAN)
        }
        s.closePath()
        const g = new THREE.ShapeGeometry(s)
        g.rotateX(-Math.PI / 2)
        disposables.push(g)
        return g
      }
      const innerG = segment(0, 0.5)
      const outerG = segment(0.5, 1)

      const bodyG = new THREE.SphereGeometry(1, 28, 20)
      const headG = new THREE.SphereGeometry(0.12, 20, 16)
      const beakG = new THREE.ConeGeometry(0.035, 0.12, 10)
      const eyeG = new THREE.SphereGeometry(0.018, 8, 8)
      const tailG = new THREE.SphereGeometry(1, 16, 10)
      disposables.push(bodyG, headG, beakG, eyeG, tailG)

      const makeDove = () => {
        const root = new THREE.Group()
        const body = new THREE.Mesh(bodyG, feather)
        body.scale.set(0.5, 0.19, 0.19)
        const chest = new THREE.Mesh(bodyG, feather)
        chest.scale.set(0.24, 0.17, 0.17)
        chest.position.set(0.28, 0.02, 0)
        const neck = new THREE.Mesh(bodyG, feather)
        neck.scale.set(0.14, 0.1, 0.1)
        neck.position.set(0.5, 0.09, 0)
        const head = new THREE.Mesh(headG, feather)
        head.position.set(0.6, 0.14, 0)
        const beak = new THREE.Mesh(beakG, beakMat)
        beak.rotation.z = -Math.PI / 2
        beak.position.set(0.72, 0.125, 0)
        const eyeL = new THREE.Mesh(eyeG, eyeMat)
        eyeL.position.set(0.64, 0.16, 0.085)
        const eyeR = eyeL.clone()
        eyeR.position.z = -0.085
        const tail = new THREE.Mesh(tailG, underWing)
        tail.scale.set(0.34, 0.025, 0.13)
        tail.position.set(-0.62, 0.0, 0)
        tail.rotation.z = 0.12
        root.add(body, chest, neck, head, beak, eyeL, eyeR, tail)

        const wings: { inner: import('three').Group; outer: import('three').Group }[] = []
        ;[1, -1].forEach((side) => {
          const pivot = new THREE.Group()
          pivot.position.set(0.12, 0.13, 0)
          pivot.scale.set(1.15, 1, side)
          const inner = new THREE.Group()
          inner.add(new THREE.Mesh(innerG, feather))
          const outer = new THREE.Group()
          outer.position.set(0, 0, -0.5) // end of the inner segment (span runs along -Z)
          outer.add(new THREE.Mesh(outerG, feather))
          inner.add(outer)
          pivot.add(inner)
          root.add(pivot)
          wings.push({ inner, outer })
        })
        const holder = new THREE.Group()
        holder.add(root)
        scene.add(holder)
        return { holder, root, wings, phase: Math.random() * 6.28 }
      }

      type Dove = ReturnType<typeof makeDove> & { dir: number; baseY: number; z: number; size: number; speed: number; flap: number }
      const flock: Dove[] = [
        { ...makeDove(), dir: 1, baseY: 2.1, z: -1.5, size: 1.0, speed: 36, flap: 4.2 },
        { ...makeDove(), dir: -1, baseY: -2.2, z: 0.5, size: 1.3, speed: 44, flap: 3.6 },
        { ...makeDove(), dir: 1, baseY: -0.2, z: -4, size: 0.75, speed: 52, flap: 4.8 },
      ]

      let halfW = 6
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const phoneFactor = () => Math.max(0.6, Math.min(1, window.innerWidth / 1000))

      const pose = (d: Dove, t: number) => {
        // flap in bursts with a glide in between
        const burst = 0.5 + 0.5 * Math.sin(t * 0.35 + d.phase)
        const amp = burst > 0.35 ? 0.75 : 0.12
        const a = Math.sin(t * d.flap + d.phase) * amp + 0.1
        d.wings.forEach((w) => {
          w.inner.rotation.x = a
          w.outer.rotation.x = Math.sin(t * d.flap + d.phase - 0.9) * amp * 0.55
        })
        d.holder.position.y = d.baseY + Math.sin(t * 0.6 + d.phase) * 0.25 + (burst > 0.35 ? Math.sin(t * d.flap + d.phase) * 0.04 : -0.01)
        d.root.rotation.y = d.dir === 1 ? 0.35 : Math.PI + 0.35
        d.root.rotation.z = Math.sin(t * 0.5 + d.phase) * 0.06 + (burst > 0.35 ? 0.08 : -0.1) * d.dir
      }

      const resize = () => {
        const w = window.innerWidth
        const h = window.innerHeight
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        const visH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)
        halfW = (visH * camera.aspect) / 2 + 2
        const f = phoneFactor()
        flock.forEach((d) => d.holder.scale.setScalar(d.size * f))
      }
      resize()
      window.addEventListener('resize', resize)

      const tweens: gsap.core.Animation[] = []
      const t0 = { t: 0 }
      let draw = () => renderer.render(scene, camera)

      if (reduce) {
        flock.forEach((d, i) => {
          d.holder.position.set(i === 0 ? -halfW * 0.55 : i === 1 ? halfW * 0.5 : -halfW * 0.2, d.baseY, d.z)
          pose(d, 1 + i)
        })
        draw()
      } else {
        const fly = (d: Dove, first: boolean) => {
          // each pass: choose a fresh height, then cross the whole screen at constant speed
          if (!first) {
            d.dir *= -1
            d.baseY = (Math.random() - 0.5) * 5.4
          }
          const from = -d.dir * halfW
          const to = d.dir * halfW
          d.holder.position.z = d.z
          const dur = d.speed
          tweens.push(
            gsap.fromTo(
              d.holder.position,
              { x: first ? from + d.dir * halfW * 2 * Math.random() * 0.9 : from },
              { x: to, duration: first ? dur * 0.6 : dur, ease: 'none', onComplete: () => fly(d, false) }
            )
          )
        }
        flock.forEach((d) => fly(d, true))

        draw = () => {
          t0.t = gsap.ticker.time
          flock.forEach((d) => pose(d, t0.t))
          renderer.render(scene, camera)
        }
        gsap.ticker.add(draw)
        const onVis = () => (document.hidden ? gsap.ticker.remove(draw) : gsap.ticker.add(draw))
        document.addEventListener('visibilitychange', onVis)
        cleanup = () => {
          document.removeEventListener('visibilitychange', onVis)
          gsap.ticker.remove(draw)
        }
      }

      const prev = cleanup
      cleanup = () => {
        prev()
        window.removeEventListener('resize', resize)
        tweens.forEach((t) => t.kill())
        disposables.forEach((o) => o.dispose())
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
