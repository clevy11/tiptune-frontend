'use client'

import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { subscribeMediaQuery } from '@/lib/seasonal'
import type { SnowfallIntensity } from '@/lib/seasonal'

interface Snowflake {
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
  spin: number
  crystal: boolean
}

const MAX_FLAKES = 48

/** Deterministic pseudo-random generator so SSR/client output never mismatches. */
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FLAKES: Snowflake[] = (() => {
  const rand = mulberry32(20261225)
  return Array.from({ length: MAX_FLAKES }, (_, index) => {
    // ~60% detailed crystal flakes, ~40% soft snow dust for depth
    const crystal = index % 5 < 3
    return {
      left: rand() * 100,
      size: crystal ? 9 + rand() * 7 : 2 + rand() * 2.5,
      duration: crystal ? 11 + rand() * 7 : 15 + rand() * 8,
      delay: rand() * 30,
      drift: (rand() - 0.5) * 90,
      opacity: crystal ? 0.28 + rand() * 0.32 : 0.18 + rand() * 0.28,
      spin: (rand() > 0.5 ? 1 : -1) * (90 + rand() * 180),
      crystal,
    }
  })
})()

function flakeStyle(flake: Snowflake): CSSProperties {
  return {
    '--snow-left': `${flake.left.toFixed(2)}%`,
    '--snow-size': `${flake.size.toFixed(2)}px`,
    '--snow-duration': `${flake.duration.toFixed(2)}s`,
    '--snow-delay': `${(-flake.delay).toFixed(2)}s`,
    '--snow-drift': `${flake.drift.toFixed(1)}px`,
    '--snow-opacity': flake.opacity.toFixed(2),
    '--snow-spin': `${flake.spin.toFixed(0)}deg`,
  } as CSSProperties
}

/**
 * Decorative snowfall layer. Pure CSS animation on transform/opacity, capped
 * particle count, no images, no pointer events, pauses when the tab is hidden.
 */
export function SnowfallOverlay({ intensity }: { intensity: SnowfallIntensity }) {
  const [isDesktop, setIsDesktop] = useState(false)
  const [isHidden, setIsHidden] = useState(false)

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 768px)')
    setIsDesktop(desktopQuery.matches)
    return subscribeMediaQuery(desktopQuery, setIsDesktop)
  }, [])

  useEffect(() => {
    const onVisibility = () => setIsHidden(document.hidden)
    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const count = intensity === 'medium'
    ? isDesktop ? 48 : 32
    : isDesktop ? 30 : 20

  const flakes = useMemo(() => FLAKES.slice(0, count), [count])

  return (
    <div
      className={`snowfall-layer fixed inset-0 z-[1] overflow-hidden pointer-events-none${isHidden ? ' snowfall-paused' : ''}`}
      aria-hidden="true"
    >
      {flakes.map((flake, index) => (
        <span
          key={index}
          className={`snowflake ${flake.crystal ? 'snowflake-crystal' : 'snowflake-dust'}`}
          style={flakeStyle(flake)}
        />
      ))}
    </div>
  )
}
