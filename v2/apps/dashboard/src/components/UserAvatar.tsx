import type { Me } from '@zuri/shared'

/** Initiales affichées quand il n'y a pas de photo. */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || '?'

export function UserAvatar({ me, size = 'md' }: { me: Pick<Me, 'name' | 'avatarUrl'>; size?: 'sm' | 'md' | 'lg' }) {
  const box = size === 'lg' ? 'size-24 text-2xl' : size === 'sm' ? 'size-8 text-[12px]' : 'size-10 text-sm'
  return me.avatarUrl ? (
    <img src={me.avatarUrl} alt="" className={`${box} shrink-0 rounded-full object-cover ring-1 ring-line`} />
  ) : (
    <span className={`${box} flex shrink-0 items-center justify-center rounded-full bg-accent/15 font-semibold text-accent ring-1 ring-accent/20`} aria-hidden>
      {initials(me.name)}
    </span>
  )
}
