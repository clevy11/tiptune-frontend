'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { eventApi } from '@/lib/api'
import { Music, Flame } from 'lucide-react'

export function LiveActivity() {
  const { data: events, isLoading } = useQuery({
    queryKey: ['live-activity', 'events'],
    queryFn: () => eventApi.getAllActive(),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  const eventsLive = events?.length ?? 0
  const eventsLabel = isLoading
    ? 'Checking active events…'
    : eventsLive > 0
      ? `${eventsLive} active event${eventsLive === 1 ? '' : 's'} right now`
      : 'Find active events across Kigali'

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-8 rounded-2xl border border-white/10 bg-[#121826]/80 px-6 py-4"
    >
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-sm text-[#D1D5DB] hover:text-white transition-colors min-h-[44px]"
      >
        <span className="relative flex h-2.5 w-2.5" aria-hidden>
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400" />
        </span>
        {eventsLabel}
      </Link>
      <span className="hidden sm:block w-px h-5 bg-white/10" aria-hidden />
      <span className="inline-flex items-center gap-2 text-sm text-[#D1D5DB]">
        <Music className="w-4 h-4 text-[#00F5C3]" aria-hidden />
        Song requests straight from the crowd
      </span>
      <span className="hidden sm:block w-px h-5 bg-white/10" aria-hidden />
      <span className="inline-flex items-center gap-2 text-sm text-[#D1D5DB]">
        <Flame className="w-4 h-4 text-orange-400" aria-hidden />
        From the booth to the dancefloor in Kigali
      </span>
    </motion.div>
  )
}
