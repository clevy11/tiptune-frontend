'use client'

import type { CSSProperties } from 'react'

interface GiftSpec {
  box: string
  lid: string
  ribbon: string
  style: CSSProperties
  className?: string
}

/** Restrained floating gift accents on marketing/auth edges — never over content. */
const GIFTS: GiftSpec[] = [
  {
    box: '#D92D43',
    lid: '#FF6B72',
    ribbon: '#FFF6EE',
    style: { left: '2%', bottom: '12%', width: 54, '--gift-delay': '0s', '--gift-duration': '5.5s', '--gift-tilt': '-6deg' } as CSSProperties,
  },
  {
    box: '#7C3AED',
    lid: '#9D6BFF',
    ribbon: '#F5C26B',
    style: { right: '5%', bottom: '8%', width: 44, '--gift-delay': '-2.2s', '--gift-duration': '6.4s', '--gift-tilt': '8deg' } as CSSProperties,
  },
  {
    box: '#0E9F8A',
    lid: '#00F5C3',
    ribbon: '#FFF6EE',
    style: { right: '7%', top: '18%', width: 38, '--gift-delay': '-3.6s', '--gift-duration': '7s', '--gift-tilt': '-10deg' } as CSSProperties,
    className: 'hidden md:block',
  },
]

function GiftSvg({ box, lid, ribbon }: Pick<GiftSpec, 'box' | 'lid' | 'ribbon'>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-auto w-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]">
      <rect x="9" y="20" width="30" height="22" rx="2.5" fill={box} />
      <rect x="6" y="15" width="36" height="6.5" rx="2" fill={lid} />
      <rect x="21" y="15" width="6" height="27" fill={ribbon} />
      <path d="M24 15C18.5 15 14 12.5 15 8.8C15.8 5.6 21 7.5 24 15Z" fill={ribbon} />
      <path d="M24 15C29.5 15 34 12.5 33 8.8C32.2 5.6 27 7.5 24 15Z" fill={ribbon} />
      <circle cx="24" cy="14.5" r="2.2" fill={ribbon} />
    </svg>
  )
}

export function FestiveGifts() {
  return (
    <div className="fixed inset-0 z-[1] overflow-hidden pointer-events-none" aria-hidden="true">
      {GIFTS.map((gift, index) => (
        <div
          key={index}
          className={`festive-gift absolute ${gift.className ?? ''}`}
          style={gift.style}
        >
          <GiftSvg box={gift.box} lid={gift.lid} ribbon={gift.ribbon} />
        </div>
      ))}
    </div>
  )
}
