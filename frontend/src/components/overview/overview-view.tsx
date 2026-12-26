'use client'

import { DemoOverview } from '@/components/overview/demo-overview'
import { PersonalOverview } from '@/components/overview/personal-overview'
import { useWorkspace } from '@/components/workspace/workspace-provider'

export function OverviewView() {
  const { mode } = useWorkspace()
  return mode === 'demo' ? <DemoOverview /> : <PersonalOverview />
}
