import { describe, expect, test } from 'bun:test'
import { createHmac } from 'node:crypto'
import { app } from '../src/app'
import { db } from '../src/db/client'
import { users } from '../src/db/schema'
import { threadAddress } from '../src/services/mailbox'
import { Client } from './helpers'

/** Boîte mail du super admin : emails reçus par le worker apps/mail, réponses, nouveaux emails. */
const admin = new Client()
const SECRET = 'secret-boite-mail-de-test'

async function deliver(mail: Record<string, unknown>, secret = SECRET) {
  const body = JSON.stringify(mail)
  const ts = String(Math.floor(Date.now() / 1000))
  const sig = createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex')
  const res = await app.request('/api/v1/webhooks/mail', { method: 'POST', headers: { 'content-type': 'application/json', 'x-mail-timestamp': ts, 'x-mail-signature': sig }, body })
  return { status: res.status, body: (await res.json()) as { ok?: boolean; id?: number | null } }
}

type Row = { id: number; email: string; subject: string | null; mailbox: string | null; status: string; message: string; replies: { dir?: string; body: string }[]; attachments: { name: string; url: string | null }[] }
const box = async (q = '') => (await admin.get(`/api/admin/messages?status=all${q}`)).body as { boxes: string[]; data: Row[] }

describe('boîte mail du super admin', () => {
  test('mise en place', async () => {
    await db.insert(users).values({ email: 'boss-mail@test.dev', name: 'Boss', isPlatformAdmin: true, passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    expect((await admin.post('/api/auth/login', { email: 'boss-mail@test.dev', password: 'motdepasse-solide' })).status).toBe(200)
    expect((await admin.put('/api/admin/messages/boxes', { boxes: ['sena', 'Pas Bon'] })).status).toBe(422)
    expect((await admin.put('/api/admin/messages/boxes', { boxes: ['sena'] })).body.boxes).toEqual(['contact', 'sena'])
  })

  test('email reçu : signature exigée, rangé dans sa boîte, pièce jointe gardée', async () => {
    const mail = { from: { address: 'Awa@Client.com', name: 'Awa' }, to: ['sena@zurisell.store'], subject: 'Question sur les tarifs', text: 'Bonjour, combien coûte Pro ?', messageId: '<m1@client.com>', attachments: [{ filename: 'capture.png', mimeType: 'image/png', content: Buffer.from('png').toString('base64') }] }
    expect((await deliver(mail, 'mauvais-secret-de-test')).status).toBe(401)
    const r = await deliver(mail)
    expect(r.status).toBe(200)
    expect(r.body.id).toBeGreaterThan(0)
    // Même email livré deux fois : une seule conversation.
    expect((await deliver(mail)).body.id).toBeNull()
    const sena = await box('&box=sena')
    expect(sena.data).toHaveLength(1)
    expect(sena.data[0]).toMatchObject({ email: 'awa@client.com', subject: 'Question sur les tarifs', mailbox: 'sena@zurisell.store', status: 'new' })
    expect(sena.data[0]!.attachments[0]).toMatchObject({ name: 'capture.png' })
    expect((await box('&box=contact')).data.every((m) => m.mailbox !== 'sena@zurisell.store')).toBe(true)
  })

  test('réponse depuis le super admin puis réponse du client dans la même conversation', async () => {
    const [t] = (await box('&box=sena')).data
    expect((await admin.post(`/api/admin/messages/${t!.id}/reply`, { body: 'Bonjour Awa, Pro coûte 9 900 FCFA.' })).status).toBe(200)
    expect((await box('&box=sena')).data[0]!.status).toBe('done')
    // Le client répond à l'adresse signée de la conversation.
    const r = await deliver({ from: { address: 'awa@client.com' }, to: [threadAddress('sena', t!.id)], subject: 'Re: Question sur les tarifs', text: 'Merci, je prends !', messageId: '<m2@client.com>' })
    expect(r.body.id).toBe(t!.id)
    const after = (await box('&box=sena')).data[0]!
    expect(after.status).toBe('new')
    expect(after.replies.map((x) => x.dir)).toEqual(['out', 'in'])
    // Adresse signée falsifiée : pas de rattachement par le numéro, mais même objet et même correspondant.
    const forged = await deliver({ from: { address: 'awa@client.com' }, to: [`sena+t${t!.id}.0000000000@zurisell.store`], subject: 'RE: Question sur les tarifs', text: 'Encore moi', messageId: '<m3@client.com>' })
    expect(forged.body.id).toBe(t!.id)
    // Un inconnu qui falsifie l'adresse ouvre sa propre conversation.
    const other = await deliver({ from: { address: 'pirate@x.com' }, to: [`sena+t${t!.id}.0000000000@zurisell.store`], subject: 'Autre chose', text: 'Hello', messageId: '<m4@x.com>' })
    expect(other.body.id).not.toBe(t!.id)
  })

  test('nos propres envois ne reviennent pas dans la boîte', async () => {
    expect((await deliver({ from: { address: 'noreply@zurisell.store' }, to: ['contact@zurisell.store'], subject: 'Copie', text: 'x' })).body.id).toBeNull()
  })

  test('nouvel email écrit depuis une boîte', async () => {
    expect((await admin.post('/api/admin/messages/compose', { box: 'inconnue', to: 'k@client.com', subject: 'Salut', body: 'Bonjour' })).status).toBe(400)
    const r = await admin.post('/api/admin/messages/compose', { box: 'sena', to: 'Koffi@Client.com', subject: 'Votre boutique', body: 'Bonjour Koffi, on a vu votre boutique.' })
    expect(r.status).toBe(201)
    const reply = await deliver({ from: { address: 'koffi@client.com' }, to: [threadAddress('sena', r.body.id)], subject: 'Re: Votre boutique', text: 'Merci !', messageId: '<k1@client.com>' })
    expect(reply.body.id).toBe(r.body.id)
  })

  test('réservé au super admin', async () => {
    expect((await new Client().post('/api/admin/messages/compose', { box: 'sena', to: 'k@client.com', subject: 'x', body: 'yy' })).status).toBe(401)
  })
})
