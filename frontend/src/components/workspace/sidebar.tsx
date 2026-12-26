'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight, ArrowRightLeft, ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import Mark from '@/components/mark'
import { useWorkspace } from '@/components/workspace/workspace-provider'
import { moduleGroups, type ModuleGroup } from '@/lib/modules'
import { cn } from '@/lib/utils'

const MODES = [
  { value: 'demo', label: 'Demo', shortLabel: 'D' },
  { value: 'personal', label: 'Personal', shortLabel: 'P' },
] as const

type ExpandedGroups = Record<ModuleGroup, boolean>

function SidebarContent({
  collapsed = false,
  expandedGroups,
  preferencesReady,
  onGroupExpandedChange,
  onToggleCollapse,
  onNavigate,
  onClose,
  closeButtonRef,
  idPrefix,
}: {
  collapsed?: boolean
  expandedGroups: ExpandedGroups
  preferencesReady: boolean
  onGroupExpandedChange: (group: ModuleGroup, expanded: boolean) => void
  onToggleCollapse?: () => void
  onNavigate?: () => void
  onClose?: () => void
  closeButtonRef?: RefObject<HTMLButtonElement | null>
  idPrefix: 'desktop' | 'mobile'
}) {
  const pathname = usePathname()
  const { mode, setMode, retryMode, switching, switchError } = useWorkspace()
  const [tooltip, setTooltip] = useState<{ label: string; top: number } | null>(null)
  const expandedGroupsRef = useRef(expandedGroups)
  const activeGroup = moduleGroups.find((group) =>
    group.items.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)),
  )

  useEffect(() => {
    expandedGroupsRef.current = expandedGroups
  }, [expandedGroups])

  useEffect(() => {
    if (!preferencesReady || collapsed || !activeGroup || expandedGroupsRef.current[activeGroup.group]) return
    onGroupExpandedChange(activeGroup.group, true)
  }, [activeGroup, collapsed, onGroupExpandedChange, preferencesReady, pathname])

  const showTooltip = (label: string, target: HTMLElement) => {
    if (!collapsed) return
    const bounds = target.getBoundingClientRect()
    setTooltip({ label, top: bounds.top + bounds.height / 2 })
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <div
        className={cn(
          'flex pb-2 pt-3',
          collapsed ? 'flex-col items-center gap-2 px-2' : 'items-center justify-between gap-3 px-4',
        )}
      >
        <Mark inverse compact={collapsed} href="/dashboard" onClick={onNavigate} />
        {onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-white/10 text-paper/70 transition-colors hover:bg-white/[0.06] hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright"
          >
            {collapsed ? <PanelLeftOpen className="size-4" aria-hidden="true" /> : <PanelLeftClose className="size-4" aria-hidden="true" />}
          </button>
        ) : null}
        {onClose ? (
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-white/10 text-paper/75 transition-colors hover:bg-white/[0.06] hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className={collapsed ? 'px-1.5' : 'px-3'}>
        {collapsed ? (
          <div role="group" aria-label="Workspace mode" className="flex justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] p-1">
            {MODES.map((option) => {
              const active = mode === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-label={`${option.label} workspace${active ? ', active' : ''}`}
                  aria-pressed={active}
                  title={`${option.label} workspace`}
                  disabled={switching || active}
                  onClick={() => setMode(option.value)}
                  className={cn(
                    'inline-flex size-7 items-center justify-center rounded text-[10px] font-semibold transition-colors disabled:cursor-default',
                    active ? 'bg-cobalt text-white' : 'text-paper/70 hover:bg-white/[0.06] hover:text-paper',
                  )}
                >
                  {option.shortLabel}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5">
            <span className="eyebrow text-paper/65">Workspace</span>
            <div role="group" aria-label="Workspace mode" className="grid grid-cols-2 gap-0.5 rounded-md bg-black/25 p-0.5">
              {MODES.map((option) => {
                const active = mode === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    disabled={switching || active}
                    onClick={() => setMode(option.value)}
                    className={cn(
                      'rounded px-2 py-1 text-[11px] font-medium leading-none transition-colors',
                      active ? 'bg-cobalt text-white' : 'text-paper/70 hover:bg-white/5 hover:text-paper',
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <nav
        aria-label="Modules"
        className={cn(
          'scrollbar-thin-dark mt-2 min-h-0 flex-1 space-y-1.5 overflow-y-auto pb-1.5',
          collapsed ? 'px-1.5' : 'px-2.5',
        )}
      >
        {moduleGroups.map((group) => {
          const expanded = expandedGroups[group.group]
          const groupIsActive = group.items.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
          const groupId = `${idPrefix}-navigation-${group.group.toLowerCase()}`
          const Chevron = expanded ? ChevronDown : ChevronRight

          return (
            <section key={group.group}>
              <button
                type="button"
                id={`${groupId}-toggle`}
                aria-label={`${expanded ? 'Collapse' : 'Expand'} ${group.label} navigation`}
                aria-describedby={collapsed ? `${idPrefix}-navigation-tooltip` : undefined}
                aria-expanded={expanded}
                aria-controls={groupId}
                title={collapsed ? `${group.label} navigation` : undefined}
                onClick={() => {
                  setTooltip(null)
                  onGroupExpandedChange(group.group, !expanded)
                }}
                onPointerEnter={(event) => showTooltip(group.label, event.currentTarget)}
                onPointerLeave={() => setTooltip(null)}
                onFocus={(event) => showTooltip(group.label, event.currentTarget)}
                onBlur={() => setTooltip(null)}
                className={cn(
                  'group/category flex h-7 w-full items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright',
                  collapsed ? 'justify-center px-0' : 'justify-between px-2',
                  groupIsActive ? 'text-paper' : 'text-paper/65 hover:bg-white/[0.04] hover:text-paper/85',
                )}
              >
                {collapsed ? <span className="sr-only">{group.label}</span> : <span className="eyebrow text-[9.5px] tracking-[0.14em]">{group.label}</span>}
                <Chevron
                  aria-hidden="true"
                  className={cn('size-3 shrink-0 transition-transform duration-200', groupIsActive && 'text-cobalt-bright', collapsed && 'size-3.5')}
                />
              </button>

              <div
                id={groupId}
                role="region"
                aria-labelledby={`${groupId}-toggle`}
                aria-hidden={!expanded}
                inert={!expanded}
                className={cn(
                  'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
                  expanded ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0',
                )}
              >
                <ul className={cn('min-h-0 overflow-hidden', collapsed ? 'space-y-1' : 'space-y-px')}>
                  {group.items.map((item) => {
                    const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
                    const Icon = item.icon
                    return (
                      <li key={item.slug}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? 'page' : undefined}
                          aria-label={collapsed ? item.navLabel : undefined}
                          aria-describedby={collapsed ? `${idPrefix}-navigation-tooltip` : undefined}
                          title={collapsed ? item.navLabel : undefined}
                          onPointerEnter={(event) => showTooltip(item.navLabel, event.currentTarget)}
                          onPointerLeave={() => setTooltip(null)}
                          onFocus={(event) => showTooltip(item.navLabel, event.currentTarget)}
                          onBlur={() => setTooltip(null)}
                          className={cn(
                            'group relative flex h-7 items-center rounded-md text-[12px] leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright',
                            collapsed ? 'justify-center px-0' : 'gap-2.5 px-2',
                            active ? 'bg-white/[0.08] text-paper' : 'text-paper/70 hover:bg-white/[0.05] hover:text-paper',
                          )}
                        >
                          {active ? <span aria-hidden="true" className="absolute inset-y-1 left-0 w-[2px] rounded-full bg-cobalt-bright" /> : null}
                          <span className={cn('tnum w-4 shrink-0 text-[9.5px]', collapsed && 'sr-only', active ? 'text-cobalt-bright' : 'text-paper/55')}>
                            {item.index}
                          </span>
                          <Icon
                            aria-hidden="true"
                            strokeWidth={1.75}
                            className={cn(
                              'size-[15px] shrink-0',
                              active ? 'text-cobalt-bright' : 'text-paper/60 group-hover:text-paper/80',
                            )}
                          />
                          <span className={cn('min-w-0 flex-1 truncate', collapsed && 'sr-only')}>{item.navLabel}</span>
                          {mode === 'demo' && item.badge && !collapsed ? (
                            <span className="tnum rounded-full border border-white/10 bg-white/[0.07] px-1.5 py-0.5 text-[9px] leading-none text-paper/80">
                              <span className="sr-only">Synthetic preview: </span>{item.badge}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </section>
          )
        })}
      </nav>

      <div className={cn('border-t border-white/10', collapsed ? 'px-2 py-2' : 'px-3.5 py-2')}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-1.5">
            <span
              aria-label={mode === 'demo' ? 'Demo workspace active' : 'Personal workspace active'}
              title={mode === 'demo' ? 'Demo workspace · synthetic data' : 'Personal workspace · empty'}
              className={cn('size-2 rounded-full', mode === 'demo' ? 'bg-cobalt-bright' : 'bg-paper/60')}
            />
            <button
              type="button"
              disabled={switching}
              aria-label={switching ? 'Switching workspace' : mode === 'demo' ? 'Open personal workspace' : 'Explore demo workspace'}
              title={switching ? 'Switching workspace' : mode === 'demo' ? 'Open personal workspace' : 'Explore demo workspace'}
              onClick={() => setMode(mode === 'demo' ? 'personal' : 'demo')}
              className="inline-flex size-7 items-center justify-center rounded text-cobalt-bright transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-50"
            >
              <ArrowRightLeft className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-2">
              <span className="relative flex size-2 shrink-0" aria-hidden="true">
                <span className={cn('pulse-soft absolute inline-flex size-full rounded-full', mode === 'demo' ? 'bg-cobalt-bright' : 'bg-paper/40')} />
                <span className={cn('relative inline-flex size-2 rounded-full', mode === 'demo' ? 'bg-cobalt-bright' : 'bg-paper/60')} />
              </span>
              <span className="truncate text-[11px] font-medium text-paper">
                {mode === 'demo' ? 'Demo workspace active' : 'Personal workspace'}
              </span>
            </div>
            <p className="mt-0.5 text-[10.5px] leading-snug text-paper/65">
              {mode === 'demo' ? 'Synthetic data · no real accounts touched' : 'Nothing connected or imported'}
            </p>
            <button
              type="button"
              disabled={switching}
              onClick={() => setMode(mode === 'demo' ? 'personal' : 'demo')}
              className="mt-1 inline-flex items-center gap-1 rounded-sm text-[10px] font-medium uppercase tracking-[0.1em] text-cobalt-bright transition-colors hover:text-white disabled:opacity-50"
            >
              {switching ? 'Switching workspace…' : mode === 'demo' ? 'Open personal workspace' : 'Explore demo workspace'}
              <ArrowRight className="size-3" aria-hidden="true" />
            </button>
          </>
        )}
        {switchError && (
          <div className={cn('mt-2 text-[10px] leading-relaxed text-paper/80', collapsed && 'px-0.5 text-center')} role="alert">
            <p>{switchError}</p>
            <button type="button" onClick={retryMode} disabled={switching} className="mt-1 rounded-sm font-semibold text-cobalt-bright underline underline-offset-2">
              Retry workspace switch
            </button>
          </div>
        )}
      </div>

      {collapsed && tooltip ? (
        <span
          id={`${idPrefix}-navigation-tooltip`}
          role="tooltip"
          className="pointer-events-none fixed z-[70] -translate-y-1/2 rounded-md border border-white/10 bg-navy-raised px-2.5 py-1.5 text-[11px] font-medium text-paper shadow-lg"
          style={{ top: tooltip.top, left: '5.25rem' }}
        >
          {tooltip.label}
        </span>
      ) : null}
    </div>
  )
}

export function SidebarDesktop({
  collapsed,
  expandedGroups,
  preferencesReady,
  onGroupExpandedChange,
  onToggleCollapse,
}: {
  collapsed: boolean
  expandedGroups: ExpandedGroups
  preferencesReady: boolean
  onGroupExpandedChange: (group: ModuleGroup, expanded: boolean) => void
  onToggleCollapse: () => void
}) {
  return (
    <aside
      aria-label="Workspace navigation"
      className={cn(
        'fixed inset-y-0 left-0 z-40 hidden lg:flex flex-col bg-navy text-paper transition-[width] duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-[15rem]',
      )}
    >
      <SidebarContent
        collapsed={collapsed}
        expandedGroups={expandedGroups}
        preferencesReady={preferencesReady}
        onGroupExpandedChange={onGroupExpandedChange}
        onToggleCollapse={onToggleCollapse}
        idPrefix="desktop"
      />
    </aside>
  )
}

export function SidebarDrawer({
  onClose,
  expandedGroups,
  preferencesReady,
  onGroupExpandedChange,
}: {
  onClose: () => void
  expandedGroups: ExpandedGroups
  preferencesReady: boolean
  onGroupExpandedChange: (group: ModuleGroup, expanded: boolean) => void
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    closeButtonRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'),
      ).filter((element) => !element.closest('[inert]') && element.getClientRects().length > 0)
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      ref={dialogRef}
      id="mobile-navigation-dialog"
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Workspace navigation"
      tabIndex={-1}
    >
      <button type="button" className="absolute inset-0 bg-navy/65 backdrop-blur-sm" onClick={onClose} aria-label="Close navigation drawer" />
      <aside className="absolute inset-y-0 left-0 flex w-[15.75rem] max-w-[86vw] flex-col bg-navy text-paper shadow-2xl">
        <SidebarContent
          expandedGroups={expandedGroups}
          preferencesReady={preferencesReady}
          onGroupExpandedChange={onGroupExpandedChange}
          onNavigate={onClose}
          onClose={onClose}
          closeButtonRef={closeButtonRef}
          idPrefix="mobile"
        />
      </aside>
    </div>
  )
}
