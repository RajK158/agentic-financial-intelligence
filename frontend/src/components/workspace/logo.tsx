import { cn } from '@/lib/utils'

export function AfipMark({
  className,
  accent = 'var(--cobalt)',
}: {
  className?: string
  accent?: string
}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" className={cn('size-7 shrink-0', className)}>
      <path
        d="M16 2.75 29.25 16 16 29.25 2.75 16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 20.3 14.3 12l3.8 8.3"
        stroke={accent}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12.3 17.4h4" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M21.4 12v8.3" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function AfipLogo({
  tone = 'light',
  showTagline = true,
  className,
}: {
  tone?: 'light' | 'dark'
  showTagline?: boolean
  className?: string
}) {
  const isDark = tone === 'dark'
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <AfipMark
        className={isDark ? 'text-paper' : 'text-ink'}
        accent={isDark ? 'var(--cobalt-bright)' : 'var(--cobalt)'}
      />
      <span className="flex flex-col">
        <span
          className={cn(
            'text-[17px] font-semibold leading-none tracking-[-0.02em]',
            isDark ? 'text-paper' : 'text-ink',
          )}
        >
          AFIP
        </span>
        {showTagline ? (
          <span
            className={cn(
              'mt-1 text-[8px] font-medium uppercase leading-none tracking-[0.22em]',
              isDark ? 'text-paper/45' : 'text-ink/45',
            )}
          >
            Financial intelligence
          </span>
        ) : null}
      </span>
    </span>
  )
}
