'use client'

import { usePathname } from 'next/navigation'
import { getSeasonalConfig, useSeasonalFeature } from '@/lib/seasonal'
import { FestiveGifts } from './effects/FestiveGifts'
import { SnowfallOverlay } from './effects/SnowfallOverlay'

/** Marketing + auth routes only; keeps decorative gifts away from guest/dashboard tasks. */
const GIFT_ROUTES = [
  '/',
  '/how-it-works',
  '/pricing',
  '/faq',
  '/about',
  '/contact',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
]

/**
 * Global decorative seasonal layer. Controlled by frontend/config/seasonal.json:
 * set "enabled" (or individual feature flags) to true/false to turn effects on/off.
 */
export function SeasonalEffects() {
  const pathname = usePathname()
  const showSnow = useSeasonalFeature('snowfall')
  const showGifts = useSeasonalFeature('gifts') && GIFT_ROUTES.includes(pathname)

  return (
    <>
      {showSnow && <SnowfallOverlay intensity={getSeasonalConfig().snowfall.intensity} />}
      {showGifts && <FestiveGifts />}
    </>
  )
}
