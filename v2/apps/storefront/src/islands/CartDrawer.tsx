/**
 * Panier flottant : bouton avec le nombre d'articles, volet avec les lignes (prix réels relus par l'API),
 * quantités, retrait, et « Commander » qui ouvre le formulaire de la boutique avec tout le panier.
 */
import { useEffect, useState } from 'preact/hooks'
import { cartCount, readCart, removeFromCart, setCartQuantity, type CartLine } from '../client/cart'
import { api } from '../client/http'
import { money, roundMoney } from '../lib/format'
import type { CartStrings } from '../lib/i18n'

/** shopUrl: the store's product list. Given on product pages (link back); absent on the list itself (just closes). */
export default function CartDrawer({ storeId, slug, locale, productBase, t, currency: wanted, shopUrl, inline = false, mode = 'top', pageHref }: {
  storeId: string
  slug: string
  locale: string
  productBase: string
  t: CartStrings
  currency?: string | null
  shopUrl?: string
  /** Full cart page (store site): always open, in the page, no floating button. */
  inline?: boolean
  /**
   * top: pill in the top right corner (stores without a site). header: the site's top bar holds the cart
   * ([data-cart-open], [data-cart-count]), no button of its own. floating: round button in the bottom right corner.
   */
  mode?: 'top' | 'header' | 'floating'
  /** The seller wants the cart page instead of the panel (floating button). */
  pageHref?: string
}) {
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState(inline)
  const [bump, setBump] = useState(0)
  const [lines, setLines] = useState<CartLine[] | null>(null)

  const load = async () => {
    const items = readCart(storeId)
    if (!items.length) return setLines([])
    let r = await api<CartLine[]>('/cart/lines', { body: { storeSlug: slug, ...(wanted ? { currency: wanted } : {}), items } })
    // One currency for the whole cart: when a product cannot be sold in the wanted one, all lines in the store's
    // currency (never a total adding euros and francs).
    if (wanted && r.ok && r.data && new Set(r.data.filter((l) => l.available).map((l) => l.currency)).size > 1) r = await api<CartLine[]>('/cart/lines', { body: { storeSlug: slug, items } })
    setLines(r.ok && r.data ? r.data : [])
  }

  useEffect(() => {
    setCount(cartCount(storeId))
    const onChange = (e: Event) => {
      if ((e as CustomEvent).detail?.storeId !== storeId) return
      setCount(cartCount(storeId))
      if ((e as CustomEvent).detail?.open) setOpen(true)
      else setBump(Date.now())
      void load()
    }
    window.addEventListener('sf-cart', onChange)
    return () => window.removeEventListener('sf-cart', onChange)
  }, [])
  // The site's top bar shows the count and opens this panel.
  useEffect(() => {
    if (mode !== 'header' || inline) return
    for (const el of document.querySelectorAll<HTMLElement>('[data-cart-count]')) {
      el.textContent = String(count)
      el.hidden = !count
    }
    for (const el of document.querySelectorAll<HTMLElement>('.sx-cart')) {
      el.setAttribute('aria-label', `${t.open} (${count})`)
      if (bump) {
        el.classList.remove('bump')
        void el.offsetWidth
        el.classList.add('bump')
      }
    }
  }, [count, bump])
  useEffect(() => {
    if (mode !== 'header' || inline) return
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('[data-cart-open]')
      if (!a || e.metaKey || e.ctrlKey) return
      e.preventDefault()
      setOpen(true)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  // No page scroll behind the open panel.
  useEffect(() => {
    if (inline || !open) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = prev
    }
  }, [open])
  useEffect(() => {
    if (open) void load()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    if (open) document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [open])

  if (!inline && !open && (mode === 'header' || !count)) return null
  const ok = (lines ?? []).filter((l) => l.available)
  const currency = ok[0]?.currency ?? 'XOF'
  const total = roundMoney(ok.reduce((s, l) => s + (l.total ?? 0), 0), currency)
  // Le formulaire s'ouvre sur le premier produit du panier ; les autres y sont ajoutés.
  const first = ok[0]
  // The cart fell back to the store currency: the order page opens in it too, so every line goes in the order.
  const checkoutUrl = first ? `${productBase}${first.productId}?panier=1${wanted && first.currency && first.currency !== wanted ? `&devise=${first.currency}` : ''}#commander` : null

  const body = (
    <>

            {lines == null ? (
              <p class="muted cart-pad">…</p>
            ) : !lines.length ? (
              <p class="muted cart-pad">{t.empty}</p>
            ) : (
              <ul class="cart-lines">
                {lines.map((l) => (
                  <li key={`${l.productId}-${l.variantId}`} class={l.available ? '' : 'cart-off'}>
                    {l.image ? <img src={l.image} alt="" width="56" height="56" loading="lazy" /> : <span class="cart-ph" />}
                    <div class="cart-info">
                      <p class="cart-name">{l.name ?? '…'}</p>
                      {l.variantName && <p class="muted cart-small">{l.variantName}</p>}
                      {l.available ? (
                        <div class="cart-qty">
                          {l.type === 'physical' && (
                            <>
                              <button type="button" onClick={() => setCartQuantity(storeId, l.productId, l.variantId, (l.quantity ?? 1) - 1)} aria-label="-">
                                −
                              </button>
                              <span>{l.quantity}</span>
                              <button type="button" onClick={() => setCartQuantity(storeId, l.productId, l.variantId, (l.quantity ?? 1) + 1)} aria-label="+">
                                +
                              </button>
                            </>
                          )}
                          <strong>{money(l.total ?? 0, l.currency ?? currency, locale)}</strong>
                        </div>
                      ) : (
                        <p class="cart-small cart-warn">{l.outOfStock ? t.soldOut : t.unavailable}</p>
                      )}
                    </div>
                    <button type="button" class="cart-rm" onClick={() => removeFromCart(storeId, l.productId, l.variantId)} aria-label={`${t.remove} : ${l.name ?? ''}`} title={t.remove}>
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {ok.length > 0 && checkoutUrl && (
              <footer class="cart-foot">
                <p>
                  <span>{t.total}</span>
                  <strong>{money(total, currency, locale)}</strong>
                </p>
                <a class="btn btn-block cart-go" href={checkoutUrl}>
                  {t.checkout}
                </a>
                {shopUrl ? (
                  <a class="btn btn-block btn-ghost cart-more" href={shopUrl}>
                    {t.keepShopping}
                  </a>
                ) : (
                  <button type="button" class="btn btn-block btn-ghost cart-more" onClick={() => setOpen(false)}>
                    {t.keepShopping}
                  </button>
                )}
              </footer>
            )}
    </>
  )
  if (inline) return <div class="cart-page" aria-label={t.title}>{body}</div>

  return (
    <>
      {mode !== 'header' && count > 0 && (
      <button type="button" key={bump} class={`cart-pill${mode === 'floating' ? ' cart-fab' : ''}${bump ? ' bump' : ''}`} onClick={() => (pageHref ? location.assign(pageHref) : setOpen(true))} aria-label={`${t.open} (${count})`}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="8" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22 6H5.1" />
        </svg>
        <span class="cart-count">{count}</span>
      </button>
      )}
      {open && (
        <div class="cart-back" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div class="cart-drawer" role="dialog" aria-modal="true" aria-label={t.title}>
            <header class="cart-head">
              <h2>
                {t.title}
                {count > 0 && <span class="cart-head-n">{count}</span>}
              </h2>
              <button type="button" class="cart-x" onClick={() => setOpen(false)} aria-label={t.close}>
                ×
              </button>
            </header>
            {body}
          </div>
        </div>
      )}
    </>
  )
}
