'use client'

import { useId, useRef, useState } from 'react'
import { BRAND } from '@/shared/config/brand'
import { COMMERCE } from '@/shared/i18n'
import { TID } from '@/shared/testing/contract'
import { useT } from './hooks'

export function ContactView() {
  const { t, locale } = useT()
  const uid = useId()
  const [values, setValues] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<Partial<typeof values>>({})
  const [sent, setSent] = useState(false)
  const first = useRef<HTMLInputElement>(null)
  const set = (key: keyof typeof values) => (event: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: event.target.value }))

  return (
    <div className="c4-wrap c4-contact">
      <h1 className="c4-h1">{COMMERCE.contact[locale]}</h1>
      <div className="c4-contact-grid">
        <address className="c4-contact-card">
          <h2 className="c4-h3">{BRAND.name}</h2>
          <p>{locale === 'el' ? BRAND.city : BRAND.cityEn}, {locale === 'el' ? BRAND.region : BRAND.regionEn}</p>
          <p><a href={`tel:+302351000000`}>{BRAND.phone}</a></p>
          <p><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></p>
          <p className="c4-small">{t('contactNote')}</p>
        </address>
        {sent ? (
          <div className="c4-notice is-ok" data-testid={TID.contactSuccess} role="status"><p><b>{t('contactDone')}</b></p><p>{COMMERCE.simulated[locale]}</p></div>
        ) : (
          <form className="c4-form" data-testid={TID.contactForm} noValidate onSubmit={(event) => {
            event.preventDefault()
            const next: typeof errors = {}
            if (!values.name.trim()) next.name = COMMERCE.required[locale]
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = COMMERCE.email[locale]
            if (!values.message.trim()) next.message = COMMERCE.required[locale]
            setErrors(next)
            if (Object.keys(next).length) return
            setSent(true)
          }}>
            <p className="c4-form-lead">{COMMERCE.simulated[locale]}</p>
            {([['name', 'name', 'text'], ['email', 'email', 'email']] as const).map(([key, label, type]) => (
              <div className="c4-field" key={key}>
                <label htmlFor={`${uid}-${key}`}>{t(label)}</label>
                <input ref={key === 'name' ? first : undefined} id={`${uid}-${key}`} name={key} type={type} autoComplete={key === 'name' ? 'name' : 'email'} value={values[key]} onChange={set(key)}
                  aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `${uid}-${key}-e` : undefined} />
                {errors[key] && <p className="c4-err" id={`${uid}-${key}-e`}>{errors[key]}</p>}
              </div>
            ))}
            <div className="c4-field">
              <label htmlFor={`${uid}-message`}>{t('message')}</label>
              <textarea id={`${uid}-message`} name="message" rows={6} value={values.message} onChange={set('message')}
                aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? `${uid}-message-e` : undefined} />
              {errors.message && <p className="c4-err" id={`${uid}-message-e`}>{errors.message}</p>}
            </div>
            <button type="submit" className="c4-btn c4-btn-red c4-btn-lg" data-testid={TID.contactSubmit}><span>{t('send')}</span></button>
          </form>
        )}
      </div>
    </div>
  )
}
