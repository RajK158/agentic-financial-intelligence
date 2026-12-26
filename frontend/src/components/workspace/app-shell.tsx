'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { SidebarDesktop, SidebarDrawer } from '@/components/workspace/sidebar'
import { Topbar } from '@/components/workspace/topbar'
import { moduleGroups, type ModuleGroup } from '@/lib/modules'
import { cn } from '@/lib/utils'

const COLLAPSED_STORAGE_KEY = 'afip.sidebar.collapsed.v1'
const GROUPS_STORAGE_KEY = 'afip.sidebar.groups.v1'

type ExpandedGroups = Record<ModuleGroup, boolean>
type SidebarPreferences = { collapsed: boolean; expandedGroups: ExpandedGroups; ready: boolean }

function initialExpandedGroups(): ExpandedGroups {
  return Object.fromEntries(moduleGroups.map((group) => [group.group, true])) as ExpandedGroups
}

const serverPreferences: SidebarPreferences = {
  collapsed: false,
  expandedGroups: initialExpandedGroups(),
  ready: false,
}

let clientPreferences: SidebarPreferences | null = null
const preferenceSubscribers = new Set<() => void>()

function readClientPreferences(): SidebarPreferences {
  const expandedGroups = initialExpandedGroups()
  let collapsed = false
  try {
    collapsed = window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === 'true'
    const rawGroups = window.localStorage.getItem(GROUPS_STORAGE_KEY)
    if (rawGroups) {
      const stored = JSON.parse(rawGroups) as Record<string, unknown>
      if (stored && typeof stored === 'object') {
        for (const group of moduleGroups) {
          const storedValue = stored[group.group]
          if (typeof storedValue === 'boolean') expandedGroups[group.group] = storedValue
        }
      }
    }
  } catch {
    // Invalid or unavailable local preferences leave the expanded defaults in place.
  }
  return { collapsed, expandedGroups, ready: true }
}

function getClientPreferences(): SidebarPreferences {
  if (typeof window === 'undefined') return serverPreferences
  if (!clientPreferences) clientPreferences = readClientPreferences()
  return clientPreferences
}

function getServerPreferences() {
  return serverPreferences
}

function notifyPreferenceSubscribers() {
  for (const subscriber of preferenceSubscribers) subscriber()
}

function handleStorageChange(event: StorageEvent) {
  if (event.key !== null && event.key !== COLLAPSED_STORAGE_KEY && event.key !== GROUPS_STORAGE_KEY) return
  clientPreferences = readClientPreferences()
  notifyPreferenceSubscribers()
}

function subscribeToPreferences(subscriber: () => void) {
  preferenceSubscribers.add(subscriber)
  if (preferenceSubscribers.size === 1 && typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorageChange)
  }
  return () => {
    preferenceSubscribers.delete(subscriber)
    if (preferenceSubscribers.size === 0 && typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorageChange)
    }
  }
}

function updatePreferences(update: (previous: SidebarPreferences) => SidebarPreferences) {
  const previous = getClientPreferences()
  const next = update(previous)
  if (next === previous) return
  clientPreferences = { ...next, ready: true }
  try {
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, String(clientPreferences.collapsed))
    window.localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(clientPreferences.expandedGroups))
  } catch {
    // Sidebar preferences are optional and never block navigation.
  }
  notifyPreferenceSubscribers()
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [navOpen, setNavOpen] = useState(false)
  const preferences = useSyncExternalStore(subscribeToPreferences, getClientPreferences, getServerPreferences)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const drawerWasOpen = useRef(false)

  const setGroupExpanded = useCallback((group: ModuleGroup, expanded: boolean) => {
    updatePreferences((previous) => {
      if (previous.expandedGroups[group] === expanded) return previous
      return { ...previous, expandedGroups: { ...previous.expandedGroups, [group]: expanded } }
    })
  }, [])

  const toggleSidebar = useCallback(() => {
    updatePreferences((previous) => ({ ...previous, collapsed: !previous.collapsed }))
  }, [])
  const closeDrawer = useCallback(() => setNavOpen(false), [])

  useEffect(() => {
    if (!navOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [navOpen])

  useEffect(() => {
    if (!navOpen && drawerWasOpen.current) menuButtonRef.current?.focus()
    drawerWasOpen.current = navOpen
  }, [navOpen])

  return (
    <div className="afip-workspace min-h-dvh bg-paper font-sans text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>

      <SidebarDesktop
        collapsed={preferences.collapsed}
        expandedGroups={preferences.expandedGroups}
        preferencesReady={preferences.ready}
        onGroupExpandedChange={setGroupExpanded}
        onToggleCollapse={toggleSidebar}
      />
      {navOpen ? (
        <SidebarDrawer
          onClose={closeDrawer}
          expandedGroups={preferences.expandedGroups}
          preferencesReady={preferences.ready}
          onGroupExpandedChange={setGroupExpanded}
        />
      ) : null}

      <div className={cn('transition-[padding] duration-300 ease-in-out', preferences.collapsed ? 'lg:pl-16' : 'lg:pl-[15rem]')}>
        <Topbar onOpenNav={() => setNavOpen(true)} navButtonRef={menuButtonRef} navOpen={navOpen} />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1440px] px-4 pb-9 pt-5 outline-none sm:px-6 lg:px-7 lg:pt-6"
        >
          {children}
        </main>
        <footer className="mx-auto flex w-full max-w-[1440px] flex-col gap-1.5 border-t border-ink/10 px-4 py-4 text-[11px] leading-relaxed text-ink/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-7">
          <p>
            AFIP preview · Demo figures are synthetic. Personal workspace data stays empty until you add it.
          </p>
          <p className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-ink/55">
            No live connections · no AI or monitoring jobs running
          </p>
        </footer>
      </div>
    </div>
  )
}
