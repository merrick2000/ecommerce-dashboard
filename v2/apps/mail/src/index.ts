/**
 * Réception des emails de zurisell.store (contact@, sena@…) : chaque email est décodé puis transmis à l'API,
 * qui le range dans la boîte du super admin. Corps signé (HMAC-SHA256) avec le secret partagé des workers.
 * Si l'API ne répond pas : copie vers FALLBACK_TO si réglé, sinon refus temporaire (le serveur de
 * l'expéditeur réessaie plus tard), pour ne jamais perdre un email.
 */
import PostalMime from 'postal-mime'

interface Env {
  API_ORIGIN: string
  EDGE_SECRET: string
  FALLBACK_TO?: string
}

const MAX_ATTACH = 15 * 1024 * 1024

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const list = (v: { address?: string }[] | undefined) => (v ?? []).map((a) => a.address ?? '').filter(Boolean)

export default {
  async email(message: ForwardableEmailMessage, env: Env): Promise<void> {
    const raw = await new Response(message.raw).arrayBuffer()
    const mail = await PostalMime.parse(raw, { attachmentEncoding: 'base64' })
    let size = 0
    const attachments = (mail.attachments ?? [])
      .filter((a) => {
        const len = typeof a.content === 'string' ? Math.floor((a.content.length * 3) / 4) : a.content.byteLength
        size += len
        return size <= MAX_ATTACH
      })
      .map((a) => ({ filename: a.filename, mimeType: a.mimeType, content: typeof a.content === 'string' ? a.content : '' }))
    const payload = {
      from: { address: mail.from?.address || message.from, name: mail.from?.name || null },
      // Adresse réelle de livraison en premier (la boîte et la conversation en dépendent).
      to: [message.to, ...list(mail.to)],
      cc: list(mail.cc),
      subject: mail.subject ?? null,
      text: mail.text ?? null,
      html: mail.html ?? null,
      messageId: mail.messageId ?? null,
      inReplyTo: mail.inReplyTo ?? null,
      attachments,
    }
    const body = JSON.stringify(payload)
    const ts = String(Math.floor(Date.now() / 1000))
    let ok = false
    try {
      const res = await fetch(`${env.API_ORIGIN.replace(/\/$/, '')}/api/v1/webhooks/mail`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-edge-secret': env.EDGE_SECRET, 'x-mail-timestamp': ts, 'x-mail-signature': await hmac(env.EDGE_SECRET, `${ts}.${body}`) },
        body,
      })
      ok = res.ok
      if (!ok) console.error('API', res.status, (await res.text()).slice(0, 300))
    } catch (e) {
      console.error('API injoignable', (e as Error).message)
    }
    if (ok) return
    if (env.FALLBACK_TO) {
      await message.forward(env.FALLBACK_TO)
      return
    }
    throw new Error('Boîte Zuri momentanément indisponible')
  },
}
