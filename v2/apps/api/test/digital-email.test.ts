import { describe, expect, test } from 'bun:test'
import { customerDigitalEmail, type EmailOrder } from '../src/services/order-emails'

const base = {
  storeName: 'Boutique', color: '#f59e0b', orderNumber: 'ZR-1', customerName: 'Awa Koné', customerPhone: '+22961000000', customerEmail: 'awa@test.dev', city: null, address: null, note: null,
  items: [{ name: 'Groupe privé', variant: null, quantity: 1, total: 3000, image: null, role: 'main', bundle: null }],
  subtotal: 3000, discount: 0, shippingFee: 0, total: 3000, currency: 'XOF', cod: false, digital: true, paymentLabel: 'MTN Mobile Money',
  support: { phone: null, email: null }, trackUrl: 'https://b.test/o/x', etaLabel: null, lang: 'fr',
} as unknown as EmailOrder

describe('email d’accès digital', () => {
  test('contenu du vendeur, boutons stylés pour les messageries, téléchargement', () => {
    const m = customerDigitalEmail({
      ...base,
      accessUrl: 'https://b.test/o/x',
      accessMinutes: 5,
      linkDays: 30,
      delivery: [
        { name: 'Groupe privé', url: null, external: false, content: '<p>Bienvenue</p><p class="dl-btn-row"><a class="dl-btn dl-btn-wa" href="https://chat.whatsapp.com/abc" target="_blank" rel="noopener noreferrer nofollow">Rejoindre</a></p>' },
        { name: 'Guide', url: 'https://app.test/api/v1/orders/t/file/p?exp=1&sig=s', external: false, content: null },
      ],
    })
    expect(m.html).toContain('Bienvenue')
    expect(m.html).toMatch(/<a [^>]*class="dl-btn dl-btn-wa"[^>]*style="background:#16a34a/)
    expect(m.html).toContain('Télécharger')
    expect(m.html).toContain('30 jours')
    expect(m.html).toContain('5 minutes')
  })
})
