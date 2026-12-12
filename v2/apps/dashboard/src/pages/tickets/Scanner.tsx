/**
 * Door check-in camera: reads the QR code printed on each ticket. Uses the phone's built-in reader
 * (BarcodeDetector, Chrome on Android) and falls back to jsQR, loaded only when needed (iPhone, Firefox).
 * The same code is ignored for a few seconds so one ticket held in front of the camera is checked once.
 */
import { useEffect, useRef, useState } from 'react'
import { t } from '@/lib/i18n'

type Detect = (v: HTMLVideoElement, ctx: CanvasRenderingContext2D) => Promise<string | null>

async function makeDetector(): Promise<Detect> {
  const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (s: CanvasImageSource) => Promise<{ rawValue: string }[]> } }).BarcodeDetector
  if (BD) {
    try {
      const d = new BD({ formats: ['qr_code'] })
      return async (v) => (await d.detect(v))[0]?.rawValue ?? null
    } catch {
      /* format not supported: fall back */
    }
  }
  const jsQR = (await import('jsqr')).default
  return async (v, ctx) => {
    const w = v.videoWidth
    const h = v.videoHeight
    if (!w || !h) return null
    // Downscale: fast enough on modest phones, QR codes stay readable.
    const scale = Math.min(1, 640 / Math.max(w, h))
    const cw = Math.round(w * scale)
    const ch = Math.round(h * scale)
    ctx.canvas.width = cw
    ctx.canvas.height = ch
    ctx.drawImage(v, 0, 0, cw, ch)
    const img = ctx.getImageData(0, 0, cw, ch)
    return jsQR(img.data, cw, ch, { inversionAttempts: 'dontInvert' })?.data ?? null
  }
}

export function Scanner({ onCode, paused }: { onCode: (code: string) => void; paused: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)
  const last = useRef<{ code: string; at: number }>({ code: '', at: 0 })
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const onCodeRef = useRef(onCode)
  onCodeRef.current = onCode

  useEffect(() => {
    let stream: MediaStream | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      } catch {
        setError(t('Caméra inaccessible : autorisez la caméra pour ce site, ou tapez le code.', 'Camera unavailable: allow the camera for this site, or type the code.'))
        return
      }
      if (stopped) return stream.getTracks().forEach((x) => x.stop())
      const v = video.current!
      v.srcObject = stream
      await v.play().catch(() => {})
      const detect = await makeDetector()
      const loop = async () => {
        if (stopped) return
        if (!pausedRef.current && v.readyState >= 2) {
          const raw = await detect(v, ctx).catch(() => null)
          const code = raw?.trim()
          const now = Date.now()
          if (code && !(code === last.current.code && now - last.current.at < 4000)) {
            last.current = { code, at: now }
            onCodeRef.current(code)
          }
        }
        timer = setTimeout(loop, 200)
      }
      void loop()
    })()
    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach((x) => x.stop())
    }
  }, [])

  if (error) return <p className="rounded-xl border border-line bg-surface p-4 text-sm text-muted">{error}</p>
  return (
    <div className="relative overflow-hidden rounded-2xl bg-zinc-900">
      <video ref={video} playsInline muted className="aspect-square w-full object-cover" />
      {/* Aim frame */}
      <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-white/80" />
    </div>
  )
}
