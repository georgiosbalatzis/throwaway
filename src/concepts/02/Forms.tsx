'use client'

import { useState } from 'react'
import { TID } from '@/shared/testing/contract'
import { useQuotes } from '@/shared/state'
import type { CartLine } from '@/shared/domain/types'
import { useCopy } from './copy'
import { Page } from './ui'

function MessageForm({ quote = false, lines = [] }: { quote?: boolean; lines?: CartLine[] }) {
  const { c, t } = useCopy()
  const { requestQuote } = useQuotes()
  const [submitted, setSubmitted] = useState('')
  return <>
    <p>{t('simulated')}</p>
    {quote && <p>{c('quoteNote')}</p>}
    <form className="form-stack" data-testid={quote ? TID.quoteForm : TID.contactForm} onSubmit={(event) => {
      event.preventDefault()
      const fields = new FormData(event.currentTarget)
      const message = String(fields.get('message') ?? '').trim()
      if (!message) return
      setSubmitted(quote ? requestQuote(lines, message).id : 'contact')
      event.currentTarget.reset()
    }}>
      {!quote && <label>{c('name')}<input name="name" required maxLength={100} /></label>}
      <label>{c('email')}<input name="email" type="email" required maxLength={160} /></label>
      <label>{c('message')}<textarea name="message" rows={5} required maxLength={1200} onChange={(event) => {
        event.target.setCustomValidity(event.target.value && !event.target.value.trim() ? t('required') : '')
      }} /></label>
      <button className="button primary" type="submit" data-testid={quote ? TID.quoteSubmit : TID.contactSubmit}>{quote ? t('requestQuote') : c('send')}</button>
      <p className="feedback" role="status" hidden={!submitted} data-testid={quote ? TID.quoteSuccess : TID.contactSuccess}>{quote ? `${c('quoteDone')} ${submitted}` : c('contactDone')}</p>
    </form>
  </>
}

export function QuoteForm({ lines }: { lines: CartLine[] }) {
  return <MessageForm quote lines={lines} />
}

export function Contact() {
  const { t } = useCopy()
  return <Page title={t('contact')}><div className="narrow"><MessageForm /></div></Page>
}
