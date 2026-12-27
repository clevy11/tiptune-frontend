'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

const SupportChat = dynamic(
  () => import('@/components/support/SupportChat').then((mod) => mod.SupportChat),
  { ssr: false, loading: () => null }
)

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout?: number }) => number
  cancelIdleCallback?: (handle: number) => void
}

/**
 * Loads the support chat widget after the page is interactive (first
 * interaction or browser idle) so it stays out of the initial JS bundle.
 */
export function SupportChatLoader() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    let idleHandle: number | undefined
    let timeoutHandle: number | undefined
    let cancelled = false

    const mount = () => {
      if (!cancelled) setMounted(true)
    }

    const interactionEvents: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'touchstart',
      'scroll',
    ]
    interactionEvents.forEach((eventName) =>
      window.addEventListener(eventName, mount, { once: true, passive: true })
    )

    const idleWindow = window as IdleWindow
    if (typeof idleWindow.requestIdleCallback === 'function') {
      idleHandle = idleWindow.requestIdleCallback(mount, { timeout: 4000 })
    } else {
      timeoutHandle = window.setTimeout(mount, 3000)
    }

    return () => {
      cancelled = true
      interactionEvents.forEach((eventName) =>
        window.removeEventListener(eventName, mount)
      )
      if (idleHandle !== undefined && typeof idleWindow.cancelIdleCallback === 'function') {
        idleWindow.cancelIdleCallback(idleHandle)
      }
      if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle)
    }
  }, [])

  if (!mounted) return null
  return <SupportChat />
}
