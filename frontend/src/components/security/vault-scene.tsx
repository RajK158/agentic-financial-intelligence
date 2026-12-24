'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import VaultModel from './vault-model'

export type VaultApi = {
  rotateBy: (dTheta: number, dPhi: number) => void
}

export const HOME_POSITION: [number, number, number] = [5.1, 3.75, 7.7]
const HOME_TARGET = new THREE.Vector3(0, 0, 0)
const IDLE_RESUME_MS = 2400
const RESET_DURATION_MS = 720
const MIN_POLAR = Math.PI * 0.2
const MAX_POLAR = Math.PI * 0.7

type OrbitControlsRef = ComponentRef<typeof OrbitControls>

function CameraRig({
  reducedMotion,
  resetSignal,
  apiRef,
}: {
  reducedMotion: boolean
  resetSignal: number
  apiRef: RefObject<VaultApi | null>
}) {
  const controlsRef = useRef<OrbitControlsRef | null>(null)
  const { camera } = useThree()
  const [userActive, setUserActive] = useState(false)
  const [resetting, setResetting] = useState(false)
  const idleTimer = useRef<number | null>(null)
  const tweenRef = useRef<{ from: THREE.Vector3; start: number } | null>(null)
  const home = useMemo(() => new THREE.Vector3(...HOME_POSITION), [])

  const clearIdleTimer = useCallback(() => {
    if (idleTimer.current !== null) {
      window.clearTimeout(idleTimer.current)
      idleTimer.current = null
    }
  }, [])

  const pauseAutoRotate = useCallback(() => {
    setUserActive(true)
    clearIdleTimer()
    idleTimer.current = window.setTimeout(() => {
      setUserActive(false)
      idleTimer.current = null
    }, IDLE_RESUME_MS)
  }, [clearIdleTimer])

  useEffect(() => clearIdleTimer, [clearIdleTimer])

  useEffect(() => {
    if (!resetSignal) return
    const controls = controlsRef.current
    if (!controls) return
    clearIdleTimer()
    setUserActive(false)
    const momentum = controls as unknown as {
      _sphericalDelta?: { set: (x: number, y: number, z: number) => void }
    }
    momentum._sphericalDelta?.set(0, 0, 0)
    tweenRef.current = { from: camera.position.clone(), start: performance.now() }
    setResetting(true)
  }, [resetSignal, camera, clearIdleTimer])

  useFrame(() => {
    const tween = tweenRef.current
    if (!tween) return
    const progress = Math.min(1, (performance.now() - tween.start) / RESET_DURATION_MS)
    const eased =
      progress < 0.5 ? 4 * progress ** 3 : 1 - Math.pow(-2 * progress + 2, 3) / 2
    camera.position.lerpVectors(tween.from, home, eased)
    camera.lookAt(HOME_TARGET)
    if (progress >= 1) {
      tweenRef.current = null
      const controls = controlsRef.current
      if (controls) {
        const momentum = controls as unknown as {
          _sphericalDelta?: { set: (x: number, y: number, z: number) => void }
        }
        momentum._sphericalDelta?.set(0, 0, 0)
        controls.target.copy(HOME_TARGET)
        controls.update()
      }
      setResetting(false)
    }
  })

  useEffect(() => {
    const api: VaultApi = {
      rotateBy: (dTheta, dPhi) => {
        const controls = controlsRef.current
        if (!controls || tweenRef.current) return
        const offset = camera.position.clone().sub(controls.target)
        const spherical = new THREE.Spherical().setFromVector3(offset)
        spherical.theta += dTheta
        spherical.phi = THREE.MathUtils.clamp(spherical.phi + dPhi, MIN_POLAR, MAX_POLAR)
        offset.setFromSpherical(spherical)
        camera.position.copy(controls.target).add(offset)
        camera.lookAt(controls.target)
        controls.update()
        pauseAutoRotate()
      },
    }
    apiRef.current = api
    return () => {
      if (apiRef.current === api) apiRef.current = null
    }
  }, [apiRef, camera, pauseAutoRotate])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={HOME_TARGET}
      enabled={!resetting}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.72}
      autoRotate={!reducedMotion && !userActive && !resetting}
      autoRotateSpeed={0.55}
      minPolarAngle={MIN_POLAR}
      maxPolarAngle={MAX_POLAR}
      onStart={() => {
        clearIdleTimer()
        setUserActive(true)
      }}
      onEnd={pauseAutoRotate}
    />
  )
}

function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.3} color="#b5becb" />
      <directionalLight position={[5, 7, 6]} intensity={1.25} color="#e8efff" />
      <directionalLight position={[-6, 2, -4]} intensity={0.55} color="#ffd9a6" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#15181c']} />
        <Lightformer
          form="rect"
          color="#e9f1ff"
          intensity={4.2}
          position={[0, 6, 2]}
          scale={[9, 2.5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          color="#e4ecf7"
          intensity={3}
          position={[-6, 2, 4]}
          scale={[4, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          color="#ffd8a0"
          intensity={1.7}
          position={[6, 1, 2]}
          scale={[2.5, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          color="#3f63ff"
          intensity={1.2}
          position={[0, -4.5, 2]}
          scale={[7, 2.5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          color="#d3ddef"
          intensity={2.6}
          position={[0, 2, -6]}
          scale={[9, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          color="#f3f5f8"
          intensity={2.4}
          position={[-1.5, 1, 6]}
          scale={[7, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          color="#7c9cff"
          intensity={1.1}
          position={[2, -1, 5]}
          scale={2.4}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  )
}

type VaultCanvasProps = {
  active: boolean
  activeLayer: number | null
  reducedMotion: boolean
  resetSignal: number
  apiRef: RefObject<VaultApi | null>
}

export default function VaultCanvas({
  active,
  activeLayer,
  reducedMotion,
  resetSignal,
  apiRef,
}: VaultCanvasProps) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: HOME_POSITION, fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      aria-hidden="true"
    >
      <CameraRig reducedMotion={reducedMotion} resetSignal={resetSignal} apiRef={apiRef} />
      <StudioLighting />
      <VaultModel activeLayer={activeLayer} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
