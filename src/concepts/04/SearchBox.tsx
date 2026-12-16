'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { Search } from 'lucide-react'
import { suggest } from '@/shared/domain/search'
import { usePricing } from '@/shared/state'
import { conceptRoutes, TID } from '@/shared/testing/contract'
import { useT } from './hooks'

const R = conceptRoutes('04')
interface Option { id: string; label: string; sub: string; href: string; kind: string; image?: string; price?: string }

export function SearchBox({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, locale } = useT()
  const router = useRouter()
  const pricing = usePricing()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const [showList, setShowList] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const uid = useId()
  const listId = `${uid}-list`

  useEffect(() => { if (open) input.current?.focus() }, [open])

  const options = useMemo<Option[]>(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) return []
    const found = suggest(trimmed, 4)
    const list: Option[] = []
    found.hints.forEach(() => list.push({ id: 'code', kind: 'code', label: `${t('sugCode')} «${trimmed}»`, sub: t('sugCodeSub'), href: R.search(trimmed) }))
    found.categories.slice(0, 3).forEach((category) => list.push({
      id: `cat-${category.id}`, kind: 'category', label: category.name[locale], sub: t('sugCategory'), href: R.category(category.slug),
    }))
    found.brands.slice(0, 2).forEach((brand) => list.push({ id: `brand-${brand}`, kind: 'brand', label: brand, sub: t('sugBrand'), href: R.search(brand) }))
    found.products.forEach((product) => list.push({
      id: `p-${product.sku}`, kind: 'product', label: product.title[locale], sub: `${product.brand} · ${product.manufacturerRef}`, href: R.product(product.slug),
      image: product.images[0], price: pricing.format(pricing.unitPrice(product, 1)),
    }))
    list.push({ id: 'all', kind: 'all', label: `${t('sugAll')} «${trimmed}»`, sub: '', href: R.search(trimmed) })
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, locale])

  const expanded = showList && options.length > 0
  function go(href: string) {
    setShowList(false); setActive(-1); onClose()
    router.push(href)
  }

  return (
    <form role="search" className={`c4-search${open ? ' is-open' : ''}`} aria-label={t('search')}
      onSubmit={(event) => {
        event.preventDefault()
        const chosen = options[active]
        if (chosen) return go(chosen.href)
        if (query.trim()) go(R.search(query.trim()))
      }}>
      <label htmlFor={`${uid}-q`} className="c4-vh">{t('search')}</label>
      <Search aria-hidden="true" size={20} strokeWidth={2.5} className="c4-search-icon" />
      <input
        ref={input} id={`${uid}-q`} type="text" data-testid={TID.searchInput} autoComplete="off" spellCheck={false}
        role="combobox" aria-expanded={expanded} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? `${uid}-o${active}` : undefined}
        placeholder={t('searchPlaceholder')} value={query}
        onChange={(event) => { setQuery(event.target.value); setShowList(true); setActive(-1) }}
        onFocus={() => setShowList(true)}
        onBlur={() => setTimeout(() => setShowList(false), 120)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && options.length) { event.preventDefault(); setShowList(true); setActive((active + 1) % options.length) }
          else if (event.key === 'ArrowUp' && options.length) { event.preventDefault(); setActive((active - 1 + options.length) % options.length) }
          else if (event.key === 'Escape') { if (expanded) setShowList(false); else onClose() }
        }}
      />
      <button type="submit" className="c4-search-go"><span>{t('searchGo')}</span></button>
      {expanded && (
        <div id={listId} role="listbox" aria-label={t('sugLabel')} data-testid={TID.searchSuggestions} className="c4-sug">
          {options.map((option, index) => (
            <div key={option.id} id={`${uid}-o${index}`} role="option" aria-selected={index === active}
              data-testid={TID.searchSuggestion} data-kind={option.kind} className={`c4-sug-item${index === active ? ' is-active' : ''}`}
              onMouseDown={(event) => event.preventDefault()} onMouseEnter={() => setActive(index)} onClick={() => go(option.href)}>
              {option.image
                ? <Image src={option.image} alt="" width={96} height={96} sizes="48px" className="c4-sug-img" />
                : <span className="c4-sug-kind" aria-hidden="true">{option.kind === 'code' ? '#' : option.kind === 'all' ? '→' : option.kind === 'brand' ? 'B' : 'K'}</span>}
              <span className="c4-sug-text">
                <span className="c4-sug-label">{option.label}</span>
                {option.sub && <span className="c4-sug-sub">{option.sub}</span>}
              </span>
              {option.price && <span className="c4-sug-price">{option.price}</span>}
            </div>
          ))}
        </div>
      )}
    </form>
  )
}
