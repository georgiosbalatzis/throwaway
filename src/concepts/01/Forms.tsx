'use client'

import { useState, type FormEvent } from 'react'
import { useCart, useQuotes } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import type { CartLine } from '@/shared/domain/types'
import { PageHeading, useCopy } from './ui'

export function QuoteForm({ lines }: { lines?: CartLine[] }) {
  const { c } = useCopy()
  const { cart } = useCart()
  const { requestQuote } = useQuotes()
  const [submitted, setSubmitted] = useState('')
  const entries = lines ?? cart
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const message = String(form.get('message') ?? '').trim()
    if (!entries.length && !message) return
    const quote = requestQuote(entries, message)
    setSubmitted(quote.id)
    event.currentTarget.reset()
  }
  return <form className="form-stack" data-testid={TID.quoteForm} onSubmit={submit}>
    {entries.length > 0 && <ul className="code-list">{entries.map(({ sku, qty }) => <li key={sku}><code>{sku}</code> × {qty}</li>)}</ul>}
    <p>{c('quoteHint')}</p>
    <p className="muted">{c('sampleNote')}</p>
    <label>{c('message')}<textarea name="message" rows={4} maxLength={1000} required={!entries.length} onChange={(event) => {
      event.currentTarget.setCustomValidity(!entries.length && !event.target.value.trim() ? c('quoteHint') : '')
    }} /></label>
    <button className="btn btn-primary" type="submit" data-testid={TID.quoteSubmit}>{c('quoteSend')}</button>
    <div role="status">{submitted && <p className="positive" data-testid={TID.quoteSuccess}>{c('quoteDone')} <code>{submitted}</code></p>}</div>
  </form>
}

export function Contact() {
  const { c, t } = useCopy()
  const [submitted, setSubmitted] = useState(false)
  return <div className="container content">
    <PageHeading title={t('contact')}><p>{c('contactIntro')}</p></PageHeading>
    <form className="form-stack form-sheet" data-testid={TID.contactForm} onSubmit={(event) => {
      event.preventDefault()
      setSubmitted(true)
      event.currentTarget.reset()
    }}>
      <p>{t('simulated')}</p>
      <label>{c('fullName')}<input type="text" name="name" required maxLength={100} onChange={(event) => event.currentTarget.setCustomValidity(event.target.value.trim() ? '' : t('required'))} /></label>
      <label>{c('email')}<input type="email" name="email" required maxLength={150} /></label>
      <label>{c('message')}<textarea name="message" required rows={6} maxLength={1500} onChange={(event) => event.currentTarget.setCustomValidity(event.target.value.trim() ? '' : t('required'))} /></label>
      <button className="btn btn-primary" type="submit" data-testid={TID.contactSubmit}>{c('send')}</button>
      <div role="status">{submitted && <p className="positive" data-testid={TID.contactSuccess}>{c('contactDone')}</p>}</div>
    </form>
  </div>
}
