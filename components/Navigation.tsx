'use client'

import { usePathname } from 'next/navigation'
import NavigationLight from './NavigationLight'
import NavigationDark from './NavigationDark'

// Discover and Profile keep the original dark navy look; every other page uses the light theme.
const DARK_ROUTES = ['/discover', '/profile']

export default function Navigation() {
  const pathname = usePathname() ?? ''
  const dark = DARK_ROUTES.some(r => pathname === r || pathname.startsWith(r + '/'))
  return dark ? <NavigationDark /> : <NavigationLight />
}
