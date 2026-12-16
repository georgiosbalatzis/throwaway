'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { assetPath } from '@/shared/config/paths'
import { CATEGORIES } from '@/shared/data/categories'
import { PRODUCTS } from '@/shared/data/catalog'
import { DEMO_PRO_ACCOUNT } from '@/shared/data/pro-account'
import { shippingOptions } from '@/shared/data/shipping'
import { useAuth, useConceptPreview, usePricing } from '@/shared/state'
import { formatDate, formatNumber } from '@/shared/i18n'
import { CommandSearch } from './Shell'
import { OrderPad } from './QuickOrder'
import { categoryIcons, Icon, previewHref, routes, StoreLink, useCopy, VehiclePicker } from './core'

export default function Home() {
  const { locale, w, t } = useCopy()
  const { loginAsDemoPro, isPro } = useAuth()
  const { unitPrice, format, context } = usePricing()
  const preview = useConceptPreview()
  const router = useRouter()
  return <div className="home">
    <section className="hero">
      <div className="hero-copy"><h1>{w('hero')}</h1><p>{w('heroLead')}</p>
        <CommandSearch /><small>{w('searchHelp')}</small>
        {isPro ? <StoreLink href={routes.account} className="button">{w('workspace')} <Icon name="arrow" /></StoreLink>
          : <button className="button accent" type="button" onClick={() => { loginAsDemoPro(); router.push(previewHref(routes.account, preview)) }}>{w('enter')} <Icon name="arrow" /></button>}
      </div>
      <OrderPad mini />
    </section>
    <section className="home-work block">
      <div className="section-lead"><h2>{w('workflow')}</h2><p>{w('workflowLead')}</p></div>
      <div className="workspace-extract">
        <div><header><h3>{w('orders')}</h3><span>{w('example')}</span></header>
          {DEMO_PRO_ACCOUNT.previousOrders.slice(0, 3).map((order) => <div className="extract-row" key={order.id}><strong>{order.id}</strong><small>{formatDate(order.date, locale)}</small><span>{w(order.status)}</span></div>)}
          <StoreLink className="text-link" href={routes.account + (isPro ? '#orders' : '')}>{w('orders')} <Icon name="arrow" /></StoreLink>
        </div>
        <div><header><h3>{w('lists')}</h3><span>{w('example')}</span></header>
          {DEMO_PRO_ACCOUNT.savedLists.map((list) => <div className="extract-row" key={list.id}><strong>{list.name[locale]}</strong><small>{list.lines.length} {w('lines')}</small></div>)}
          <StoreLink className="text-link" href={routes.account + (isPro ? '#lists' : '')}>{w('lists')} <Icon name="arrow" /></StoreLink>
        </div>
      </div>
    </section>
    <section className="block">
      <div className="section-lead"><h2>{w('assortment')}</h2><span>{t(context.vatMode === 'incl' ? 'vatIncl' : 'vatExcl')}</span></div>
      <div className="category-index">
        {CATEGORIES.map((category) => {
          const items = PRODUCTS.filter(({ categoryId }) => categoryId === category.id)
          return <StoreLink href={routes.category(category.slug)} key={category.id}>
            <span className="category-symbol"><Icon name={categoryIcons[category.id] ?? 'box'} /></span><strong>{category.name[locale]}</strong>
            <small>{formatNumber(items.length, locale)} {w('count')}</small>
            <span>{w('from')} {format(Math.min(...items.map((item) => unitPrice(item))))}</span><Icon name="arrow" />
          </StoreLink>
        })}
      </div>
    </section>
    <section className="fitment block" id="vehicle">
      <div className="section-lead"><h2>{t('chooseVehicle')}</h2><p>{w('vehicleLead')}</p></div><VehiclePicker browse />
    </section>
    <section className="logistics block">
      <div className="warehouse-photo"><Image src={assetPath('/images/concepts/05/pallet-prep.webp')} alt="" fill preload fetchPriority="high" sizes="(max-width: 739px) 93.5vw, (max-width: 1279px) 43vw, (max-width: 1599px) 39vw, 615px" /></div>
      <div><h2>{w('logistics')}</h2><p>{w('illustrative')}</p>
        <dl>{shippingOptions('GR', true).slice(0, 3).map((entry) => <div key={entry.id}><dt>{entry.name[locale]}</dt><dd>{entry.estimate[locale]}</dd></div>)}</dl>
        <StoreLink href={routes.contact} className="text-link">{t('contact')} <Icon name="arrow" /></StoreLink>
      </div>
    </section>
  </div>
}
