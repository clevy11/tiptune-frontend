'use client'

import { RefObject, useEffect, useRef } from 'react'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.getClientRects().length > 0
  )
}

interface DialogA11yOptions<T extends HTMLElement> {
  open: boolean
  onClose: () => void
  /** Optional element to focus first (defaults to the first focusable inside the container). */
  initialFocusRef?: RefObject<T>
  /** Restore focus to the previously focused element on close. Defaults to true. */
  restoreFocus?: boolean
}

/**
 * Shared dialog accessibility:
 * - Moves focus into the dialog when it opens
 * - Traps Tab / Shift+Tab inside the container
 * - Closes on Escape
 * - Restores focus to the trigger element when the dialog closes
 *
 * Attach the returned ref to the dialog container and give it tabIndex={-1}.
 */
export function useDialogA11y<T extends HTMLElement = HTMLElement>({
  open,
  onClose,
  initialFocusRef,
  restoreFocus = true,
}: DialogA11yOptions<T>) {
  const containerRef = useRef<T>(null)
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return

    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    const container = containerRef.current

    const focusTimer = window.setTimeout(() => {
      const target =
        initialFocusRef?.current ??
        (container ? getFocusable(container)[0] : null) ??
        container
      target?.focus?.()
    }, 0)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !container) return

      const focusable = getFocusable(container)
      if (focusable.length === 0) {
        event.preventDefault()
        container.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement as HTMLElement | null
      const activeInside = active !== null && container.contains(active)

      if (event.shiftKey) {
        if (!activeInside || active === first) {
          event.preventDefault()
          last.focus()
        }
      } else if (!activeInside || active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      if (restoreFocus) {
        const previous = previouslyFocusedRef.current
        if (previous && document.contains(previous)) {
          window.setTimeout(() => previous.focus(), 0)
        }
      }
    }
  }, [open, initialFocusRef, restoreFocus])

  return containerRef
}
