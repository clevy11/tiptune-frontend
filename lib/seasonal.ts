import { useEffect, useState } from 'react'
import seasonalConfig from '@/config/seasonal.json'

export type SnowfallIntensity = 'subtle' | 'medium'
export type SeasonalFeature = 'snowfall' | 'hat' | 'gifts'

export interface SeasonalConfig {
  season: string
  enabled: boolean
  snowfall: {
    enabled: boolean
    intensity: SnowfallIntensity
  }
  christmas: {
    enabled: boolean
    hat: boolean
    gifts: boolean
  }
}

const FALLBACK_CONFIG: SeasonalConfig = {
  season: 'festive',
  enabled: false,
  snowfall: {
    enabled: true,
    intensity: 'subtle',
  },
  christmas: {
    enabled: true,
    hat: true,
    gifts: true,
  },
}

/** Read the committed JSON toggle with safe defaults; invalid config fails closed. */
export function getSeasonalConfig(): SeasonalConfig {
  try {
    const raw = seasonalConfig as Partial<SeasonalConfig>
    if (typeof raw?.enabled !== 'boolean') return FALLBACK_CONFIG
    const intensity: SnowfallIntensity =
      raw.snowfall?.intensity === 'medium' ? 'medium' : 'subtle'
    return {
      season: typeof raw.season === 'string' ? raw.season : FALLBACK_CONFIG.season,
      enabled: raw.enabled,
      snowfall: {
        enabled: raw.snowfall?.enabled !== false,
        intensity,
      },
      christmas: {
        enabled: raw.christmas?.enabled !== false,
        hat: raw.christmas?.hat !== false,
        gifts: raw.christmas?.gifts !== false,
      },
    }
  } catch {
    return FALLBACK_CONFIG
  }
}

/** True only when the master toggle and the specific feature are both on. */
export function isSeasonalFeatureEnabled(feature: SeasonalFeature): boolean {
  const config = getSeasonalConfig()
  if (!config.enabled) return false
  if (feature === 'snowfall') return config.snowfall.enabled
  return config.christmas.enabled && config.christmas[feature]
}

/**
 * Client-only gate for seasonal visuals: honors the JSON toggle, waits for mount
 * (no hydration mismatch), and disables decorative motion for reduced-motion.
 */
export function useSeasonalFeature(feature: SeasonalFeature): boolean {
  const [allowMotion, setAllowMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    setAllowMotion(!query.matches)
    return subscribeMediaQuery(query, (matches) => setAllowMotion(!matches))
  }, [])

  return allowMotion && isSeasonalFeatureEnabled(feature)
}

/** Subscribe to a media query with a fallback for older Android WebViews. */
export function subscribeMediaQuery(
  query: MediaQueryList,
  onChange: (matches: boolean) => void
): () => void {
  const handler = (event: MediaQueryListEvent) => onChange(event.matches)
  if (typeof query.addEventListener === 'function') {
    query.addEventListener('change', handler)
    return () => query.removeEventListener('change', handler)
  }
  query.addListener(handler)
  return () => query.removeListener(handler)
}
