import { describe, expect, test } from 'bun:test'
import { sql as dsql } from 'drizzle-orm'
import { db } from '../src/db/client'
import { fxFactor, fxFactorToColumn, rateBetween, type Rates } from '../src/services/fx'

const r: Rates = { USD: 1, EUR: 0.9, XOF: 0.9 * 655.957, XAF: 0.9 * 655.957, NGN: 1500 }

describe('taux de change', () => {
  test('conversion entre devises', () => {
    expect(rateBetween(r, 'XOF', 'XOF')).toBe(1)
    expect(rateBetween(r, 'XOF', 'XAF')).toBe(1)
    expect(rateBetween(r, 'EUR', 'XOF')).toBeCloseTo(655.957, 3)
    expect(2700 * rateBetween(r, 'NGN', 'XOF')).toBeCloseTo(1062.65, 1)
    // Devise inconnue : pas de conversion plutôt qu'un montant faux à zéro.
    expect(rateBetween(r, 'ABC', 'XOF')).toBe(1)
  })

  test('sommes SQL ramenées dans la devise de la boutique (taux figé prioritaire)', async () => {
    const rows = await db.execute<{ total: number }>(dsql`
      select sum(o.total * ${fxFactor('o', 'XOF', r)})::float as total
      from (values (1000::numeric, 'XOF'::text, null::numeric), (2700, 'NGN', null), (2700, 'NGN', 0.5)) as o(total, currency, fx_rate)`)
    expect(Number([...rows][0]!.total)).toBeCloseTo(1000 + 1062.65 + 1350, 0)
  })

  test('vers une devise par ligne (super admin)', async () => {
    const rows = await db.execute<{ v: number }>(dsql`
      select (o.total * ${fxFactorToColumn('o', 's.currency', r)})::float as v
      from (values (2700::numeric, 'NGN'::text, null::numeric, 'XOF'::text), (500, 'XOF', null, 'XOF')) as o(total, currency, fx_rate, cur)
      join (values ('XOF'::text)) as s(currency) on s.currency = o.cur`)
    expect([...rows].map((x) => Math.round(Number(x.v)))).toEqual([1063, 500])
  })
})
