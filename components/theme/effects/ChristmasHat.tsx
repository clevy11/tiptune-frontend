'use client'

import { useId } from 'react'
import type { ReactNode } from 'react'
import { useSeasonalFeature } from '@/lib/seasonal'

interface ChristmasHatProps {
  children: ReactNode
  size?: 'sm' | 'lg'
  className?: string
}

const SIZES = {
  sm: { width: 25, height: 22, top: -11, right: -9 },
  lg: { width: 31, height: 27, top: -14, right: -11 },
}

/** Perches a small festive Santa hat on the TipTune logo mark when enabled. */
export function ChristmasHat({ children, size = 'sm', className = '' }: ChristmasHatProps) {
  const showHat = useSeasonalFeature('hat')
  const gradientId = useId()
  const { width, height, top, right } = SIZES[size]

  return (
    <span className={`relative inline-flex ${className}`}>
      {children}
      {showHat && (
        <svg
          className="christmas-hat pointer-events-none absolute"
          style={{ width, height, top, right }}
          viewBox="0 0 40 34"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="12" y1="4" x2="30" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FF6B72" />
              <stop offset="1" stopColor="#D92D43" />
            </linearGradient>
          </defs>
          <g transform="rotate(10 20 22)">
            <path d="M8 23 L19 5 C21 2 25 3 25 7 L31 23 Z" fill={`url(#${gradientId})`} />
            <circle cx="24.5" cy="5.5" r="4" fill="#FFF6EE" />
            <rect x="5.5" y="21" width="28" height="7" rx="3.5" fill="#FFF6EE" />
            <path d="M6 24.5 H33" stroke="#F5C26B" strokeWidth="0.9" strokeOpacity="0.55" />
          </g>
        </svg>
      )}
    </span>
  )
}
