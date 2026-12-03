/**
 * Choix du pays de l'indicatif : bouton drapeau + indicatif, liste avec recherche par nom de pays ou par
 * indicatif (« sén », « 221 », « +33 »). Le pays du visiteur et celui de la boutique sont en tête.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { DIAL, dialFor, flag } from '../client/phone'

type Props = { value: string; onChange: (cc: string) => void; locale: string; top: string[]; t: { label: string; search: string; none: string } }

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function CountryPicker({ value, onChange, locale, top, t }: Props) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)

  const countries = useMemo(() => {
    let names: Intl.DisplayNames | null = null
    try {
      names = new Intl.DisplayNames([locale === 'en' ? 'en' : 'fr'], { type: 'region' })
    } catch {
      /* navigateur ancien : code pays */
    }
    const seen = new Set<string>()
    const all = DIAL.filter(([cc]) => (seen.has(cc) ? false : (seen.add(cc), true))).map(([cc, dial]) => ({ cc, dial, name: names?.of(cc) ?? cc }))
    all.sort((a, b) => a.name.localeCompare(b.name, locale === 'en' ? 'en' : 'fr'))
    const first = top.filter((cc, i) => top.indexOf(cc) === i).map((cc) => all.find((c) => c.cc === cc)).filter((c): c is (typeof all)[number] => !!c)
    return [...first, ...all.filter((c) => !first.includes(c))]
  }, [locale, top.join(',')])

  const shown = useMemo(() => {
    const s = norm(q.trim()).replace(/^\+/, '')
    if (!s) return countries
    return countries.filter((c) => norm(c.name).includes(s) || c.dial.startsWith(s) || c.cc.toLowerCase() === s)
  }, [q, countries])

  useEffect(() => {
    if (!open) return
    setQ('')
    setActive(Math.max(0, countries.findIndex((c) => c.cc === value)))
    // Le clavier du téléphone ne s'ouvre pas tout seul : la liste reste visible en entier.
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => search.current?.focus(), 0)
    const away = (e: Event) => root.current && !root.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  useEffect(() => setActive(0), [q])
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const pick = (cc: string) => {
    onChange(cc)
    setOpen(false)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'ArrowDown') (e.preventDefault(), setActive((i) => Math.min(shown.length - 1, i + 1)))
    else if (e.key === 'ArrowUp') (e.preventDefault(), setActive((i) => Math.max(0, i - 1)))
    else if (e.key === 'Enter' && shown[active]) (e.preventDefault(), pick(shown[active]!.cc))
  }

  return (
    <div class="cc-pick" ref={root} onKeyDown={onKey}>
      <button type="button" class="input cc-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={`${t.label} : ${countries.find((c) => c.cc === value)?.name ?? value} +${dialFor(value)}`} onClick={() => setOpen((v) => !v)}>
        <span class="cc-flag" aria-hidden="true">
          {flag(value)}
        </span>
        <span>+{dialFor(value)}</span>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div class="cc-panel">
          <input ref={search} class="input cc-search" type="search" placeholder={t.search} aria-label={t.search} value={q} onInput={(e) => setQ(e.currentTarget.value)} autoComplete="off" />
          <ul class="cc-list" role="listbox" aria-label={t.label} ref={list}>
            {shown.map((c, i) => (
              <li key={c.cc} data-i={i} role="option" aria-selected={c.cc === value} class={i === active ? 'on' : undefined} onMouseEnter={() => setActive(i)} onClick={() => pick(c.cc)}>
                <span class="cc-flag" aria-hidden="true">
                  {flag(c.cc)}
                </span>
                <span class="cc-name">{c.name}</span>
                <span class="cc-dial">+{c.dial}</span>
              </li>
            ))}
            {!shown.length && <li class="cc-none">{t.none}</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
