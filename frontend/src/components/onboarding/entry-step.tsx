import { ArrowRight } from 'lucide-react'
import { ENTRY_MODES, type EntryMode, type EntryModeId } from '@/lib/onboarding'
import { BriefingPanel } from './briefing-panel'
import { PrimaryButton } from './buttons'
import { EntryCard } from './entry-card'

type EntryStepProps = {
  option: EntryMode
  mode: EntryModeId
  onSelect: (mode: EntryModeId) => void
  onContinue: () => void | Promise<void>
  busy: boolean
  error: string | null
}

export function EntryStep({ option, mode, onSelect, onContinue, busy, error }: EntryStepProps) {
  return (
    <>
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-8 pt-5 sm:px-8 sm:pt-6 lg:px-10 lg:pb-6 lg:pt-6">
        <header className="grid grid-cols-1 gap-x-8 gap-y-3 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow flex items-center gap-2 text-muted-foreground motion-safe:animate-fade-in">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              Welcome to AFIP
              <span aria-hidden="true" className="hidden h-px w-5 bg-border sm:block" />
              <span className="hidden text-muted-foreground/80 sm:inline">
                Account created
              </span>
            </p>
            <h1
              id="entry-heading"
              tabIndex={-1}
              className="mt-2.5 text-balance font-serif text-[2.55rem] leading-[0.98] tracking-[-0.02em] outline-none motion-safe:animate-rise sm:text-[3.35rem] lg:text-[3.5rem] xl:text-[3.95rem]"
            >
              Your money, <em className="italic text-primary">finally</em> in focus.
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-0.5">
            <p
              className="max-w-[44ch] text-[14px] leading-relaxed text-muted-foreground motion-safe:animate-rise sm:text-[15px]"
              style={{ animationDelay: '110ms' }}
            >
              AFIP brings your financial picture into focus. Choose how you would like
              to begin your workspace.
            </p>
          </div>
        </header>

        <div className="mt-5 grid grid-cols-1 gap-5 border-t border-border/80 pt-5 sm:mt-6 sm:pt-6 lg:mt-6 lg:grid-cols-12 lg:gap-8 lg:pt-6">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <BriefingPanel option={option} />
          </div>

          <div className="order-1 flex flex-col lg:order-2 lg:col-span-7">
            <fieldset aria-describedby="entry-helper" className="min-w-0">
              <legend className="sr-only">Choose how to begin</legend>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="text-[15px] font-semibold tracking-[-0.01em]">
                  Choose how to begin
                </h2>
                <p id="entry-helper" className="text-[12.5px] text-muted-foreground">
                  <span className="font-medium text-foreground/80">Ready now:</span> demo
                  &amp; skip <span aria-hidden="true">·</span>{' '}
                  <span className="font-medium text-foreground/80">Coming soon:</span>{' '}
                  connections &amp; import
                </p>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {ENTRY_MODES.map((item, index) => (
                  <EntryCard
                    key={item.id}
                    option={item}
                    selected={item.id === mode}
                    delayMs={110 + index * 60}
                    onSelect={onSelect}
                  />
                ))}
              </div>
            </fieldset>

            <div className="mt-4 hidden items-center gap-x-4 gap-y-2 lg:flex">
              <PrimaryButton
                className="h-11 px-5 text-[14px]"
                onClick={onContinue}
                disabled={busy}
                aria-describedby="entry-cta-helper"
              >
                {busy ? 'Saving your selection…' : option.cta}
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </PrimaryButton>
              <p
                id="entry-cta-helper"
                className="max-w-[300px] text-[12px] leading-snug text-muted-foreground"
              >
                Nothing is connected or imported until you approve it.
              </p>
            </div>
            {error && <p role="alert" className="mt-3 text-[13px] font-medium text-destructive">{error}</p>}
          </div>
        </div>
      </div>

      <MobileActionBar option={option} onContinue={onContinue} busy={busy} />
    </>
  )
}

function MobileActionBar({
  option,
  onContinue,
  busy,
}: {
  option: EntryMode
  onContinue: () => void | Promise<void>
  busy: boolean
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_-24px_rgba(14,26,43,0.35)] backdrop-blur-md lg:hidden">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="eyebrow shrink-0 text-muted-foreground">Selected</p>
          <p className="truncate text-[12px] font-medium">
            {option.title}
            <span className="font-normal text-muted-foreground"> · {option.badge}</span>
          </p>
        </div>
        <PrimaryButton className="h-11 w-full" onClick={onContinue} disabled={busy}>
          {busy ? 'Saving…' : option.cta}
          <ArrowRight className="size-4" aria-hidden="true" />
        </PrimaryButton>
      </div>
    </div>
  )
}
