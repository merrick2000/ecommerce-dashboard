/**
 * Public reference of a subscription payment: ZURI-7K3Q-X9MD instead of ZURI-4.
 * The number does not reveal how many payments exist (no running count), yet it is stable for a payment
 * and can be turned back into its id (support: a seller quotes the reference).
 * A bijection on 40 bits (odd multiplier, xor, rotation), written in Crockford base 32.
 */
const BITS = 40n
const MASK = (1n << BITS) - 1n
const MUL = 0x9e3779b97n & MASK | 1n
const XOR = 0x5a3c96e1d2n & MASK
const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

// Inverse of MUL modulo 2^40 (Newton iterations).
const INV = (() => {
  let x = MUL
  for (let i = 0; i < 6; i++) x = (x * (2n - MUL * x)) & MASK
  return x
})()
const rotl = (v: bigint, r: bigint) => ((v << r) | (v >> (BITS - r))) & MASK
const rotr = (v: bigint, r: bigint) => ((v >> r) | (v << (BITS - r))) & MASK

export function billingRef(id: number): string {
  let v = (BigInt(id) * MUL) & MASK
  v = rotl(v ^ XOR, 17n)
  v = (v * MUL) & MASK
  let s = ''
  for (let i = 0; i < 8; i++) {
    s = ALPHA[Number(v & 31n)] + s
    v >>= 5n
  }
  return `ZURI-${s.slice(0, 4)}-${s.slice(4)}`
}

/** Id behind a reference (ZURI-7K3Q-X9MD, 7k3qx9md, the old ZURI-4…), or null. */
export function billingIdFromRef(ref: string): number | null {
  const raw = ref.trim().toUpperCase().replace(/^ZURI-?/, '').replace(/[\s-]/g, '')
  if (/^\d{1,7}$/.test(raw)) return Number(raw)
  const s = raw.replace(/O/g, '0').replace(/[IL]/g, '1')
  if (!/^[0-9A-HJKMNP-TV-Z]{8}$/.test(s)) return null
  let v = 0n
  for (const ch of s) v = (v << 5n) | BigInt(ALPHA.indexOf(ch))
  v = (v * INV) & MASK
  v = rotr(v, 17n) ^ XOR
  v = (v * INV) & MASK
  return v > 0n && v <= 2_147_483_647n ? Number(v) : null
}
