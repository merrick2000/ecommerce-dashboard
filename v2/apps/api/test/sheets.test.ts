import { afterAll, beforeAll, describe, expect, mock, test } from 'bun:test'
import { and, eq } from 'drizzle-orm'
import { parseSheetStatus, sheetColumns, statusPath } from '@zuri/shared/sheets'
import { db } from '../src/db/client'
import { orderEvents, orders, sheetConnections, users } from '../src/db/schema'
import { encrypt } from '../src/lib/crypto'
import { syncSheet } from '../src/services/sheets/sync'
import { Client } from './helpers'

/** Google Sheets sync of orders, against an in-memory Google (tokens, Drive, Sheets values). */
const realFetch = globalThis.fetch
const google = {
  version: 1,
  files: new Map<string, { title: string; tabs: Map<string, string[][]> }>(),
  revoked: 0,
  batches: [] as Record<string, any>[][],
}
const tabOf = (range: string) => {
  const m = /^'((?:[^']|'')+)'(?:!([A-Z]+)(\d+)(?::[A-Z]+\d+)?)?$/.exec(range)!
  const col = m[2] ? [...m[2]].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1 : 0
  return { tab: m[1]!.replace(/''/g, "'"), row: m[3] ? Number(m[3]) - 1 : 0, col }
}
function fakeGoogle(url: string, init?: RequestInit): Response {
  const u = new URL(url)
  const body = init?.body && typeof init.body === 'string' && init.body.startsWith('{') ? JSON.parse(init.body) : null
  if (u.host === 'oauth2.googleapis.com' && u.pathname === '/token') return Response.json({ access_token: 'at-1', expires_in: 3600 })
  if (u.host === 'oauth2.googleapis.com' && u.pathname === '/revoke') {
    google.revoked++
    return new Response('')
  }
  if (u.host === 'openidconnect.googleapis.com') return Response.json({ email: 'closers@gmail.com' })
  if (u.host === 'www.googleapis.com' && u.pathname === '/drive/v3/files' && init?.method === 'POST') {
    const id = `sheet${google.files.size + 1}xxxxxxxxxxxxxxxxxxxx`
    google.files.set(id, { title: body.name, tabs: new Map([['Feuille 1', []]]) })
    google.version++
    return Response.json({ id })
  }
  if (u.host === 'www.googleapis.com' && u.pathname.startsWith('/drive/v3/files/')) {
    const f = google.files.get(decodeURIComponent(u.pathname.split('/').pop()!))
    return f ? Response.json({ modifiedTime: `v${google.version}`, trashed: false, name: f.title }) : Response.json({ error: { message: 'File not found' } }, { status: 404 })
  }
  if (u.host !== 'sheets.googleapis.com') return Response.json({ error: { message: `unexpected ${url}` } }, { status: 500 })
  const path = decodeURIComponent(u.pathname.replace('/v4/spreadsheets', ''))
  if (path === '' && init?.method === 'POST') {
    const id = `sheet${google.files.size + 1}xxxxxxxxxxxxxxxxxxxx`
    google.files.set(id, { title: body.properties.title, tabs: new Map([[body.sheets[0].properties.title, []]]) })
    google.version++
    return Response.json({ spreadsheetId: id, spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${id}/edit`, sheets: [{ properties: { sheetId: 0, title: body.sheets[0].properties.title } }] })
  }
  const [, id, rest = ''] = /^\/([^/:]+)(.*)$/.exec(path)!
  const file = google.files.get(id!)
  if (!file) return Response.json({ error: { message: 'Requested entity was not found.' } }, { status: 404 })
  if (rest === '') return Response.json({ properties: { title: file.title }, spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${id}/edit`, sheets: [...file.tabs.keys()].map((title, i) => ({ properties: { sheetId: i, title }, protectedRanges: [] })) })
  if (rest === ':batchUpdate') {
    google.batches.push(body.requests)
    for (const r of body.requests) {
      if (r.addSheet) file.tabs.set(r.addSheet.properties.title, [])
      const ren = r.updateSheetProperties?.properties
      if (ren?.title) {
        const name = [...file.tabs.keys()][ren.sheetId]!
        const grid = file.tabs.get(name)!
        file.tabs.delete(name)
        file.tabs.set(ren.title, grid)
      }
    }
    google.version++
    return Response.json({ replies: body.requests.map((r: { addSheet?: unknown }) => (r.addSheet ? { addSheet: { properties: { sheetId: file.tabs.size - 1 } } } : {})) })
  }
  if (rest === '/values:batchUpdate') {
    for (const d of body.data) {
      const { tab, row, col } = tabOf(d.range)
      const grid = file.tabs.get(tab)!
      d.values.forEach((line: string[], i: number) => {
        const r = (grid[row + i] ??= [])
        line.forEach((v, j) => (r[col + j] = v))
      })
    }
    google.version++
    return Response.json({})
  }
  if (rest.startsWith('/values/') && rest.endsWith(':append')) {
    const { tab } = tabOf(rest.slice(8, -7))
    const grid = file.tabs.get(tab)!
    const start = grid.length + 1
    grid.push(...body.values.map((l: string[]) => [...l]))
    google.version++
    return Response.json({ updates: { updatedRange: `'${tab}'!A${start}:X${grid.length}` } })
  }
  if (rest.startsWith('/values/')) {
    const { tab } = tabOf(rest.slice(8))
    const grid = file.tabs.get(tab) ?? []
    return Response.json({ values: grid.map((r) => Array.from({ length: r.length }, (_, i) => r[i] ?? '')) })
  }
  return Response.json({ error: { message: `unhandled ${rest}` } }, { status: 500 })
}

beforeAll(() => {
  globalThis.fetch = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    if (/googleapis\.com/.test(url)) return fakeGoogle(url, init)
    return realFetch(input as RequestInfo, init)
  }) as unknown as typeof fetch
})
afterAll(() => {
  globalThis.fetch = realFetch
})

/** A closer edits a cell of an order's row (column found by its header), like in Google Sheets. */
function edit(sheetId: string, orderNumber: string, header: string, value: string) {
  const grid = google.files.get(sheetId)!.tabs.get('Commandes Zuri')!
  const col = grid[0]!.indexOf(header)
  const row = grid.find((r) => r[0] === orderNumber)!
  row[col] = value
  google.version++
}

describe('statuts saisis dans le sheet', () => {
  test('libellés, accents, codes ; chemin pour sauter des étapes', () => {
    expect(parseSheetStatus('Confirmée')).toBe('confirmed')
    expect(parseSheetStatus('confirmee')).toBe('confirmed')
    expect(parseSheetStatus(' LIVRÉE ')).toBe('delivered')
    expect(parseSheetStatus('Delivered')).toBe('delivered')
    expect(parseSheetStatus('peut-être')).toBeNull()
    expect(statusPath('new', 'delivered')).toEqual(['confirmed', 'shipped', 'delivered'])
    expect(statusPath('delivered', 'new')).toBeNull()
    expect(statusPath('unreachable', 'unreachable')).toEqual([])
  })
  test('colonnes : obligatoires toujours là, synchro en dernier', () => {
    const cols = sheetColumns([{ key: 'sync', on: false, header: 'S', editable: true }, { key: 'orderNumber', on: false, header: 'N', editable: true }])
    expect(cols.at(-1)!.key).toBe('sync')
    expect(cols.find((c) => c.key === 'orderNumber')).toMatchObject({ on: true, editable: false })
    expect(cols.find((c) => c.key === 'status')!.on).toBe(false)
  })
})

describe('synchro Google Sheets des commandes', () => {
  const owner = new Client()
  const visitor = new Client()
  let storeId = ''
  let productId = ''

  test('création du sheet, commandes écrites, changements du closer appliqués', async () => {
    await db.insert(users).values({ email: 'sheets@test.dev', name: 'Sheets', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'sheets@test.dev', password: 'motdepasse-solide' })
    storeId = (await owner.post('/api/stores', { name: 'Sheets Shop', slug: 'sheets-shop', currency: 'XOF' })).body.id
    productId = (await owner.post(`/api/stores/${storeId}/products`, { type: 'physical', name: 'Sac', isActive: true, price: 8000 })).body.id

    expect((await owner.get(`/api/stores/${storeId}/sheets`)).body.connected).toBe(false)
    // Google account connected (the consent itself happens at Google).
    await db.insert(sheetConnections).values({ storeId, refreshTokenEnc: encrypt('rt-1'), googleEmail: 'closers@gmail.com', createdAt: new Date(Date.now() - 60_000) })

    const created = await owner.post(`/api/stores/${storeId}/sheets/create`, { name: 'Commandes Sheets Shop' })
    expect(created.status).toBe(200)
    const conn = (await db.select().from(sheetConnections).where(eq(sheetConnections.storeId, storeId)))[0]!
    const sheetId = conn.spreadsheetId!
    const grid = () => google.files.get(sheetId)!.tabs.get('Commandes Zuri')!
    expect(grid()[0]).toEqual(['N° commande', 'Date', 'Statut', 'Appels', 'Note', 'Client', 'Téléphone', 'Ville', 'Adresse', 'Produits', 'Quantité', 'Total', 'Livreur', 'Synchro'])

    // A cash on delivery order arrives: written at the next sync, at the bottom.
    const o = await visitor.post('/api/v1/orders', { storeSlug: 'sheets-shop', productId, customerName: 'Awa', customerPhone: '+22997000001', city: 'Cotonou', quantity: 2 })
    expect(o.status).toBe(201)
    const number = o.body.order.orderNumber as string
    expect((await syncSheet(storeId))!.appended).toBe(1)
    const row = grid().find((r) => r[0] === number)!
    expect(row[2]).toBe('Nouvelle')
    expect(row[5]).toBe('Awa')
    expect(row[9]).toBe('Sac x2')
    expect(row[11]).toBe('16000')
    expect(row[13]).toBe('OK')
    // The added row gets a plain format and the status dropdown (not the header's look).
    const fmt = google.batches.at(-1)!
    expect(fmt.some((r) => r.repeatCell?.range.startRowIndex === 1 && r.repeatCell?.range.endRowIndex === 2)).toBe(true)
    expect(fmt.find((r) => r.setDataValidation)?.setDataValidation.range).toMatchObject({ startRowIndex: 1, endRowIndex: 2, startColumnIndex: 2, endColumnIndex: 3 })

    // Our own write is read back once (a closer may have typed meanwhile), then nothing changed: not read at all.
    expect((await syncSheet(storeId))!.applied).toBe(0)
    expect((await syncSheet(storeId))!.read).toBe(false)

    // The closer jumps from New to Shipped, adds a note, a courier and fixes the city.
    edit(sheetId, number, 'Statut', 'Expédiée')
    edit(sheetId, number, 'Note', 'Client OK pour demain matin')
    edit(sheetId, number, 'Livreur', 'Moussa')
    edit(sheetId, number, 'Ville', 'Porto-Novo')
    const r1 = (await syncSheet(storeId))!
    expect(r1.applied).toBe(1)
    const [after] = await db.select().from(orders).where(eq(orders.orderNumber, number))
    expect(after).toMatchObject({ fulfillmentStatus: 'shipped', courier: 'Moussa', city: 'Porto-Novo' })
    const events = await db.select().from(orderEvents).where(eq(orderEvents.orderId, after!.id))
    expect(events.filter((e) => e.type === 'status').map((e) => e.message)).toEqual(['Google Sheets : Nouvelle → Confirmée', 'Google Sheets : Confirmée → Expédiée'])
    expect(events.some((e) => e.type === 'note' && e.message === 'Client OK pour demain matin')).toBe(true)
    expect(grid().find((r) => r[0] === number)![2]).toBe('Expédiée')

    // Delivered from the dashboard: the sheet follows (cash collected on delivery).
    expect((await owner.post(`/api/stores/${storeId}/orders/${after!.id}/status`, { fulfillmentStatus: 'delivered' })).status).toBe(200)
    await syncSheet(storeId)
    expect(grid().find((r) => r[0] === number)![2]).toBe('Livrée')

    // Rows sorted by the closers: still found by order number.
    const o2 = await visitor.post('/api/v1/orders', { storeSlug: 'sheets-shop', productId, customerName: 'Koffi', customerPhone: '+22997000002', city: 'Abomey' })
    await syncSheet(storeId)
    const g = grid()
    g.splice(1, g.length - 1, ...g.slice(1).reverse())
    google.version++
    edit(sheetId, o2.body.order.orderNumber, 'Statut', 'Injoignable')
    await syncSheet(storeId)
    const [k] = await db.select().from(orders).where(eq(orders.orderNumber, o2.body.order.orderNumber))
    expect(k).toMatchObject({ fulfillmentStatus: 'unreachable', callAttempts: 1 })
    expect(grid().find((r) => r[0] === o2.body.order.orderNumber)![3]).toBe('1')
  }, 30_000)

  test('statut inconnu ou passage impossible : rien n’est changé, la ligne le dit', async () => {
    const conn = (await db.select().from(sheetConnections).where(eq(sheetConnections.storeId, storeId)))[0]!
    const grid = () => google.files.get(conn.spreadsheetId!)!.tabs.get('Commandes Zuri')!
    const delivered = grid().find((r) => r[2] === 'Livrée')!
    edit(conn.spreadsheetId!, delivered[0]!, 'Statut', 'Nouvelle')
    const unreachable = grid().find((r) => r[2] === 'Injoignable')!
    edit(conn.spreadsheetId!, unreachable[0]!, 'Statut', 'peut-être')
    const r = (await syncSheet(storeId))!
    expect(r.errors).toBe(2)
    expect(grid().find((x) => x[0] === delivered[0])![13]).toBe('Passage « Livrée » → « Nouvelle » impossible')
    expect(grid().find((x) => x[0] === delivered[0])![2]).toBe('Livrée')
    expect(grid().find((x) => x[0] === unreachable[0])![13]).toBe('Statut inconnu « peut-être »')
    const [still] = await db.select().from(orders).where(and(eq(orders.storeId, storeId), eq(orders.orderNumber, unreachable[0]!)))
    expect(still!.fulfillmentStatus).toBe('unreachable')
    const status = (await owner.get(`/api/stores/${storeId}/sheets`)).body
    expect(status.lastErrors.length).toBe(2)
  }, 20_000)

  test('colonnes choisies, accès perdu puis déconnexion', async () => {
    const s = (await owner.get(`/api/stores/${storeId}/sheets`)).body
    // A closer added their own column and typed in it: it must survive the new layout, on the same order.
    const conn0 = (await db.select().from(sheetConnections).where(eq(sheetConnections.storeId, storeId)))[0]!
    const g0 = google.files.get(conn0.spreadsheetId!)!.tabs.get('Commandes Zuri')!
    const width0 = g0[0]!.length
    g0[0]![width0] = 'Rappel closer'
    g0[1]![width0] = 'Rappeler à 18h'
    const tagged = g0[1]![0]!
    google.version++
    const columns = s.settings.columns.map((c: { key: string; on: boolean }) => (c.key === 'products' ? { ...c, on: false } : c.key === 'total' ? { ...c, header: 'Montant' } : c))
    expect((await owner.put(`/api/stores/${storeId}/sheets/settings`, { columns, codOnly: true, since: null })).status).toBe(200)
    const conn = (await db.select().from(sheetConnections).where(eq(sheetConnections.storeId, storeId)))[0]!
    const header = google.files.get(conn.spreadsheetId!)!.tabs.get('Commandes Zuri')![0]!
    expect(header).toContain('Montant')
    expect(header).not.toContain('Produits')
    const g1 = google.files.get(conn.spreadsheetId!)!.tabs.get('Commandes Zuri')!
    const at = header.indexOf('Rappel closer')
    expect(at).toBe(header.indexOf('Synchro') + 1)
    expect(g1.find((r) => r[0] === tagged)![at]).toBe('Rappeler à 18h')
    expect(g1.find((r) => r[0] === tagged)![header.indexOf('Montant')]).toMatch(/^\d+$/)

    // Duplicate header: refused.
    const dup = s.settings.columns.map((c: { key: string }) => (c.key === 'city' ? { ...c, header: 'Client' } : c))
    expect((await owner.put(`/api/stores/${storeId}/sheets/settings`, { columns: dup, codOnly: true, since: null })).status).toBe(422)

    // File deleted on Google: the sync pauses.
    const saved = google.files.get(conn.spreadsheetId!)!
    google.files.delete(conn.spreadsheetId!)
    expect(await syncSheet(storeId)).toBeNull()
    expect((await owner.get(`/api/stores/${storeId}/sheets`)).body).toMatchObject({ status: 'paused' })
    google.files.set(conn.spreadsheetId!, saved)

    expect((await owner.req('DELETE', `/api/stores/${storeId}/sheets`)).status).toBe(200)
    expect(google.revoked).toBe(1)
    expect((await owner.get(`/api/stores/${storeId}/sheets`)).body.connected).toBe(false)
  }, 20_000)
})

describe('sheet existant du vendeur : ses colonnes, ses mots', () => {
  const owner = new Client()
  const visitor = new Client()

  test('correspondance des colonnes, rien ne bouge, statuts dans ses mots', async () => {
    await db.insert(users).values({ email: 'sheets2@test.dev', name: 'Sheets2', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'sheets2@test.dev', password: 'motdepasse-solide' })
    const storeId = (await owner.post('/api/stores', { name: 'Own Sheet', slug: 'own-sheet', currency: 'XOF' })).body.id
    const productId = (await owner.post(`/api/stores/${storeId}/products`, { type: 'physical', name: 'Montre', isActive: true, price: 12000 })).body.id
    await db.insert(sheetConnections).values({ storeId, refreshTokenEnc: encrypt('rt-2'), googleEmail: 'boss@gmail.com', createdAt: new Date(Date.now() - 60_000) })
    // The seller's sheet, used with their delivery company: their own headers, an old order, their own column.
    const id = 'ownsheetxxxxxxxxxxxxxxxxxxxx'
    google.files.set(id, { title: 'Suivi livreur', tabs: new Map([['Feuil1', [['Réf', 'Date', 'Client', 'Tel', 'Etat', 'Remarque livreur'], ['OLD-1', '01/12', 'Ancien', '+22990000000', 'Livré', 'payé cash']]]]) })

    const used = await owner.post(`/api/stores/${storeId}/sheets/use`, { spreadsheetId: id })
    expect(used.body.tabs).toEqual(['Feuil1'])
    expect((await owner.get(`/api/stores/${storeId}/sheets`)).body.status).toBe('setup')
    const h = (await owner.get(`/api/stores/${storeId}/sheets/headers?tab=Feuil1`)).body
    expect(h.columns.map((x: { guess: string | null }) => x.guess)).toEqual(['orderNumber', 'createdAt', 'customerName', 'customerPhone', 'status', null])
    expect(h.columns[4].distinct).toEqual(['Livré'])

    const o = await visitor.post('/api/v1/orders', { storeSlug: 'own-sheet', productId, customerName: 'Yao', customerPhone: '+22997000009', city: 'Lomé' })
    const number = o.body.order.orderNumber as string
    const base = (await owner.get(`/api/stores/${storeId}/sheets`)).body.settings.columns as { key: string; on: boolean; header: string; editable: boolean }[]
    const mapped: Record<string, string> = { orderNumber: 'Réf', createdAt: 'Date', customerName: 'Client', customerPhone: 'Tel', status: 'Etat' }
    const columns = base.map((c) => (mapped[c.key] ? { ...c, on: true, header: mapped[c.key]! } : { ...c, on: c.key === 'total' }))
    const saved = await owner.put(`/api/stores/${storeId}/sheets/settings`, { tab: 'Feuil1', layout: 'sheet', codOnly: true, since: null, columns, statusLabels: { unreachable: 'Pas de réponse', confirmed: 'OK', delivered: 'Livré' } })
    expect(saved.status).toBe(200)

    const grid = google.files.get(id)!.tabs.get('Feuil1')!
    // Nothing moved: their header kept, the missing field (Total) added at the end, their old row untouched.
    expect(grid[0]).toEqual(['Réf', 'Date', 'Client', 'Tel', 'Etat', 'Remarque livreur', 'Total'])
    expect(grid[1]).toEqual(['OLD-1', '01/12', 'Ancien', '+22990000000', 'Livré', 'payé cash'])
    const row = grid.find((r) => r[0] === number)!
    expect(row[2]).toBe('Yao')
    expect(row[4]).toBe('Nouvelle')
    expect(row[5] ?? '').toBe('')
    expect(row[6]).toBe('12000')
    // Dropdown in their words, their header not restyled.
    const reqs = google.batches.at(-2)!.concat(google.batches.at(-1)!)
    const rule = reqs.find((r) => r.setDataValidation?.rule)?.setDataValidation
    expect(rule.range.startColumnIndex).toBe(4)
    expect(rule.rule.condition.values.map((v: { userEnteredValue: string }) => v.userEnteredValue)).toContain('Pas de réponse')
    expect(reqs.some((r) => r.repeatCell?.range.endRowIndex === 1)).toBe(false)

    // A closer writes their own word: understood.
    row[4] = 'Pas de réponse'
    google.version++
    await syncSheet(storeId)
    const [after] = await db.select().from(orders).where(eq(orders.orderNumber, number))
    expect(after!.fulfillmentStatus).toBe('unreachable')
    expect(grid.find((r) => r[0] === number)![4]).toBe('Pas de réponse')
    expect(grid[1]![4]).toBe('Livré')
  }, 30_000)
})
