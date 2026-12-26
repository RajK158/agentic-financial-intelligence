'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'
import { ArrowRight, Bell, Menu } from 'lucide-react'
import { useWorkspace } from '@/components/workspace/workspace-provider'
import { notices } from '@/lib/finance/demo-data'
import { getModuleByPath } from '@/lib/modules'
import { cn } from '@/lib/utils'

export function Topbar({ onOpenNav, navButtonRef, navOpen }: { onOpenNav: () => void; navButtonRef: RefObject<HTMLButtonElement | null>; navOpen: boolean }) {
  const pathname = usePathname()
  const { mode } = useWorkspace()
  const current = getModuleByPath(pathname)
  const [panelOpen, setPanelOpen] = useState(false)
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set())
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!panelOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setPanelOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPanelOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [panelOpen])

  const isDemo = mode === 'demo'
  const visibleNotices = isDemo ? notices : []
  const unreadCount = visibleNotices.filter((notice) => !notice.read && !readIds.has(notice.id)).length
  const markAllRead = () => setReadIds(new Set(visibleNotices.map((notice) => notice.id)))

  return (
    <header className="sticky top-0 z-30 flex h-[3.25rem] items-center justify-between gap-3 border-b border-ink/10 bg-paper/85 px-4 backdrop-blur-md sm:px-6 lg:px-7">
      <div className="flex min-w-0 items-center gap-2.5">
        <button ref={navButtonRef} type="button" onClick={onOpenNav} aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={navOpen} aria-controls={navOpen ? 'mobile-navigation-dialog' : undefined} className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-ink/12 bg-surface text-ink transition-colors hover:bg-ink/[0.04] lg:hidden">
          <Menu className="size-4" aria-hidden="true" />
        </button>
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-2 text-xs">
            <li className="hidden text-ink/60 sm:block">Workspace</li>
            <li aria-hidden="true" className="hidden text-ink/40 sm:block">/</li>
            <li className="flex min-w-0 items-center gap-2"><span className="tnum text-[10px] font-medium tracking-[0.14em] text-cobalt">{current.index}</span><span className="truncate font-medium text-ink">{current.name}</span></li>
          </ol>
        </nav>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <span className={cn('inline-flex shrink-0 items-center gap-2 rounded-full px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] sm:px-3', isDemo ? 'bg-navy text-paper' : 'border border-ink/15 bg-surface text-ink/65')}>
          <span aria-hidden="true" className={cn('size-1.5', isDemo ? 'bg-cobalt-bright' : 'bg-ink/30')} />
          <span className="sm:hidden">{isDemo ? 'Demo' : 'Personal'}</span>
          <span className="hidden sm:inline">{isDemo ? 'Demo workspace · synthetic data' : 'Personal workspace · empty'}</span>
        </span>

        {isDemo && (
          <div ref={containerRef} className="relative">
            <button type="button" aria-label={unreadCount > 0 ? `Simulated demo notices, ${unreadCount} unread` : 'Simulated demo notices'} aria-haspopup="true" aria-expanded={panelOpen} aria-controls="notices-panel" onClick={() => setPanelOpen(!panelOpen)} className="relative inline-flex size-9 items-center justify-center rounded-md text-ink/65 transition-colors hover:bg-ink/5 hover:text-ink">
              <Bell className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
              {unreadCount > 0 && <span aria-hidden="true" className="tnum absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-cobalt text-[9px] font-semibold leading-none text-white">{unreadCount}</span>}
            </button>
            {panelOpen && (
              <div id="notices-panel" role="region" aria-label="Simulated demo notices" className="absolute right-0 top-[calc(100%+0.7rem)] z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-ink/12 bg-surface shadow-[0_20px_55px_-16px_rgba(13,24,34,0.35)]">
                <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-3">
                  <div><p className="eyebrow text-ink/60">Simulated demo events</p><p className="mt-1 text-xs text-ink/65">Illustrative only · no monitoring job is running</p></div>
                  <button type="button" onClick={markAllRead} disabled={unreadCount === 0} className="shrink-0 rounded-sm text-[11px] font-medium text-cobalt underline-offset-4 hover:underline disabled:text-ink/30 disabled:no-underline">Mark all read</button>
                </div>
                <ul className="max-h-80 divide-y divide-ink/8 overflow-y-auto">
                  {visibleNotices.map((notice) => {
                    const read = notice.read || readIds.has(notice.id)
                    return <li key={notice.id}><Link href={notice.href} onClick={() => setPanelOpen(false)} className="flex gap-3 px-4 py-3 transition-colors hover:bg-ink/[0.035]"><span aria-hidden="true" className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', read ? 'bg-ink/20' : 'bg-cobalt')} /><span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-3"><span className={cn('text-[13px] leading-snug', read ? 'text-ink/65' : 'font-medium text-ink')}>{notice.title}{!read && <span className="sr-only"> · unread</span>}</span><span className="shrink-0 text-[10px] uppercase tracking-[0.1em] text-ink/65">{notice.time}</span></span><span className="mt-0.5 block text-xs leading-relaxed text-ink/70">{notice.body}</span><span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink/65">{notice.source} · simulated</span></span></Link></li>
                  })}
                </ul>
                <div className="border-t border-ink/10 px-4 py-2.5"><Link href="/monitoring" onClick={() => setPanelOpen(false)} className="inline-flex items-center gap-1.5 text-xs font-medium text-ink transition-colors hover:text-cobalt">Open monitoring <ArrowRight className="size-3.5" aria-hidden="true" /></Link></div>
              </div>
            )}
          </div>
        )}
        <UserButton appearance={{ elements: { avatarBox: 'h-8 w-8', userButtonTrigger: 'rounded-full focus-visible:ring-2 focus-visible:ring-cobalt' } }} />
      </div>
    </header>
  )
}
