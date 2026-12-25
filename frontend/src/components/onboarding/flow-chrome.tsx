import { UserButton } from '@clerk/nextjs'
import { Check, LockKeyhole } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AfipBrand } from './brand'

export type FlowStep = 'entry' | 'workspace'

const STEPS: { id: FlowStep; index: string; label: string }[] = [
  { id: 'entry', index: '01', label: 'Entry' },
  { id: 'workspace', index: '02', label: 'Workspace' },
]

export function FlowHeader({
  step,
}: {
  step: FlowStep
}) {
  const activeIndex = STEPS.findIndex((item) => item.id === step)

  return (
    <header className="relative border-b border-border/80">
      <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-3 px-5 sm:px-8 lg:h-[68px] lg:px-10">
        <AfipBrand />

        <nav aria-label="Onboarding progress">
          <ol className="flex items-center gap-1.5 sm:gap-2.5">
            {STEPS.map((item, index) => {
              const isCurrent = index === activeIndex
              const isComplete = index < activeIndex

              return (
                <li key={item.id} className="flex items-center gap-1.5 sm:gap-2.5">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-px w-3 sm:w-8',
                        index <= activeIndex ? 'bg-foreground/35' : 'bg-border',
                      )}
                    />
                  )}
                  <span
                    aria-current={isCurrent ? 'step' : undefined}
                    className={cn(
                      'flex h-7 items-center gap-1.5 rounded-full px-2 text-[11px] font-semibold tracking-[0.08em] tabular-nums transition-colors sm:px-2.5',
                      isCurrent
                        ? 'bg-foreground text-background'
                        : isComplete
                          ? 'text-foreground/70'
                          : 'text-muted-foreground',
                    )}
                  >
                    {isComplete ? (
                      <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <span aria-hidden="true">{item.index}</span>
                    )}
                    <span className={cn(!isCurrent && 'hidden sm:inline')}>{item.label}</span>
                    {isComplete && <span className="sr-only sm:hidden">{item.label}</span>}
                  </span>
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden h-8 items-center justify-center gap-1.5 rounded-full border border-border bg-card/70 px-3 text-[11px] font-medium text-muted-foreground lg:inline-flex">
            <LockKeyhole className="size-3.5 text-primary" aria-hidden="true" />
            Private by design
          </span>

          <UserButton appearance={{ elements: { avatarBox: "h-9 w-9", userButtonTrigger: "rounded-full focus-visible:ring-2 focus-visible:ring-ring" } }} />
        </div>
      </div>
    </header>
  )
}

export function FlowFooter({ step }: { step: FlowStep }) {
  return (
    <footer
      className={cn(
        'relative border-t border-border/80',
        step === 'entry' && 'pb-24 lg:pb-0',
      )}
    >
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-1.5 px-5 py-4 text-[12px] leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8 lg:px-10">
        <p className="font-medium text-foreground/80">
          AFIP{' '}
          <span className="font-normal text-muted-foreground">
            — Agentic Financial Intelligence Platform
          </span>
        </p>
        <p>Preview experience · No real accounts are accessed in this build.</p>
      </div>
    </footer>
  )
}
