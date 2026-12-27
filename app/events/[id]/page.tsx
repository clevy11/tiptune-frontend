'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { eventApi, songRequestApi } from '@/lib/api'
import { QRDownload } from '@/components/export/QRDownload'
import { sanitizeEventNameForFile, formatInRwanda } from '@/lib/utils'
import { websocketService } from '@/lib/websocket'
import { getCurrentUserId } from '@/lib/auth'
import type { SongRequest } from '@/lib/types'
import { RequestStatus } from '@/lib/types'
import Link from 'next/link'
import { Music } from 'lucide-react'

export default function EventDetailPage() {
  const params = useParams()
  const eventId = parseInt(params.id as string)
  const queryClient = useQueryClient()

  const { data: event, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['event', eventId],
    queryFn: async () => {
      try {
        return await eventApi.getById(eventId)
      } catch (err) {
        console.error('Failed to fetch event:', err)
        throw err
      }
    },
    retry: 1,
  })

  const { data: requests } = useQuery<SongRequest[]>({
    queryKey: ['requests', eventId],
    queryFn: async () => {
      try {
        return await songRequestApi.getByEvent(eventId)
      } catch (err) {
        console.error('Failed to fetch requests:', err)
        return []
      }
    },
    enabled: !!event && !isError,
  })

  // WebSocket connection for real-time updates
  useEffect(() => {
    if (!event) return

    websocketService.connect()
    const handleNewRequest = (request: SongRequest) => {
      queryClient.setQueryData(['requests', eventId], (old: SongRequest[] = []) => {
        const exists = old.some((r) => r.id === request.id)
        if (exists) {
          return old.map((r) => (r.id === request.id ? request : r))
        }
        return [request, ...old]
      })
    }

    // Wait a bit for connection to be established
    const timeoutId = setTimeout(() => {
      websocketService.subscribeToEventRequests(eventId, handleNewRequest)
    }, 500)

    return () => {
      clearTimeout(timeoutId)
      websocketService.unsubscribeFromEventRequests(eventId, handleNewRequest)
    }
  }, [event, eventId, queryClient])

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: RequestStatus }) =>
      songRequestApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests', eventId] })
    },
  })

  const handleStatusUpdate = (id: number, status: RequestStatus) => {
    updateStatusMutation.mutate({ id, status })
  }

  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null)
  const qrUrlRef = useRef<string | null>(null)
  const currentUserId = getCurrentUserId()
  const isOwner = !!event && !!currentUserId && event.createdBy.id === currentUserId
  useEffect(() => {
    if (!event || !currentUserId || event.createdBy.id !== currentUserId) return
    eventApi.getQRCodeImage(eventId, typeof window !== 'undefined' ? window.location.origin : '').then((u) => {
      qrUrlRef.current = u
      setQrCodeUrl(u)
    }).catch(() => setQrCodeUrl(null))
    return () => {
      if (qrUrlRef.current) {
        URL.revokeObjectURL(qrUrlRef.current)
        qrUrlRef.current = null
      }
    }
  }, [event, currentUserId, eventId])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0F14] flex items-center justify-center px-4" role="status">
        <div className="flex items-center gap-3 text-slate-300">
          <Music className="h-6 w-6 text-[#00F5C3] animate-pulse" aria-hidden />
          <span>Loading event…</span>
        </div>
      </div>
    )
  }

  if (isError || !event) {
    return (
      <div className="min-h-screen bg-[#0B0F14] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-400/25 bg-red-500/10 p-6 sm:p-8 text-center">
          <h1 className="text-2xl font-bold mb-4 text-red-300">Event Not Found</h1>
          <p className="text-slate-300 mb-6" role="alert">
            {error instanceof Error ? error.message : "The event you're looking for doesn't exist."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="min-h-[44px] rounded-xl bg-[#00F5C3] px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-[#00F5C3]/90 disabled:opacity-60"
            >
              {isFetching ? 'Retrying…' : 'Try Again'}
            </button>
            <Link
              href="/events"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B0F14] py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="rounded-2xl border border-white/10 bg-[#121826]/80 p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{event.name}</h1>
              {event.description && (
                <p className="text-slate-300 mb-4 text-sm sm:text-base">{event.description}</p>
              )}
              <div className="text-xs sm:text-sm text-slate-400">
                <p>
                  {formatInRwanda(event.startTime)} -{' '}
                  {formatInRwanda(event.endTime)}
                </p>
                <p className="mt-1">By: {event.createdBy.name}</p>
              </div>
            </div>
            <div className="flex flex-col sm:items-end gap-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 w-fit">
                {event.status}
              </span>
              {isOwner && qrCodeUrl && (
                <div className="flex flex-col items-start sm:items-end gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrCodeUrl} alt="Event QR Code" className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg bg-white p-1 border border-white/10" />
                  <QRDownload
                    qrDataUrl={qrCodeUrl}
                    filenameBase={`${sanitizeEventNameForFile(event.name)}-qr-code`}
                    pdfTitle="Event QR Code"
                    pdfSubtitle={event.name}
                  />
                </div>
              )}
              {isOwner && !qrCodeUrl && (
                <a
                  href={eventApi.getQRCode(eventId, typeof window !== 'undefined' ? window.location.origin : '')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00F5C3] hover:text-white text-sm min-h-[44px] flex items-center"
                >
                  View QR Code
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121826]/80 p-4 sm:p-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">Song Requests</h2>
          {requests && requests.length > 0 ? (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-base sm:text-lg text-white">
                        {request.song.title} - {request.song.artist}
                      </p>
                      {request.song.album && (
                        <p className="text-sm text-slate-400">
                          Album: {request.song.album}
                        </p>
                      )}
                      {request.message && (
                        <p className="text-sm text-slate-300 mt-1">
                          {request.message}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-1">
                        Requested by: {request.user.name} •{' '}
                        {formatInRwanda(request.createdAt)}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {request.status === 'PENDING' && 'Waiting for the DJ to read the room'}
                        {request.status === 'ACCEPTED' && 'Added to the setlist'}
                        {request.status === 'PLAYED' && 'Got the crowd moving'}
                        {request.status === 'DECLINED' && 'Removed from the queue'}
                      </p>
                    </div>
                    <span
                      className={`self-start shrink-0 px-2 py-1 rounded text-xs font-medium border ${request.status === 'ACCEPTED'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                          : request.status === 'DECLINED'
                            ? 'bg-red-500/15 text-red-300 border-red-400/30'
                            : request.status === 'PLAYED'
                              ? 'bg-blue-500/15 text-blue-300 border-blue-400/30'
                              : 'bg-yellow-500/15 text-yellow-200 border-yellow-400/30'
                        }`}
                    >
                      {request.status}
                    </span>
                  </div>
                  {isOwner && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {request.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() =>
                              handleStatusUpdate(request.id, RequestStatus.ACCEPTED)
                            }
                            className="min-h-[44px] px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-500 transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() =>
                              handleStatusUpdate(request.id, RequestStatus.DECLINED)
                            }
                            className="min-h-[44px] px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-500 transition-colors"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {request.status === 'ACCEPTED' && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(request.id, RequestStatus.PLAYED)
                          }
                          className="min-h-[44px] px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 transition-colors"
                        >
                          Mark as Played
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Music className="w-10 h-10 mx-auto mb-3 text-slate-600" aria-hidden />
              <p className="text-slate-400">No song requests yet.</p>
              <Link
                href={`/event/${event.accessToken}`}
                className="mt-3 inline-flex min-h-[44px] items-center text-[#00F5C3] hover:text-white transition-colors"
              >
                Request a song
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
