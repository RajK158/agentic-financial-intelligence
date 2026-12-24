'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { Move, RotateCcw } from 'lucide-react'
import type { VaultApi } from './vault-scene'

const VaultCanvas = dynamic(() => import('./vault-scene'), { ssr: false })

type VaultStageProps = {
  activeLayer: number | null
  layerLabel: string | null
}

type Support = 'checking' | 'supported' | 'unsupported'

class VaultBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function VaultLoading() {
  return (
    <div className="v3-vault-loading" role="status">
      <i aria-hidden="true" />
      <span>Preparing 3D model</span>
    </div>
  )
}

function VaultFallback() {
  return (
    <div className="v3-vault-fallback">
      <Image
        src="/images/security-vault.webp"
        alt="Architectural cutaway of a layered financial data vault with a cobalt-lit protected core"
        width={1344}
        height={756}
        loading="lazy"
        decoding="async"
      />
      <span>Static illustration · WebGL unavailable</span>
    </div>
  )
}

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const context = (canvas.getContext('webgl2') ||
      canvas.getContext('webgl')) as WebGLRenderingContext | null
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

export default function VaultStage({ activeLayer, layerLabel }: VaultStageProps) {
  const figureRef = useRef<HTMLElement>(null)
  const apiRef: RefObject<VaultApi | null> = useRef<VaultApi | null>(null)
  const [support, setSupport] = useState<Support>('checking')
  const [reducedMotion, setReducedMotion] = useState(false)
  const [nearView, setNearView] = useState(false)
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [resetSignal, setResetSignal] = useState(0)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const applyMotion = () => setReducedMotion(motionQuery.matches)
    motionQuery.addEventListener('change', applyMotion)

    const applyVisibility = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', applyVisibility)
    const initialSync = window.setTimeout(() => {
      setSupport(detectWebGL() ? 'supported' : 'unsupported')
      applyMotion()
      applyVisibility()
    }, 0)

    return () => {
      window.clearTimeout(initialSync)
      motionQuery.removeEventListener('change', applyMotion)
      document.removeEventListener('visibilitychange', applyVisibility)
    }
  }, [])

  useEffect(() => {
    const element = figureRef.current
    if (!element) return
    if (typeof window.IntersectionObserver !== 'function') {
      const frame = window.requestAnimationFrame(() => {
        setNearView(true)
        setInView(true)
      })
      return () => window.cancelAnimationFrame(frame)
    }
    const mountObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearView(true)
          mountObserver.disconnect()
        }
      },
      { rootMargin: '500px 0px' },
    )
    const viewObserver = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.01 },
    )
    mountObserver.observe(element)
    viewObserver.observe(element)
    return () => {
      mountObserver.disconnect()
      viewObserver.disconnect()
    }
  }, [])

  const requestReset = useCallback(() => setResetSignal((value) => value + 1), [])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const api = apiRef.current
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault()
        api?.rotateBy(-0.22, 0)
        break
      case 'ArrowRight':
        event.preventDefault()
        api?.rotateBy(0.22, 0)
        break
      case 'ArrowUp':
        event.preventDefault()
        api?.rotateBy(0, -0.11)
        break
      case 'ArrowDown':
        event.preventDefault()
        api?.rotateBy(0, 0.11)
        break
      case 'Home':
      case 'r':
      case 'R':
        event.preventDefault()
        requestReset()
        break
    }
  }

  const lastTapRef = useRef(0)

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (support !== 'supported' || !event.isPrimary || event.button !== 0) return
    const now = performance.now()
    if (now - lastTapRef.current < 340) {
      lastTapRef.current = 0
      requestReset()
      return
    }
    lastTapRef.current = now
  }

  const interactive = support === 'supported'
  let stageContent: ReactNode
  if (support === 'unsupported') {
    stageContent = <VaultFallback />
  } else if (nearView) {
    stageContent = (
      <VaultBoundary fallback={<VaultFallback />}>
        <VaultCanvas
          active={inView && pageVisible}
          activeLayer={activeLayer}
          reducedMotion={reducedMotion}
          resetSignal={resetSignal}
          apiRef={apiRef}
        />
      </VaultBoundary>
    )
  } else {
    stageContent = <VaultLoading />
  }

  return (
    <figure className="v3-vault" ref={figureRef}>
      <div className="v3-vault-meta" aria-hidden="true">
        <span>
          <i /> PLANNED ARCHITECTURE
        </span>
        <span>FIG. 06 / NESTED PROTECTION</span>
      </div>
      <div className="v3-vault-stage">
        <div
          className="v3-vault-surface"
          data-interactive={interactive}
          tabIndex={interactive ? 0 : -1}
          role={interactive ? 'group' : undefined}
          aria-roledescription={interactive ? '3D model viewer' : undefined}
          aria-label={
            interactive
              ? 'Interactive 3D vault. Drag, or use the arrow keys, to rotate. Press R or Home to reset the view.'
              : undefined
          }
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
        >
          {stageContent}
          {interactive && activeLayer !== null && layerLabel && (
            <div className="v3-vault-layer-tag" aria-hidden="true">
              <span>LAYER {String(activeLayer + 1).padStart(2, '0')}</span>
              {layerLabel}
            </div>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {activeLayer !== null && layerLabel
            ? `Highlighting layer ${activeLayer + 1} of 6: ${layerLabel}.`
            : 'Showing all six protection layers.'}
        </p>
      </div>
      {interactive && (
        <div className="v3-vault-controls">
          <span className="v3-vault-hint">
            <Move size={13} aria-hidden="true" />
            Drag to explore
          </span>
          <div className="v3-vault-actions">
            <span className="v3-vault-secondary" aria-hidden="true">
              Double-click to reset
            </span>
            <button
              type="button"
              className="v3-vault-reset"
              onClick={requestReset}
              disabled={!nearView}
            >
              <RotateCcw size={12} aria-hidden="true" />
              Reset view
            </button>
          </div>
        </div>
      )}
    </figure>
  )
}
