import {
  FileSpreadsheet,
  FlaskConical,
  Landmark,
  SquareDashed,
  type LucideIcon,
} from 'lucide-react'

export type EntryModeId = 'connect' | 'import' | 'demo' | 'skip'

export type StatusTone = 'pending' | 'ready' | 'empty'

export type EntryAvailability = 'upcoming' | 'available'

export type EntryMode = {
  id: EntryModeId
  index: string
  title: string
  description: string
  meta: string
  availability: EntryAvailability
  badge: string
  icon: LucideIcon
  cta: string
  briefing: {
    title: string
    body: string
    tags: string[]
  }
  workspace: {
    kicker: string
    headline: {
      before: string
      em: string
      after: string
    }
    body: string
    status: {
      badge: string
      tone: StatusTone
      title: string
      subtitle: string
      points: string[]
    }
  }
}

export const ENTRY_MODES: EntryMode[] = [
  {
    id: 'connect',
    index: '01',
    title: 'Connect accounts',
    description: 'Link your banks, cards, and investments for one live, reconciled picture.',
    meta: 'Read-only · Reversible',
    availability: 'upcoming',
    badge: 'Coming soon',
    icon: Landmark,
    cta: 'Continue with connections',
    briefing: {
      title: 'Read-only. Fully in view.',
      body: "Bank connectivity is coming soon. When it becomes available, you'll choose institutions and approve read-only access through your bank.",
      tags: ['Read-only', 'Bank-approved', 'Reversible'],
    },
    workspace: {
      kicker: 'Workspace · Connection pending',
      headline: { before: 'The secure link opens ', em: 'next.', after: '' },
      body: "Bank connectivity isn't switched on in this build — so we won't pretend it is. We've saved Connect accounts as your preferred start: the moment read-only connectivity opens, it'll be waiting here for you.",
      status: {
        badge: 'Coming soon',
        tone: 'pending',
        title: 'Connect accounts',
        subtitle: 'Saved as your preferred start',
        points: [
          'Read-only — AFIP can see, never move money',
          'You approve every institution at your bank',
          'Disconnect an institution at any time',
        ],
      },
    },
  },
  {
    id: 'import',
    index: '02',
    title: 'Import statements',
    description: 'Bring in CSV or OFX exports to rebuild your transaction history.',
    meta: 'CSV · OFX',
    availability: 'upcoming',
    badge: 'Coming soon',
    icon: FileSpreadsheet,
    cta: 'Continue with import',
    briefing: {
      title: 'Bring your own history.',
      body: 'Statement import is coming soon. When it becomes available, you will be able to review mapped rows before any records are saved.',
      tags: ['CSV & OFX', 'Review first', 'No bank login'],
    },
    workspace: {
      kicker: 'Workspace · Import pending',
      headline: { before: 'Statement import is ', em: 'coming soon.', after: '' },
      body: "CSV and OFX ingestion isn't switched on in this build. We've saved Import statements as your preferred start — when it opens, drop in a statement and AFIP will map each line into your ledger.",
      status: {
        badge: 'Coming soon',
        tone: 'pending',
        title: 'Import statements',
        subtitle: 'Saved as your preferred start',
        points: [
          'CSV and OFX files supported',
          'Preview every mapped row before committing',
          'No bank login required',
        ],
      },
    },
  },
  {
    id: 'demo',
    index: '03',
    title: 'Explore demo',
    description: 'Try AFIP with a synthetic financial life. Nothing real is touched.',
    meta: 'Synthetic data · No setup',
    availability: 'available',
    badge: 'Available now',
    icon: FlaskConical,
    cta: 'Enter the demo workspace',
    briefing: {
      title: 'Meet AFIP, risk-free.',
      body: 'Explore a clearly labeled synthetic preview. The sample figures are illustrative and are separate from your personal workspace.',
      tags: ['Synthetic only', 'No setup', 'Safe to explore'],
    },
    workspace: {
      kicker: 'Demo workspace · Synthetic data',
      headline: { before: 'Your demo desk is ', em: 'ready.', after: '' },
      body: 'A financial life, generated for exploration. Every account, merchant, and amount is invented — nothing is linked to you, and nothing you do can touch real money.',
      status: {
        badge: 'Ready now',
        tone: 'ready',
        title: 'Demo workspace',
        subtitle: 'Synthetic data only',
        points: [
          '3 accounts, 1,284 synthetic transactions',
          'Illustrative sample figures only',
          'Every figure clearly labeled as synthetic',
        ],
      },
    },
  },
  {
    id: 'skip',
    index: '04',
    title: 'Skip for now',
    description: "Open an empty workspace and set things up whenever you're ready.",
    meta: 'Empty · Your pace',
    availability: 'available',
    badge: 'Available now',
    icon: SquareDashed,
    cta: 'Skip to an empty workspace',
    briefing: {
      title: 'An empty ledger, your pace.',
      body: 'Start with a quiet workspace and nothing to review. Add accounts or import statements later — whenever the timing feels right.',
      tags: ['Empty', 'No data needed', 'Change anytime'],
    },
    workspace: {
      kicker: 'Workspace · Empty',
      headline: { before: 'A clean slate, ', em: 'as requested.', after: '' },
      body: "Your personal workspace starts empty, with no accounts or imports. Bank connections and statement import are coming soon.",
      status: {
        badge: 'Empty',
        tone: 'empty',
        title: 'Empty workspace',
        subtitle: 'No data, no connections',
        points: [
          'No accounts connected',
          'No statements imported',
          'No demo data loaded',
        ],
      },
    },
  },
]

export const DEMO_SERIES = [
  14, 15, 14, 18, 17, 22, 21, 25, 24, 29, 28, 33, 31, 36, 28, 34, 36, 35, 40,
  42, 46, 48,
]

export const DEMO_ANOMALY_INDEX = 14
