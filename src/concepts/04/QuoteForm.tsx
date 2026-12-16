'use client'

import { useId, useState } from 'react'
import type { CartLine } from '@/shared/domain/types'
import { useQuotes } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { useT } from './hooks'

export function QuoteForm({ lines, onDone, defaultNote = '' }: { lines: CartLine[]; onDone?: () => void; defaultNote?: string }) {
  const { t } = useT()
  const { requestQuote } = useQuotes()
  const uid = useId()
  const [email, setEmail] = useState('')
  const [note, setNote] = useState(defaultNote)
  const [errors, setErrors] = useState<{ email?: string; message?: string }>({})
  const [done, setDone] = useState<string | null>(null)

  if (done) {
    return (
      <div className="c4-notice is-ok" data-testid={TID.quoteSuccess} role="status">
        <p><b>{t('quoteDone')}</b> {done}</p>
        <p>{t('simulated')}</p>
      </div>
    )
  }
  return (
    <form className="c4-form" data-testid={TID.quoteForm} noValidate onSubmit={(event) => {
      event.preventDefault()
      const next: typeof errors = {}
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = t('errEmail')
      if (!note.trim()) next.message = t('errRequired')
      setErrors(next)
      if (Object.keys(next).length) return
      const quote = requestQuote(lines, `${email.trim()} — ${note.trim()}`)
      setDone(quote.id)
      onDone?.()
    }}>
      <p className="c4-form-lead">{t('quoteLead')}</p>
      <div className="c4-field">
        <label htmlFor={`${uid}-e`}>{t('email')}</label>
        <input id={`${uid}-e`} name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? `${uid}-ee` : undefined} />
        {errors.email && <p className="c4-err" id={`${uid}-ee`}>{errors.email}</p>}
      </div>
      <div className="c4-field">
        <label htmlFor={`${uid}-m`}>{t('quoteMessage')}</label>
        <textarea id={`${uid}-m`} name="message" rows={4} value={note} onChange={(event) => setNote(event.target.value)}
          aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? `${uid}-me` : undefined} />
        {errors.message && <p className="c4-err" id={`${uid}-me`}>{errors.message}</p>}
      </div>
      <button type="submit" className="c4-btn c4-btn-red" data-testid={TID.quoteSubmit}><span>{t('quoteSend')}</span></button>
    </form>
  )
}
