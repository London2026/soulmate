'use client'

import { usePathname } from 'next/navigation'
import BottomNavLight from './BottomNavLight'
import BottomNavDark from './BottomNavDark'

const DARK_ROUTES = ['/discover', '/profile']

export default function BottomNav() {
  const pathname = usePathname() ?? ''
  const dark = DARK_ROUTES.some(r => pathname === r || pathname.startsWith(r + '/'))
  return dark ? <BottomNavDark /> : <BottomNavLight />
}
