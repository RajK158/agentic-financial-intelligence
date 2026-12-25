import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  CircleDashed,
  type LucideIcon,
} from 'lucide-react'
import type { EntryMode, EntryModeId, StatusTone } from '@/lib/onboarding'
import { cn } from '@/lib/utils'
import { PrimaryButton } from './buttons'
import { WorkspaceDetails } from './workspace-details'

const BADGE_TONE: Record<StatusTone, string> = {
  pending: 'bg-signal/15 text-signal',
  ready: 'bg-primary-soft/15 text-primary-soft',
  empty: 'bg-background/10 text-background/75',
}

const DOT_TONE: Record<StatusTone, string> = {
  pending: 'bg-signal',
  ready: 'bg-primary-soft motion-safe:animate-pulse',
  empty: 'bg-background/50',
}

type WorkspaceStepProps = {
  option: EntryMode
  onBack: () => void
  onSwitchMode: (mode: EntryModeId) => void
  onComplete: () => void | Promise<void>
  busy: boolean
  error: string | null
}

export function WorkspaceStep({ option, onBack, onSwitchMode, onComplete, busy, error }: WorkspaceStepProps) {
  const { workspace } = option
  const Icon = option.icon
  const canExploreDemo = option.id !== 'demo'

  return (
    <section className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-4 sm:px-8 sm:pt-6 lg:px-10 lg:pb-20 lg:pt-8">
      <button
        type="button"
        onClick={onBack}
        className="group -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <ArrowLeft
          className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        Change how you start
      </button>

      <div className="mt-3 grid gap-8 lg:mt-6 lg:grid-cols-12 lg:gap-10">
        <header className="lg:col-span-7">
          <p className="eyebrow flex items-center gap-2 text-muted-foreground motion-safe:animate-fade-in">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            {workspace.kicker}
          </p>
          <h1
            id="workspace-heading"
            tabIndex={-1}
            className="mt-4 text-balance font-serif text-[2.65rem] leading-[0.96] tracking-[-0.02em] outline-none motion-safe:animate-rise sm:text-[3.6rem] lg:text-[4.5rem]"
          >
            {workspace.headline.before}
            <em className="italic text-primary">{workspace.headline.em}</em>
            {workspace.headline.after}
          </h1>
          <p
            className="mt-5 max-w-[54ch] text-[15px] leading-relaxed text-muted-foreground motion-safe:animate-rise sm:text-base"
            style={{ animationDelay: '100ms' }}
          >
            {workspace.body}
          </p>

          <div
            className="mt-7 motion-safe:animate-rise"
            style={{ animationDelay: '170ms' }}
          >
            <PrimaryButton onClick={onComplete} disabled={busy}>
              {busy ? 'Opening your workspace…' : option.id === 'demo' ? 'Open synthetic demo workspace' : 'Open personal workspace'}
              <ArrowRight className="size-4" aria-hidden="true" />
            </PrimaryButton>
            {error && <p role="alert" className="mt-3 text-[13px] font-medium text-destructive">{error}</p>}
            {canExploreDemo ? (
              <div className="mt-3">
                <PrimaryButton onClick={() => onSwitchMode('demo')} disabled={busy}>
                  {option.id === 'skip' ? 'Explore the demo instead' : 'Explore the demo while you wait'}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </PrimaryButton>
              </div>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-[12.5px] font-medium text-foreground/80">
                <CircleCheck className="size-4 text-primary" aria-hidden="true" />
                You&apos;re all set — synthetic data only.
              </p>
            )}
          </div>
        </header>

        <aside
          aria-label="Workspace status"
          className="motion-safe:animate-rise lg:col-span-5"
          style={{ animationDelay: '140ms' }}
        >
          <StatusCard option={option} Icon={Icon} />
        </aside>
      </div>

      <div
        className="mt-10 motion-safe:animate-rise lg:mt-14"
        style={{ animationDelay: '220ms' }}
      >
        <WorkspaceDetails mode={option.id} />
      </div>
    </section>
  )
}

function StatusCard({ option, Icon }: { option: EntryMode; Icon: LucideIcon }) {
  const { status } = option.workspace
  const PointIcon = status.tone === 'empty' ? CircleDashed : CircleCheck

  return (
    <div className="relative overflow-hidden rounded-2xl bg-foreground text-background">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0" />

      <div className="relative p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-background/50">Workspace status</p>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.1em]',
              BADGE_TONE[status.tone],
            )}
          >
            <span
              aria-hidden="true"
              className={cn('size-1.5 rounded-full', DOT_TONE[status.tone])}
            />
            {status.badge}
          </span>
        </div>

        <div className="mt-7 flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-background/10 bg-background/[0.07] text-background">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-serif text-[1.75rem] leading-none tracking-[-0.01em]">
              {status.title}
            </p>
            <p className="mt-1.5 text-[13px] leading-snug text-background/60">
              {status.subtitle}
            </p>
          </div>
        </div>

        <ul className="mt-7 space-y-3 border-t border-background/10 pt-6">
          {status.points.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2.5 text-[13px] leading-relaxed text-background/80"
            >
              <PointIcon
                className={cn(
                  'mt-0.5 size-4 shrink-0',
                  status.tone === 'empty' ? 'text-background/40' : 'text-primary-soft',
                )}
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
