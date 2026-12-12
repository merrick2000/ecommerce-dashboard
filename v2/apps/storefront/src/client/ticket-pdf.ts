/**
 * Ticket download: each ticket on the page is drawn as an image in the browser, then put in a PDF
 * (one ticket per A4 page) saved straight to the phone or computer. Nothing is generated on our side.
 */
import { toJpeg } from 'html-to-image'

/** Event images come from another site: read through the store's own address, or the browser refuses to draw them. */
async function sameSiteImages(node: HTMLElement) {
  const base = `${location.pathname.replace(/\/$/, '')}/image?u=`
  const imgs = [...node.querySelectorAll('img')].filter((img) => img.src.startsWith('http') && new URL(img.src).origin !== location.origin)
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((done) => {
          img.onload = img.onerror = () => done()
          img.src = base + encodeURIComponent(img.src)
        }),
    ),
  )
}

async function draw(node: HTMLElement): Promise<{ jpeg: Uint8Array; w: number; h: number }> {
  await sameSiteImages(node)
  // White around the ticket (the page shows it on a grey background).
  node.style.setProperty('--tk-page', '#ffffff')
  try {
    const url = await toJpeg(node, { quality: 0.92, pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: false })
    const img = new Image()
    img.src = url
    await img.decode()
    const bin = atob(url.slice(url.indexOf(',') + 1))
    const jpeg = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) jpeg[i] = bin.charCodeAt(i)
    return { jpeg, w: img.naturalWidth, h: img.naturalHeight }
  } finally {
    node.style.removeProperty('--tk-page')
  }
}

/** Minimal PDF: one A4 page per image, centered and fitted within margins. */
function pdf(pages: { jpeg: Uint8Array; w: number; h: number }[]): Blob {
  const W = 595.28
  const H = 841.89
  const M = 28
  const enc = new TextEncoder()
  const parts: Uint8Array[] = []
  const offsets: number[] = []
  let size = 0
  const push = (p: string | Uint8Array) => {
    const b = typeof p === 'string' ? enc.encode(p) : p
    parts.push(b)
    size += b.length
  }
  const obj = (n: number, body: () => void) => {
    offsets[n] = size
    push(`${n} 0 obj\n`)
    body()
    push('\nendobj\n')
  }
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')
  const n = pages.length
  // 1 catalog, 2 pages, then per page: page, content, image.
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'))
  obj(2, () => push(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`))
  pages.forEach((p, i) => {
    const page = 3 + i * 3
    const scale = Math.min((W - 2 * M) / p.w, (H - 2 * M) / p.h)
    const dw = p.w * scale
    const dh = p.h * scale
    const x = (W - dw) / 2
    const y = H - M - dh
    const content = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im${i} Do Q`
    obj(page, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${page + 2} 0 R >> >> /Contents ${page + 1} 0 R >>`))
    obj(page + 1, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`))
    obj(page + 2, () => {
      push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`)
      push(p.jpeg)
      push('\nendstream')
    })
  })
  const total = 3 + n * 3
  const xref = size
  push(`xref\n0 ${total}\n0000000000 65535 f \n`)
  for (let i = 1; i < total; i++) push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`)
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`)
  return new Blob(parts as BlobPart[], { type: 'application/pdf' })
}

export async function downloadTickets(nodes: HTMLElement[], fileName: string) {
  const pages = []
  for (const node of nodes) pages.push(await draw(node))
  const url = URL.createObjectURL(pdf(pages))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
