import { describe, expect, test } from 'bun:test'
import { toEnglish } from '../src/lib/error-messages'
import { Client } from './helpers'

/**
 * Messages d'erreur : français par défaut, anglais quand le tableau de bord envoie x-zuri-lang: en.
 * Le code renvoyé au client ne change pas.
 */
const fr = new Client()
const en = new Client()
en.headers['x-zuri-lang'] = 'en'

describe('langue des messages d’erreur', () => {
  test('identifiants incorrects : français sans en-tête, anglais avec x-zuri-lang: en', async () => {
    const body = { email: 'personne-inconnue@exemple.com', password: 'mauvais-mot-de-passe' }
    const a = await fr.post('/api/auth/login', body)
    expect(a.status).toBe(401)
    expect(a.body).toEqual({ error: 'Email ou mot de passe incorrect', code: 'invalid_credentials' })
    const b = await en.post('/api/auth/login', body)
    expect(b.status).toBe(401)
    expect(b.body).toEqual({ error: 'Incorrect email or password', code: 'invalid_credentials' })
  })

  test('navigateur en anglais sans en-tête du tableau de bord : le message reste en français', async () => {
    const c = new Client()
    c.headers['accept-language'] = 'en-US,en;q=0.9'
    const r = await c.post('/api/auth/login', { email: 'personne-inconnue@exemple.com', password: 'mauvais-mot-de-passe' })
    expect(r.body.error).toBe('Email ou mot de passe incorrect')
  })

  test('erreur de validation : message et détails par champ traduits, même forme de réponse', async () => {
    const body = { token: 'x'.repeat(30), name: 'Awa', password: 'court' }
    const a = await fr.post('/api/auth/register-invite', body)
    expect(a.status).toBe(422)
    expect(a.body.error).toBe('Données invalides')
    expect(a.body.issues).toContainEqual({ path: 'password', message: '10 caractères minimum' })
    const b = await en.post('/api/auth/register-invite', body)
    expect(b.status).toBe(422)
    expect(b.body.code).toBe('validation')
    expect(b.body.error).toBe('Invalid data')
    expect(b.body.issues).toContainEqual({ path: 'password', message: '10 characters minimum' })
  })

  test('route inconnue', async () => {
    expect((await fr.get('/api/nulle-part')).body.error).toBe('Route introuvable')
    expect((await en.get('/api/nulle-part')).body).toEqual({ error: 'Route not found', code: 'not_found' })
  })

  test('messages à parties variables', () => {
    expect(toEnglish('Commande introuvable', 'not_found')).toBe('Order not found')
    expect(toEnglish('Stock insuffisant : Montre dorée', 'out_of_stock')).toBe('Not enough stock: Montre dorée')
    expect(toEnglish('Passage « Livrée » → « Nouvelle » impossible', 'invalid_transition')).toBe('Cannot change status from "Delivered" to "New"')
    expect(toEnglish('Solde disponible insuffisant (5000 XOF)', 'insufficient_balance')).toBe('Not enough available balance (5000 XOF)')
    // Message inconnu : laissé tel quel plutôt que remplacé par un texte générique.
    expect(toEnglish('Message jamais vu', 'bad_request')).toBe('Message jamais vu')
  })
})
