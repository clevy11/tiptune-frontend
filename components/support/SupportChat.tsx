'use client'

import { FormEvent, Fragment, ReactNode, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, MessageCircle, RefreshCw, Send, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const QUICK_PROMPTS = [
  'How do I request a song?',
  'How do tips work?',
  'How do I create an event?',
]

export function SupportChat() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastMessage, setLastMessage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const id = window.setTimeout(() => inputRef.current?.focus(), 100)
    return () => window.clearTimeout(id)
  }, [open])

  async function requestAnswer(message: string) {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/support/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      const data = (await response.json().catch(() => ({}))) as { answer?: string; error?: string }
      if (!response.ok) {
        throw new Error(data.error || 'Support chat is unavailable right now.')
      }
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: data.answer ?? 'Sorry, support chat is unavailable right now.' },
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Support chat is unavailable right now.')
    } finally {
      setLoading(false)
    }
  }

  function sendText(raw: string) {
    const message = raw.trim()
    if (!message || loading) return
    setInput('')
    setError(null)
    setLastMessage(message)
    setMessages((current) => [...current, { role: 'user', content: message }])
    void requestAnswer(message)
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendText(input)
  }

  function retry() {
    if (!lastMessage || loading) return
    void requestAnswer(lastMessage)
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            id="support-chat-panel"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="mb-3 flex h-[min(36rem,calc(100vh-8rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl glass border border-white/10 shadow-2xl shadow-black/50"
            aria-label="TipTune support chat"
          >
          <header className="flex items-center justify-between bg-surface-secondary px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-neon-teal">TipTune Support</h2>
              <p className="text-xs text-muted-foreground">Ask about events and song requests</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-muted-foreground hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-neon-teal focus:ring-offset-2 focus:ring-offset-surface-primary"
              aria-label="Close support chat"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto p-4 text-sm scrollbar-hide"
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-label="Conversation"
          >
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl bg-surface-secondary border border-white/10 px-4 py-3 text-slate-100"
              >
                <p>Hi! How can we help with your TipTune event?</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendText(prompt)}
                      disabled={loading}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-neon-teal disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
              >
                <ChatMessage role={message.role} content={message.content} />
              </motion.div>
            ))}
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-muted-foreground"
                role="status"
              >
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                <span className="text-xs">Typing...</span>
              </motion.div>
            )}
            {error && (
              <div
                role="alert"
                className="flex items-start justify-between gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={retry}
                  disabled={loading}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-medium text-red-100 transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-neon-teal disabled:opacity-50"
                >
                  <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} aria-hidden />
                  Retry
                </button>
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-white/10 bg-surface-secondary p-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={1000}
              placeholder="Type your question..."
              aria-label="Your message"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-surface-primary px-3 py-2 text-sm text-white placeholder:text-muted-foreground focus:border-neon-teal focus:outline-none focus:ring-1 focus:ring-neon-teal"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-lg bg-neon-teal px-4 py-2 text-sm font-medium text-surface-primary disabled:cursor-not-allowed disabled:opacity-40 transition-opacity hover:bg-teal-400 focus:outline-none focus:ring-2 focus:ring-neon-teal focus:ring-offset-2 focus:ring-offset-surface-primary"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="bg-surface-secondary px-3 pb-2 text-center text-[10px] text-muted-foreground">
            Support can make mistakes. Check important details.{' '}
            <a
              href="https://wa.me/250792548195"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-white focus:outline-none focus:ring-2 focus:ring-neon-teal rounded"
            >
              WhatsApp us
            </a>
          </p>
          </motion.section>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="support-chat-panel"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-neon-teal text-surface-primary shadow-lg shadow-neon-teal/25 transition hover:bg-teal-400 focus:outline-none focus:ring-2 focus:ring-neon-teal focus:ring-offset-2 focus:ring-offset-surface-primary"
        aria-label={open ? 'Close support chat' : 'Open support chat'}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  )
}

function ChatMessage({ role, content }: { role: 'user' | 'assistant'; content: string }) {
  const isUser = role === 'user'

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm break-words',
          isUser
            ? 'bg-primary text-primary-foreground whitespace-pre-wrap'
            : 'bg-surface-secondary border border-white/10 text-slate-100'
        )}
      >
        {isUser ? content : <MarkdownMessage content={content} />}
      </div>
    </div>
  )
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`${keyPrefix}-${index}`}>{part.slice(2, -2)}</strong>
    }
    return <Fragment key={`${keyPrefix}-${index}`}>{part}</Fragment>
  })
}

/**
 * Renders a small, safe subset of markdown as React nodes.
 * Because output is React elements (not HTML strings), any HTML in the
 * model response is escaped and rendered as plain text.
 */
function MarkdownMessage({ content }: { content: string }) {
  const lines = content.split('\n')
  const blocks: ReactNode[] = []
  let list: string[] = []

  const flushList = () => {
    if (list.length === 0) return
    const key = `ul-${blocks.length}`
    blocks.push(
      <ul key={key} className="mb-2 list-disc list-inside space-y-0.5 last:mb-0">
        {list.map((item, index) => (
          <li key={index}>{renderInline(item, `${key}-${index}`)}</li>
        ))}
      </ul>
    )
    list = []
  }

  lines.forEach((line, lineIndex) => {
    const match = line.trimStart().match(/^[-•]\s+(.*)$/)
    if (match) {
      list.push(match[1])
      return
    }
    flushList()
    if (line.trim()) {
      blocks.push(
        <p key={`p-${lineIndex}`} className="mb-2 leading-relaxed last:mb-0">
          {renderInline(line, `p-${lineIndex}`)}
        </p>
      )
    }
  })
  flushList()

  return <>{blocks}</>
}
