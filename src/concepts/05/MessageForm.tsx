'use client'

import { useId, useState, type FormEvent } from 'react'
import type { CartLine } from '@/shared/domain/types'
import { useQuotes } from '@/shared/state'
import { TID } from '@/shared/testing/contract'
import { PageTitle, useCopy } from './core'

export function MessageForm({ quoteLines }: { quoteLines?: CartLine[] }) {
  const { t, w } = useCopy()
  const { requestQuote } = useQuotes()
  const [success, setSuccess] = useState('')
  const [errors, setErrors] = useState<Partial<Record<'email' | 'name' | 'message', string>>>({})
  const quote = quoteLines !== undefined
  const id = useId()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSuccess('')
    const data = new FormData(event.currentTarget)
    const value = (key: string) => String(data.get(key) ?? '').trim()
    const issues: typeof errors = {}
    if (!quote && !value('name')) issues.name = t('required')
    if (!value('email')) issues.email = t('required')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) issues.email = t('email')
    if (!value('message')) issues.message = t('required')
    setErrors(issues)
    const first = Object.keys(issues)[0]
    if (first) { (event.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus(); return }
    if (quote) setSuccess(w('quoteSuccess') + ' ' + requestQuote(quoteLines, value('message')).id)
    else setSuccess(w('contactSuccess'))
    event.currentTarget.reset()
  }

  const field = (name: 'name' | 'email' | 'message') => ({
    name, id: id + name, required: true, 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? id + name + '-error' : undefined,
  })
  const error = (name: 'name' | 'email' | 'message') => errors[name] && <small className="error" id={id + name + '-error'}>{errors[name]}</small>

  return <form className="message-form" data-testid={quote ? TID.quoteForm : TID.contactForm} onSubmit={submit} noValidate>
    <p>{t('simulated')}</p>
    {!quote && <label>{w('contactName')}<input {...field('name')} maxLength={120} />{error('name')}</label>}
    <label>{w('email')}<input {...field('email')} type="email" placeholder="demo@example.test" maxLength={160} />{error('email')}</label>
    <label>{w('message')}<textarea {...field('message')} rows={4} maxLength={800} />{error('message')}</label>
    <button className="button accent" type="submit" data-testid={quote ? TID.quoteSubmit : TID.contactSubmit}>{w(quote ? 'quote' : 'send')}</button>
    {success && <p role="status" className="feedback" data-testid={quote ? TID.quoteSuccess : TID.contactSuccess}>{success}</p>}
  </form>
}

export default function Contact() {
  const { t, w } = useCopy()
  return <><PageTitle title={t('contact')}><p>{w('contactLead')}</p></PageTitle><div className="form-panel"><MessageForm /></div></>
}
