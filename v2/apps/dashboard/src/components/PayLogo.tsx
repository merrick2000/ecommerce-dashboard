import { cx } from '@/components/ui'

/** Official marks, served from /pay-logos (provider favicons and simple-icons, CC0). */
const FILES: Record<string, string> = {
  feexpay: 'png',
  fedapay: 'png',
  paydunya: 'png',
  pawapay: 'png',
  chariow: 'png',
  flutterwave: 'png',
  stripe: 'svg',
  paypal: 'svg',
  whop: 'png',
  dodo: 'svg',
  paystack: 'svg',
}

/** Payment provider logo on a white tile (readable in dark mode too). */
export function PayLogo({ id, name, size = 'md', className }: { id: string; name: string; size?: 'sm' | 'md'; className?: string }) {
  const box = size === 'sm' ? 'size-8 rounded-lg' : 'size-10 rounded-xl'
  const img = size === 'sm' ? 'size-5' : 'size-6'
  const ext = FILES[id]
  return (
    <span className={cx('grid shrink-0 place-items-center border border-line bg-white shadow-xs', box, className)} aria-hidden>
      {id === 'orchestrator' ? (
        <svg viewBox="0 0 32 32" className={img}>
          <rect width="32" height="32" rx="9" fill="#f59e0b" />
          <path d="M10.5 10.5h11l-11 11h11" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : ext ? (
        <img src={`/pay-logos/${id}.${ext}`} alt="" className={cx(img, 'object-contain')} loading="lazy" decoding="async" />
      ) : (
        <span className="text-[13px] font-bold text-stone-700">{name.charAt(0)}</span>
      )}
    </span>
  )
}
