'use client'

import { Suspense, useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { authApi } from '@/lib/api'
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout'
import { ChristmasHat } from '@/components/theme/effects/ChristmasHat'
import { CheckCircle2, Lock, ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { getApiErrorMessage } from '@/lib/apiClient'

const INPUT_CLASS =
  'w-full h-12 rounded-xl bg-white/[0.03] border border-purple-500/20 px-4 pl-10 pr-12 text-slate-200 placeholder:text-slate-600 outline-none transition focus:border-cyan-300/50 focus:bg-cyan-300/[0.03] focus:shadow-[0_0_0_1px_rgba(34,211,238,0.15),0_10px_30px_rgba(34,211,238,0.06)] aria-[invalid=true]:border-red-400/60'

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const tokenParam = searchParams.get('token')
    if (tokenParam) setToken(tokenParam)
  }, [searchParams])

  useEffect(() => {
    if (!success) return
    const timer = window.setTimeout(() => router.replace('/login'), 5000)
    return () => window.clearTimeout(timer)
  }, [success, router])

  const resetPasswordMutation = useMutation({
    mutationFn: ({ resetToken, password }: { resetToken: string; password: string }) =>
      authApi.resetPassword(resetToken, password),
    onSuccess: () => {
      setSuccess(true)
      setError('')
    },
    onError: (err: unknown) => {
      console.error('Reset password error:', err)
      setError(getApiErrorMessage(err))
      setSuccess(false)
    },
  })

  const passwordTooShort = newPassword.length > 0 && newPassword.length < 8
  const passwordsDiffer = confirmPassword.length > 0 && newPassword !== confirmPassword

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const nextErrors: { password?: string; confirm?: string } = {}
    if (!newPassword || newPassword.length < 8) {
      nextErrors.password = 'Use at least 8 characters.'
    }
    if (!confirmPassword) {
      nextErrors.confirm = 'Re-enter your new password.'
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirm = 'Passwords do not match.'
    }
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    resetPasswordMutation.mutate({ resetToken: token, password: newPassword })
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
            Reset
            <br />
            <span className="bg-gradient-to-r from-cyan-300 via-purple-300 to-cyan-300 bg-[length:200%_100%] bg-clip-text text-transparent animate-[auth-shimmer_4s_linear_infinite]">
              Password
            </span>
          </h1>
          <p className="text-sm text-slate-500 mt-2">Choose a new password for your TipTune account.</p>

          <div className="h-px bg-gradient-to-r from-purple-500/30 to-transparent my-8" />

          {success ? (
            <div className="text-center" role="status">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-emerald-400" aria-hidden />
              <h2 className="text-xl font-bold text-white mb-2">Password updated</h2>
              <p className="text-sm text-slate-400 mb-6">
                Your password has been reset. Taking you to sign in…
              </p>
              <Link
                href="/login"
                className="inline-flex w-full h-12 items-center justify-center gap-2 rounded-xl text-white font-[Rajdhani,system-ui] font-semibold tracking-[0.22em] uppercase bg-gradient-to-br from-purple-600 via-purple-500 to-blue-500 shadow-[0_10px_30px_rgba(123,47,247,0.35)] transition hover:brightness-110"
              >
                Go to sign in
                <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>
          ) : !token ? (
            <div className="text-center">
              <h2 className="text-lg font-bold text-white mb-2">This reset link is incomplete</h2>
              <p className="text-sm text-slate-400 mb-6">
                Request a new password reset link from your email to continue.
              </p>
              <Link
                href="/forgot-password"
                className="inline-flex w-full h-12 items-center justify-center gap-2 rounded-xl text-white font-[Rajdhani,system-ui] font-semibold tracking-[0.22em] uppercase bg-gradient-to-br from-purple-600 via-purple-500 to-blue-500 shadow-[0_10px_30px_rgba(123,47,247,0.35)] transition hover:brightness-110"
              >
                Request new link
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
                    htmlFor="newPassword"
                    className="block text-[10px] tracking-[0.22em] uppercase text-slate-500 mb-2"
                  >
                    New password
                  </label>
                  <div className="relative">
                    <Lock
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
                      aria-hidden
                    />
                    <input
                      id="newPassword"
                      name="new-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value)
                        if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }))
                      }}
                      required
                      minLength={8}
                      aria-invalid={fieldErrors.password || passwordTooShort ? true : undefined}
                      aria-describedby="newPassword-hint"
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-500 hover:text-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-300/50"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" aria-hidden /> : <Eye className="w-4 h-4" aria-hidden />}
                    </button>
                  </div>
                  <p
                    id="newPassword-hint"
                    className={`mt-1.5 text-[11px] ${passwordTooShort ? 'text-red-300' : 'text-slate-500'}`}
                  >
                    At least 8 characters.
                  </p>
                  {fieldErrors.password && (
                    <p role="alert" className="mt-1 text-xs text-red-300">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-[10px] tracking-[0.22em] uppercase text-slate-500 mb-2"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
                      aria-hidden
                    />
                    <input
                      id="confirmPassword"
                      name="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value)
                        if (fieldErrors.confirm) setFieldErrors((prev) => ({ ...prev, confirm: undefined }))
                      }}
                      required
                      minLength={8}
                      aria-invalid={fieldErrors.confirm || passwordsDiffer ? true : undefined}
                      aria-describedby="confirmPassword-hint"
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((p) => !p)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-500 hover:text-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-300/50"
                      aria-label={showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden />
                      )}
                    </button>
                  </div>
                  <p
                    id="confirmPassword-hint"
                    className={`mt-1.5 text-[11px] ${passwordsDiffer ? 'text-red-300' : 'text-slate-500'}`}
                  >
                    {passwordsDiffer
                      ? 'Passwords do not match.'
                      : confirmPassword.length >= 8 && !passwordsDiffer
                        ? 'Passwords match.'
                        : 'Use the same password as above.'}
                  </p>
                  {fieldErrors.confirm && (
                    <p role="alert" className="mt-1 text-xs text-red-300">
                      {fieldErrors.confirm}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={resetPasswordMutation.isPending || !token}
                  className="w-full h-12 rounded-xl text-white font-[Rajdhani,system-ui] font-semibold tracking-[0.22em] uppercase bg-gradient-to-br from-purple-600 via-purple-500 to-blue-500 shadow-[0_10px_30px_rgba(123,47,247,0.35),0_0_0_1px_rgba(155,89,247,0.25)] transition hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span className="inline-flex items-center justify-center gap-3">
                    {resetPasswordMutation.isPending ? 'Resetting…' : 'Reset password'}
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
            <Link
              href="/login"
              className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 transition-colors underline-offset-4 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden />
              Back to sign in
            </Link>
          </p>
        </div>
      }
    />
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#07090f]" />}>
      <ResetPasswordContent />
    </Suspense>
  )
}
