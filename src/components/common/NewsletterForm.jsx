import { useState } from 'react'
import PropTypes from 'prop-types'
import { Mail, Check, Loader2 } from 'lucide-react'
import { subscribeToNewsletter } from '@/services/newsletterService'

export default function NewsletterForm({
  source = 'Footer',
  helperText = 'No spam. Unsubscribe anytime.',
  maxWidthClass = 'w-full',
  compact = false,
}) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'loading' | 'success' | 'error'
  const [alreadySubscribed, setAlreadySubscribed] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim() || status === 'loading') return

    setStatus('loading')
    setErrorMessage('')

    try {
      const result = await subscribeToNewsletter({ email, source })
      setAlreadySubscribed(result.alreadySubscribed)
      setStatus('success')
      setEmail('')
    } catch (err) {
      setStatus('error')
      setErrorMessage(err?.message || 'Something went wrong. Please try again.')
    }
  }

  if (status === 'success') {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`bg-white/10 border border-white/25 rounded-xl ${compact ? 'px-3.5 py-2.5' : 'p-4 sm:p-5'} flex items-center gap-2.5 backdrop-blur-sm ${maxWidthClass}`}
      >
        <div className={`${compact ? 'w-7 h-7' : 'w-9 h-9'} rounded-full bg-emerald-400/20 text-emerald-300 flex items-center justify-center flex-shrink-0`}>
          <Check className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} stroke-[2.5]`} />
        </div>
        <div className="text-left">
          <p className={`font-heading-unique font-bold text-white ${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'}`}>
            {alreadySubscribed ? "You're already on the list!" : "You're subscribed!"}
          </p>
          <p className="font-body-unique text-blue-100/85 text-xs">
            {alreadySubscribed
              ? 'This email is already registered for updates.'
              : 'Expect our latest cold-chain insights soon.'}
          </p>
        </div>
      </div>
    )
  }

  const inputId = `newsletter-email-${source.toLowerCase().replace(/\s+/g, '-')}`

  return (
    <form onSubmit={handleSubmit} className={`flex flex-col gap-1.5 ${maxWidthClass}`} noValidate>
      <label htmlFor={inputId} className="sr-only">
        Email address for newsletter
      </label>
      <div className={`flex ${compact ? 'flex-row items-center bg-white rounded-full p-1 shadow-sm' : 'flex-col sm:flex-row gap-2.5'} w-full`}>
        <div className="relative flex-1 min-w-0">
          <Mail className={`absolute ${compact ? 'left-3.5' : 'left-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none`} />
          <input
            id={inputId}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (status === 'error') {
                setStatus('idle')
                setErrorMessage('')
              }
            }}
            placeholder={compact ? 'Enter your email' : 'Enter your email address'}
            className={
              compact
                ? 'w-full pl-9 pr-2 py-2 rounded-full bg-transparent text-slate-900 placeholder-slate-400 text-xs sm:text-sm font-body-unique focus:outline-none'
                : 'w-full pl-11 pr-4 py-3 sm:py-3.5 rounded-full bg-white text-slate-900 placeholder-slate-400 text-xs sm:text-sm font-body-unique focus:outline-none focus:ring-2 focus:ring-white/80 shadow-sm'
            }
          />
        </div>
        <button
          type="submit"
          disabled={status === 'loading'}
          className={
            compact
              ? 'inline-flex items-center justify-center px-4 sm:px-5 py-2 bg-[#0056B8] text-white hover:bg-[#004494] active:scale-95 font-bold rounded-full text-xs font-body-unique transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer flex-shrink-0'
              : 'inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-3.5 bg-white text-[#0056B8] hover:bg-blue-50 active:scale-95 font-bold rounded-full text-xs sm:text-sm font-body-unique transition-all duration-200 shadow-md disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer'
          }
        >
          {status === 'loading' ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {compact ? 'Sending…' : 'Subscribing…'}
            </span>
          ) : (
            'Subscribe'
          )}
        </button>
      </div>

      {status === 'error' && (
        <p role="alert" className="font-body-unique text-amber-200 text-xs pl-2 text-left">
          {errorMessage}
        </p>
      )}

      {helperText && status !== 'error' && (
        <p className="font-body-unique text-blue-100/60 text-[11px] pl-2 text-left">
          {helperText}
        </p>
      )}
    </form>
  )
}

NewsletterForm.propTypes = {
  source: PropTypes.string,
  helperText: PropTypes.string,
  maxWidthClass: PropTypes.string,
  compact: PropTypes.bool,
}
