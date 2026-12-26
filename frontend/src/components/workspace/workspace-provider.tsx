'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { useOnboardingSession } from '@/components/auth/route-access-gate'
import { DEFAULT_PERIOD } from '@/lib/finance/selectors'
import type { PeriodKey, WorkspaceMode } from '@/lib/finance/types'

interface WorkspaceContextValue {
  mode: WorkspaceMode
  setMode: (mode: WorkspaceMode) => void
  retryMode: () => void
  period: PeriodKey
  setPeriod: (period: PeriodKey) => void
  switching: boolean
  switchError: string | null
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const session = useOnboardingSession()
  const [mode, setModeState] = useState<WorkspaceMode>(session.workspaceMode)
  const [period, setPeriod] = useState<PeriodKey>(DEFAULT_PERIOD)
  const [switching, setSwitching] = useState(false)
  const [switchError, setSwitchError] = useState<string | null>(null)
  const inFlight = useRef(false)
  const lastRequestedMode = useRef<WorkspaceMode | null>(null)

  const setMode = useCallback((next: WorkspaceMode) => {
    if (inFlight.current || next === mode) return
    inFlight.current = true
    lastRequestedMode.current = next
    setSwitching(true)
    setSwitchError(null)
    void (async () => {
      try {
        const response = await fetch('/api/session/workspace', {
          method: 'PUT', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: next }),
        })
        const result = await response.json() as { mode?: WorkspaceMode; error?: string }
        if (!response.ok || result.mode !== next) throw new Error(result.error || 'AFIP could not confirm the workspace switch. Try again.')
        setModeState(result.mode)
        setPeriod(DEFAULT_PERIOD)
        window.scrollTo(0, 0)
      } catch (error) {
        setSwitchError(error instanceof Error ? error.message : 'AFIP could not switch workspaces. Your current workspace is unchanged.')
      } finally {
        inFlight.current = false
        setSwitching(false)
      }
    })()
  }, [mode])

  const retryMode = useCallback(() => {
    if (lastRequestedMode.current) setMode(lastRequestedMode.current)
  }, [setMode])

  const value = useMemo(
    () => ({ mode, setMode, retryMode, period, setPeriod, switching, switchError }),
    [mode, setMode, retryMode, period, switching, switchError],
  )

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) throw new Error('useWorkspace must be used within a WorkspaceProvider')
  return context
}
