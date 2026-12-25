'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ENTRY_MODES, type EntryModeId } from '@/lib/onboarding'
import type { OnboardingPreference } from '@/lib/api-client'
import { useOnboardingSession } from '@/components/auth/route-access-gate'
import { EntryStep } from './entry-step'
import { FlowFooter, FlowHeader, type FlowStep } from './flow-chrome'
import { WorkspaceStep } from './workspace-step'

type PendingFocus = 'entry' | 'workspace'
const TO_PREFERENCE: Record<EntryModeId, OnboardingPreference> = {
  connect: 'connect_accounts', import: 'import_statements', demo: 'explore_demo', skip: 'skip',
}
const FROM_PREFERENCE: Record<OnboardingPreference, EntryModeId> = {
  connect_accounts: 'connect', import_statements: 'import', explore_demo: 'demo', skip: 'skip',
}

export function OnboardingFlow() {
  const router = useRouter()
  const session = useOnboardingSession()
  const [step, setStep] = useState<FlowStep>('entry')
  const [mode, setMode] = useState<EntryModeId>(() => session.preference ? FROM_PREFERENCE[session.preference] : 'demo')
  const [focusTick, setFocusTick] = useState(0)
  const focusTarget = useRef<PendingFocus | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busyRef = useRef(false)

  const requestFocus = useCallback((target: PendingFocus) => {
    focusTarget.current = target
    setFocusTick((tick) => tick + 1)
  }, [])

  useEffect(() => {
    if (!focusTick || !focusTarget.current) return
    window.scrollTo(0, 0)
    const headingId = focusTarget.current === 'entry' ? 'entry-heading' : 'workspace-heading'
    document.getElementById(headingId)?.focus({ preventScroll: true })
    focusTarget.current = null
  }, [focusTick])

  const handleContinue = useCallback(async () => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setError(null)
    try {
      const response = await fetch('/api/session/onboarding/selection', {
        method: 'PUT', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preference: TO_PREFERENCE[mode] }),
      })
      const result = await response.json() as { error?: string; completed?: boolean }
      if (!response.ok) {
        if (response.status === 409) { router.replace('/dashboard'); router.refresh(); return }
        throw new Error(result.error || 'AFIP could not save your selection. Try again.')
      }
      if (result.completed) { router.replace('/dashboard'); router.refresh(); return }
      setStep('workspace')
      requestFocus('workspace')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'AFIP could not save your selection. Try again.')
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }, [mode, requestFocus, router])

  const handleComplete = useCallback(async () => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setError(null)
    try {
      const response = await fetch('/api/session/onboarding/complete', {
        method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preference: TO_PREFERENCE[mode] }),
      })
      const result = await response.json() as { error?: string; completed?: boolean; preference?: OnboardingPreference }
      if (!response.ok || !result.completed || result.preference !== TO_PREFERENCE[mode]) {
        if (response.status === 409) { router.replace('/dashboard'); router.refresh(); return }
        throw new Error(result.error || 'AFIP could not finish onboarding. Try again.')
      }
      router.replace('/dashboard')
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'AFIP could not finish onboarding. Try again.')
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }, [mode, router])

  const handleBack = useCallback(() => {
    if (busyRef.current) return
    setError(null)
    setStep('entry')
    requestFocus('entry')
  }, [requestFocus])

  const handleSwitchMode = useCallback((next: EntryModeId) => {
    if (busyRef.current) return
    setError(null)
    setMode(next)
    requestFocus('workspace')
  }, [requestFocus])

  const selected = ENTRY_MODES.find((option) => option.id === mode) ?? ENTRY_MODES[2]

  return (
    <div className="onboarding-v0 relative isolate flex min-h-svh flex-col bg-background text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="mx-auto flex h-full w-full max-w-[1320px] justify-between px-10">
          {Array.from({ length: 11 }).map((_, index) => <span key={index} className="h-full w-px bg-foreground/[0.035]" />)}
        </div>
      </div>
      <FlowHeader step={step} />
      <main className="relative flex-1">
        {step === 'entry' ? (
          <EntryStep option={selected} mode={mode} onSelect={setMode} onContinue={handleContinue} busy={busy} error={error} />
        ) : (
          <WorkspaceStep option={selected} onBack={handleBack} onSwitchMode={handleSwitchMode} onComplete={handleComplete} busy={busy} error={error} />
        )}
      </main>
      <FlowFooter step={step} />
    </div>
  )
}
