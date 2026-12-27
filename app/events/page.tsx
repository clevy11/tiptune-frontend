'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { eventApi } from '@/lib/api'
import { AnimatedBackground } from '@/components/AnimatedBackground'
import { GlassCard } from '@/components/GlassCard'
import { GlowButton } from '@/components/GlowButton'
import { Music, Search, X } from 'lucide-react'
import type { Event } from '@/lib/types'
import { formatInRwanda } from '@/lib/utils'

export default function EventsPage() {
  const [query, setQuery] = useState('')
  const { data: events, isLoading, isError, error, refetch, isFetching } = useQuery<Event[]>({
    queryKey: ['events', 'active'],
    queryFn: async () => {
      try {
        return await eventApi.getAllActive()
      } catch (err) {
        console.error('Failed to fetch events:', err)
        throw err
      }
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  })

  const normalizedQuery = query.trim().toLowerCase()
  const filteredEvents = (events ?? []).filter((event) => {
    if (!normalizedQuery) return true
    return (
      event.name.toLowerCase().includes(normalizedQuery) ||
      (event.description ?? '').toLowerCase().includes(normalizedQuery) ||
      event.createdBy.name.toLowerCase().includes(normalizedQuery)
    )
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <AnimatedBackground />
        <div className="relative z-10 text-center">
          <Music className="w-16 h-16 mx-auto mb-4 text-purple-400 animate-pulse" />
          <p className="text-xl text-gray-300">Loading events...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <AnimatedBackground />
        <div className="relative z-10 max-w-md w-full">
          <GlassCard glow="red" className="p-8 text-center">
            <div role="alert">
              <Music className="w-16 h-16 mx-auto mb-4 text-red-400" aria-hidden />
              <h2 className="text-2xl font-bold mb-4 text-red-400">Error Loading Events</h2>
              <p className="text-gray-300 mb-6">
                {error instanceof Error ? error.message : 'Failed to load events'}
              </p>
            </div>
            <GlowButton
              onClick={() => refetch()}
              disabled={isFetching}
              glowColor="blue"
              className="w-full min-h-[44px]"
            >
              {isFetching ? 'Retrying…' : 'Try Again'}
            </GlowButton>
          </GlassCard>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <AnimatedBackground />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
        >
          <div className="flex items-center gap-3">
            <Music className="w-7 h-7 sm:w-8 sm:h-8 text-purple-400" aria-hidden />
            <h1 className="text-2xl sm:text-3xl font-bold text-gradient">Active Events</h1>
          </div>
          <Link href="/dashboard">
            <GlowButton glowColor="pink" className="min-h-[44px] touch-manipulation w-full sm:w-auto">
              My Dashboard
            </GlowButton>
          </Link>
        </motion.div>

        {events && events.length > 0 && (
          <div className="mb-6">
            <label htmlFor="events-search" className="sr-only">
              Search events by event name, description, or DJ
            </label>
            <div className="relative max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                aria-hidden
              />
              <input
                id="events-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events or DJs…"
                className="w-full min-h-[44px] rounded-xl border border-white/10 bg-white/5 pl-10 pr-10 text-sm text-white placeholder:text-gray-500 outline-none transition focus:border-[#00F5C3]/50 focus:ring-2 focus:ring-[#00F5C3]/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#00F5C3]/50"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              )}
            </div>
          </div>
        )}

        {!events || events.length === 0 ? (
          <GlassCard glow="blue" className="text-center py-12">
            <Music className="w-16 h-16 mx-auto mb-4 text-gray-600" aria-hidden />
            <p className="text-gray-400 text-base sm:text-lg">No events on the schedule right now. Check back later — or create your own.</p>
            <Link
              href="/register"
              className="mt-4 inline-flex min-h-[44px] items-center text-[#00F5C3] hover:text-white transition-colors"
            >
              Create DJ account
            </Link>
          </GlassCard>
        ) : filteredEvents.length === 0 ? (
          <GlassCard glow="blue" className="text-center py-12">
            <p className="text-gray-300 text-base sm:text-lg mb-3">
              No events match &ldquo;{query.trim()}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="min-h-[44px] text-[#00F5C3] hover:text-white transition-colors"
            >
              Clear search
            </button>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/events/${event.id}`}>
                  <GlassCard glow="purple" className="h-full">
                    <h2 className="text-xl font-bold mb-2 text-gradient">
                      {event.name}
                    </h2>
                    {event.description && (
                      <p className="text-gray-300 mb-4 line-clamp-2">
                        {event.description}
                      </p>
                    )}
                    <div className="text-sm text-gray-400">
                      <p>
                        {formatInRwanda(event.startTime)} -{' '}
                        {formatInRwanda(event.endTime)}
                      </p>
                      <p className="mt-1">By: {event.createdBy.name}</p>
                    </div>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/50">
                        {event.status}
                      </span>
                    </div>
                  </GlassCard>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
