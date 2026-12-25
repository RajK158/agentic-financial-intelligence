'use client'

import { useId } from 'react'
import { DEMO_ANOMALY_INDEX, DEMO_SERIES } from '@/lib/onboarding'
import { cn } from '@/lib/utils'

const VIEW_WIDTH = 360
const VIEW_HEIGHT = 72
const PAD_Y = 8

const min = Math.min(...DEMO_SERIES)
const max = Math.max(...DEMO_SERIES)
const span = max - min || 1

const POINTS = DEMO_SERIES.map((value, index) => ({
  x: (index / (DEMO_SERIES.length - 1)) * VIEW_WIDTH,
  y: PAD_Y + (1 - (value - min) / span) * (VIEW_HEIGHT - PAD_Y * 2),
}))

const LINE_POINTS = POINTS.map(
  (point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`,
).join(' ')

const AREA_PATH = `M0,${VIEW_HEIGHT} L${POINTS.map(
  (point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`,
).join(' L')} L${VIEW_WIDTH},${VIEW_HEIGHT} Z`

const ANOMALY = POINTS[DEMO_ANOMALY_INDEX]

export function DemoSparkline({ className }: { className?: string }) {
  const gradientId = `afip-spark-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <div className={cn('relative', className)} aria-hidden="true">
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={AREA_PATH} fill={`url(#${gradientId})`} />
        <polyline
          points={LINE_POINTS}
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        aria-hidden="true"
        className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal ring-4 ring-signal/25"
        style={{
          left: `${(ANOMALY.x / VIEW_WIDTH) * 100}%`,
          top: `${(ANOMALY.y / VIEW_HEIGHT) * 100}%`,
        }}
      />
    </div>
  )
}
