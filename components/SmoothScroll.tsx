'use client'

import { usePathname } from 'next/navigation'
import { ReactLenis } from 'lenis/react'
import 'lenis/dist/lenis.css'

// Smooth wheel/trackpad scrolling on the long reading pages only.
// App screens with their own scroll areas (discover, profile, onboarding, meetings,
// payments) are left on native scroll. Lenis follows prefers-reduced-motion by itself,
// and touch devices keep native scrolling.
const PUBLIC = /^\/(pricing|support|terms|privacy|blog(\/.*)?)\/?$/

export default function SmoothScroll() {
  const path = usePathname() || ''
  if (!PUBLIC.test(path)) return null
  return <ReactLenis root options={{ autoRaf: true, lerp: 0.1, anchors: true, stopInertiaOnNavigate: true }} />
}
