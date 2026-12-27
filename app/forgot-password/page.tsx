'use client'

import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Link from 'next/link'
import Image from 'next/image'
import { authApi } from '@/lib/api'
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout'
import { ChristmasHat } from '@/components/theme/effects/ChristmasHat'
import { CheckCircle2, Mail, ArrowLeft, ArrowRight } from 'lucide-react'
import { getApiErrorMessage } from '@/lib/apiClient'

const INPUT_CLASS =
  'w-full h-12 rounded-xl bg-white/[0.03] border border-purple-500/20 px-4 pr-11 text-slate-200 placeholder:text-slate-600 outline-none transition focus:border-cyan-300/50 focus:bg-cyan-300/[0.03] focus:shadow-[0_0_0_1px_rgba(34,211,238,0.15),0_10px_30px_rgba(34,211,238,0.06)] aria-[invalid=true]:border-red-400/60'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const forgotPasswordMutation = useMutation({
    mutationFn: (value: string) => authApi.forgotPassword(value),
    onSuccess: () => {
      setSuccess(true)
      setError('')
      setFieldError('')
    },
    onError: (err: unknown) => {
      console.error('Forgot password error:', err)
      setError(getApiErrorMessage(err))
      setSuccess(false)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setFieldError('')
    setSuccess(false)

    const trimmed = email.trim()
    if (!trimmed) {
      setFieldError('Enter the email address you signed up with.')
      return
    }
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setFieldError('Enter a valid email address.')
      return
    }

    forgotPasswordMutation.mutate(trimmed)
  }

  return (
    <AuthSplitLayout
      right={
        <div className="w-full max-w-[360px] mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <ChristmasHat size="sm">
              <Image
                src="/images/landing/logo.png"
                alt="TipTune"
                width={32}
                height={32}
                className="h-8 w-8 rounded-xl shadow-[0_0_16px_rgba(123,47,247,0.5)]"
              />
            </ChristmasHat>
            <span className="text-sm font-semibold tracking-[0.22em] uppercase text-slate-200">
              TipTune
            </span>
          </Link>

          <p className="text-[10px] tracking-[0.28em] uppercase text-purple-400 mb-2 flex items-center gap-2">
            <span className="inline-block h-px w-5 bg-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.6)]" />
            Account recovery
          </p>

          <h1 className="text-white leading-none font-[Rajdhani,system-ui] font-bold text-4xl tracking-wide uppercase">
            Forgot
            <br />
            <span className="bg-gradient-to-r from-cyan-300 via-purple-300 to-cyan-300 bg-[length:200%_100%] bg-clip-text text-transparent animate-[auth-shimmer_4s_linear_infinite]">
              Password
            </span>
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Enter your account email and we&apos;ll send you a secure reset link.
          </p>

          <div className="h-px bg-gradient-to-r from-purple-500/30 to-transparent my-8" />

          {success ? (
            <div className="text-center" role="status">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-emerald-400" aria-hidden />
              <h2 className="text-xl font-bold text-white mb-2">Check your inbox</h2>
              <p className="text-sm text-slate-400 mb-6">
                If an account exists for <span className="text-slate-200">{email.trim()}</span>, you&apos;ll
                receive a reset link shortly. The link expires in 30 minutes.
              </p>
              <Link
                href="/login"
                className="inline-flex w-full h-12 items-center justify-center gap-2 rounded-xl text-white font-[Rajdhani,system-ui] font-semibold tracking-[0.22em] uppercase bg-gradient-to-br from-purple-600 via-purple-500 to-blue-500 shadow-[0_10px_30px_rgba(123,47,247,0.35)] transition hover:brightness-110"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden />
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div
                  role="alert"
                  className="bg-red-500/10 border border-red-500/30 text-red-200 px-4 py-3 rounded-xl mb-6 text-sm"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="block text-[10px] tracking-[0.22em] uppercase text-slate-500 mb-2"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <input
                      id="forgot-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      placeholder="you@email.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (fieldError) setFieldError('')
                        if (error) setError('')
                      }}
                      required
                      aria-invalid={fieldError ? true : undefined}
                      aria-describedby={fieldError ? 'forgot-email-error' : undefined}
                      className={INPUT_CLASS}
                    />
                    <Mail
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
                      aria-hidden
                    />
                  </div>
                  {fieldError && (
                    <p id="forgot-email-error" role="alert" className="mt-2 text-xs text-red-300">
                      {fieldError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={forgotPasswordMutation.isPending}
                  className="w-full h-12 rounded-xl text-white font-[Rajdhani,system-ui] font-semibold tracking-[0.22em] uppercase bg-gradient-to-br from-purple-600 via-purple-500 to-blue-500 shadow-[0_10px_30px_rgba(123,47,247,0.35),0_0_0_1px_rgba(155,89,247,0.25)] transition hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span className="inline-flex items-center justify-center gap-3">
                    {forgotPasswordMutation.isPending ? 'Sending link…' : 'Send reset link'}
                    <span className="h-6 w-6 rounded-full bg-white/15 inline-flex items-center justify-center">
                      <ArrowRight className="w-4 h-4" aria-hidden />
                    </span>
                  </span>
                </button>
              </form>
            </>
          )}

          <div className="flex items-center gap-3 my-6">
            <div className="h-px flex-1 bg-purple-500/15" />
            <span className="text-[11px] tracking-[0.22em] uppercase text-slate-600">or</span>
            <div className="h-px flex-1 bg-purple-500/15" />
          </div>

          <p className="text-center text-sm text-slate-500">
            Remembered it?{' '}
            <Link
              href="/login"
              className="text-cyan-300 hover:text-cyan-200 transition-colors underline-offset-4 hover:underline"
            >
              Back to sign in
            </Link>
          </p>
        </div>
      }
    />
  )
}
