import { Check, CircleCheck, Clock3 } from 'lucide-react'
import type { EntryMode, EntryModeId } from '@/lib/onboarding'
import { cn } from '@/lib/utils'

type EntryCardProps = {
  option: EntryMode
  selected: boolean
  delayMs: number
  onSelect: (mode: EntryModeId) => void
}

export function EntryCard({ option, selected, delayMs, onSelect }: EntryCardProps) {
  const Icon = option.icon
  const StatusIcon = option.availability === 'available' ? CircleCheck : Clock3

  return (
    <label
      data-mode={option.id}
      data-availability={option.availability}
      data-selected={selected}
      style={{ animationDelay: `${delayMs}ms` }}
      className={cn(
        'group relative flex h-full min-h-[164px] cursor-pointer flex-col rounded-2xl border p-4 outline-none transition-colors duration-200 motion-safe:animate-rise sm:p-[1.125rem]',
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background',
        selected
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-card text-card-foreground hover:border-foreground/25',
      )}
    >
      <input
        type="radio"
        name="entry-mode"
        value={option.id}
        checked={selected}
        onChange={() => onSelect(option.id)}
        className="sr-only"
      />

      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl border transition-colors',
            selected
              ? 'border-primary-foreground/15 bg-primary-foreground/10 text-primary-foreground'
              : 'border-transparent bg-foreground text-background',
          )}
        >
          <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </span>

        <span className="flex items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-1.5 py-1 text-[9.5px] font-semibold uppercase leading-none tracking-[0.08em]',
              selected
                ? 'bg-primary-foreground/15 text-primary-foreground'
                : option.availability === 'available'
                  ? 'bg-primary/10 text-primary'
                  : 'border border-border bg-background text-muted-foreground',
            )}
          >
            <StatusIcon className="size-3" strokeWidth={2.25} aria-hidden="true" />
            {option.badge}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              'flex size-5 items-center justify-center rounded-full border transition-colors',
              selected
                ? 'border-primary-foreground bg-primary-foreground text-primary'
                : 'border-foreground/25 text-transparent',
            )}
          >
            <Check className="size-3" strokeWidth={3} />
          </span>
        </span>
      </div>

      <div className="mt-3">
        <h3 className="text-[1.05rem] font-semibold leading-tight tracking-[-0.01em]">
          {option.title}
        </h3>
        <p
          className={cn(
            'mt-1 text-[13px] leading-[1.5]',
            selected ? 'text-primary-foreground/85' : 'text-muted-foreground',
          )}
        >
          {option.description}
        </p>
      </div>

      <p
        className={cn(
          'mt-auto pt-3 text-[10px] font-semibold uppercase leading-none tracking-[0.12em]',
          selected ? 'text-primary-foreground/80' : 'text-muted-foreground/90',
        )}
      >
        {option.meta}
      </p>
    </label>
  )
}
