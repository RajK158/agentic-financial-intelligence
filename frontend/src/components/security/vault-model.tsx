'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type VaultModelProps = {
  activeLayer: number | null
  reducedMotion: boolean
}

const CORNERS: [number, number][] = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
]

const CORE_VOXELS: [number, number, number][] = []
for (const x of [-1, 0, 1]) {
  for (const y of [-1, 0, 1]) {
    for (const z of [-1, 0, 1]) {
      if (Math.abs(x) + Math.abs(y) + Math.abs(z) === 3) continue
      CORE_VOXELS.push([x, y, z])
    }
  }
}

function chamferedSquare(half: number, cut: number) {
  const shape = new THREE.Shape()
  shape.moveTo(-half + cut, -half)
  shape.lineTo(half - cut, -half)
  shape.lineTo(half, -half + cut)
  shape.lineTo(half, half - cut)
  shape.lineTo(half - cut, half)
  shape.lineTo(-half + cut, half)
  shape.lineTo(-half, half - cut)
  shape.lineTo(-half, -half + cut)
  shape.closePath()
  return shape
}

function extrudeProfile(shape: THREE.Shape, depth: number, bevel: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    curveSegments: 1,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: bevel > 0 ? 3 : 0,
  })
  geometry.translate(0, 0, -depth / 2)
  geometry.computeVertexNormals()
  return geometry
}

function ringGeometry(
  outerHalf: number,
  outerCut: number,
  innerHalf: number,
  innerCut: number,
  depth: number,
  bevel: number,
) {
  const shape = chamferedSquare(outerHalf, outerCut)
  shape.holes.push(chamferedSquare(innerHalf, innerCut))
  return extrudeProfile(shape, depth, bevel)
}

function createGlowTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(206,224,255,1)')
    gradient.addColorStop(0.22, 'rgba(112,148,255,0.7)')
    gradient.addColorStop(0.52, 'rgba(48,92,255,0.24)')
    gradient.addColorStop(1, 'rgba(24,52,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createGridLines() {
  const positions: number[] = []
  const extent = 0.78
  const step = 0.195
  for (let i = 0; i <= 8; i++) {
    const offset = -extent + i * step
    positions.push(offset, -extent, 0, offset, extent, 0)
    positions.push(-extent, offset, 0, extent, offset, 0)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return geometry
}

export default function VaultModel({ activeLayer, reducedMotion }: VaultModelProps) {
  const weights = useRef([1, 1, 1, 1, 1, 1])
  const activeRef = useRef<number | null>(activeLayer)
  const voxelsRef = useRef<THREE.InstancedMesh>(null)
  const coreRef = useRef<THREE.Group>(null)
  const gyroRef = useRef<THREE.Group>(null)
  const bigGlowRef = useRef<THREE.Sprite>(null)
  const coreLightRef = useRef<THREE.PointLight>(null)

  useEffect(() => {
    activeRef.current = activeLayer
  }, [activeLayer])

  const geo = useMemo(() => {
    return {
      frontFrame: ringGeometry(1.44, 0.5, 0.9, 0.28, 0.28, 0.06),
      innerBezel: ringGeometry(1.06, 0.36, 0.8, 0.28, 0.2, 0.04),
      midShell: ringGeometry(1.44, 0.5, 0.95, 0.3, 1.0, 0.05),
      backPlate: extrudeProfile(chamferedSquare(1.43, 0.5), 0.3, 0.05),
      frontSeam: ringGeometry(1.27, 0.43, 1.235, 0.415, 0.012, 0.006),
      openingSeam: ringGeometry(0.965, 0.32, 0.93, 0.3, 0.01, 0.005),
      bodyBandA: ringGeometry(1.48, 0.53, 1.455, 0.52, 0.05, 0.008),
      bodyBandB: ringGeometry(1.47, 0.52, 1.45, 0.51, 0.04, 0.008),
      backInset: extrudeProfile(chamferedSquare(1.16, 0.38), 0.08, 0.03),
      backTrim: ringGeometry(1.21, 0.4, 1.17, 0.39, 0.015, 0.006),
      latchPin: new THREE.CylinderGeometry(0.045, 0.045, 0.045, 20),
      chamberAEdges: new THREE.EdgesGeometry(new THREE.BoxGeometry(1.5, 1.5, 1.36)),
      chamberBEdges: new THREE.EdgesGeometry(new THREE.BoxGeometry(1.14, 1.14, 1.1)),
      verifyEdges: new THREE.EdgesGeometry(new THREE.BoxGeometry(1.0, 1.0, 1.0)),
      voxel: new RoundedBoxGeometry(0.155, 0.155, 0.155, 2, 0.024),
      innerGlow: new THREE.BoxGeometry(0.5, 0.5, 0.5),
      torus: new THREE.TorusGeometry(0.55, 0.011, 8, 72),
      torusSmall: new THREE.TorusGeometry(0.45, 0.009, 8, 64),
      ventCylinder: new THREE.CylinderGeometry(0.26, 0.26, 0.07, 36),
      ventRingBig: new THREE.TorusGeometry(0.32, 0.012, 8, 48),
      ventRingSmall: new THREE.TorusGeometry(0.18, 0.01, 8, 40),
      backWall: new THREE.BoxGeometry(1.78, 1.78, 0.03),
      gridLines: createGridLines(),
    }
  }, [])

  const glowTexture = useMemo(() => createGlowTexture(), [])

  const mats = useMemo(() => {
    const gunmetal = new THREE.MeshStandardMaterial({
      color: '#535960',
      metalness: 0.85,
      roughness: 0.38,
      envMapIntensity: 0.95,
      emissive: '#c8aa70',
      emissiveIntensity: 0,
    })
    const gunmetalLight = new THREE.MeshStandardMaterial({
      color: '#6c7278',
      metalness: 0.9,
      roughness: 0.3,
      envMapIntensity: 1.05,
    })
    const steelDark = new THREE.MeshStandardMaterial({
      color: '#2a2e32',
      metalness: 0.8,
      roughness: 0.44,
      envMapIntensity: 0.85,
    })
    const champagne = new THREE.MeshStandardMaterial({
      color: '#c9ab72',
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 1.35,
      emissive: '#c9ab72',
      emissiveIntensity: 0,
    })
    const trimGold = new THREE.MeshStandardMaterial({
      color: '#c9ab72',
      metalness: 1,
      roughness: 0.26,
      envMapIntensity: 1.25,
      emissive: '#c9ab72',
      emissiveIntensity: 0,
    })
    const plate = new THREE.MeshStandardMaterial({
      color: '#5a6065',
      metalness: 0.88,
      roughness: 0.36,
      envMapIntensity: 0.98,
      emissive: '#c8aa70',
      emissiveIntensity: 0,
    })
    return {
      gunmetal,
      gunmetalLight,
      steelDark,
      champagne,
      trimGold,
      plate,
      glassOuter: new THREE.MeshPhysicalMaterial({
        color: '#b6c3d8',
        metalness: 0.1,
        roughness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.5,
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      glassInner: new THREE.MeshPhysicalMaterial({
        color: '#9db6ff',
        metalness: 0.1,
        roughness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.5,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      edgeOuterLine: new THREE.LineBasicMaterial({
        color: '#d3b880',
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
      edgeInnerLine: new THREE.LineBasicMaterial({
        color: '#86a0ff',
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
      verifyLine: new THREE.LineBasicMaterial({
        color: '#9db4ff',
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      }),
      gridLine: new THREE.LineBasicMaterial({
        color: '#6f92ff',
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      }),
      ringLine: new THREE.MeshBasicMaterial({
        color: '#9db5ff',
        transparent: true,
        opacity: 0.46,
        toneMapped: false,
        depthWrite: false,
      }),
      backWall: new THREE.MeshStandardMaterial({
        color: '#0f1626',
        metalness: 0.65,
        roughness: 0.42,
        envMapIntensity: 0.5,
        emissive: '#1d3a8a',
        emissiveIntensity: 0.3,
      }),
      coreVoxel: new THREE.MeshStandardMaterial({
        color: '#2747b8',
        metalness: 0.5,
        roughness: 0.32,
        envMapIntensity: 1,
        emissive: '#3561ff',
        emissiveIntensity: 0.85,
      }),
      coreGlow: new THREE.MeshBasicMaterial({
        color: '#5d84ff',
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
      spriteBig: new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#4d76ff',
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
      spriteSmall: new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#c6d8ff',
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    }
  }, [glowTexture])
  const matsRef = useRef(mats)

  useLayoutEffect(() => {
    const mesh = voxelsRef.current
    if (!mesh) return
    const matrix = new THREE.Matrix4()
    CORE_VOXELS.forEach(([x, y, z], index) => {
      matrix.makeTranslation(x * 0.21, y * 0.21, z * 0.21)
      mesh.setMatrixAt(index, matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])

  useEffect(() => {
    return () => {
      Object.values(geo).forEach((item) => item.dispose())
      Object.values(mats).forEach((material) => material.dispose())
      glowTexture.dispose()
    }
  }, [geo, mats, glowTexture])

  useFrame((state, delta) => {
    const frameMats = matsRef.current
    const t = state.clock.elapsedTime
    const active = activeRef.current
    const current = weights.current

    for (let i = 0; i < 6; i++) {
      const target = active === null ? 1 : active === i ? 1.4 : 0.42
      current[i] = THREE.MathUtils.damp(current[i], target, 7, delta)
    }

    const highlight = (i: number) => Math.max(0, (current[i] - 1) / 0.4)
    const presence = (i: number) => Math.min(1, current[i])
    const pulse = reducedMotion ? 0 : Math.sin(t * 1.9) * 0.5 + 0.5
    const h0 = highlight(0)
    const h1 = highlight(1)
    const h2 = highlight(2)
    const h3 = highlight(3)
    const h4 = highlight(4)
    const h5 = highlight(5)

    frameMats.gunmetal.emissiveIntensity = h0 * 0.15
    frameMats.champagne.emissiveIntensity = h0 * (0.75 + pulse * 0.45)
    frameMats.plate.emissiveIntensity = h1 * (0.14 + pulse * 0.08)
    frameMats.trimGold.emissiveIntensity = h1 * (0.8 + pulse * 0.45)

    frameMats.glassOuter.opacity = 0.085 * presence(2) + h2 * 0.26
    frameMats.edgeOuterLine.opacity = 0.4 * presence(2) + h2 * 0.55
    frameMats.glassInner.opacity = 0.055 * presence(3) + h3 * 0.24
    frameMats.edgeInnerLine.opacity = 0.46 * presence(3) + h3 * 0.5

    frameMats.gridLine.opacity = 0.3 * presence(4) + h4 * 0.62
    frameMats.verifyLine.opacity = 0.38 * presence(4) + h4 * 0.58
    frameMats.ringLine.opacity = 0.42 * presence(4) + h4 * 0.55
    frameMats.backWall.emissiveIntensity = 0.3 * presence(4) + h4 * 0.7

    frameMats.coreVoxel.emissiveIntensity = (0.85 + pulse * 0.16) * presence(5) + h5 * (1.1 + pulse * 0.3)
    frameMats.coreGlow.opacity = 0.72 * presence(5) + h5 * 0.2
    frameMats.spriteBig.opacity = 0.22 * presence(5) + h5 * 0.26 + pulse * 0.035
    frameMats.spriteSmall.opacity = 0.1 * presence(5) + h5 * 0.18 + pulse * 0.035
    if (coreLightRef.current) {
      coreLightRef.current.intensity = 6 * presence(5) + h5 * 8 + pulse * 0.7
    }

    if (coreRef.current) {
      if (!reducedMotion) {
        coreRef.current.rotation.y += delta * (0.16 + h5 * 0.3)
        coreRef.current.rotation.x = Math.sin(t * 0.35) * 0.09
      }
      coreRef.current.scale.setScalar(1.22 + h5 * 0.04 + (reducedMotion ? 0 : pulse * 0.012))
    }

    if (gyroRef.current && !reducedMotion) {
      gyroRef.current.rotation.z += delta * (0.22 + h4 * 0.5)
      gyroRef.current.rotation.x = Math.sin(t * 0.45) * 0.25
    }

    if (bigGlowRef.current) {
      const glowScale = 2.0 + h5 * 0.35 + (reducedMotion ? 0 : pulse * 0.07)
      bigGlowRef.current.scale.setScalar(glowScale)
    }
  })

  return (
    <group>
      <pointLight
        ref={coreLightRef}
        color="#4c74ff"
        intensity={6}
        distance={6.5}
        decay={1.8}
        position={[0, 0.2, 0.42]}
      />

      {/* Layer 0 — access frame */}
      <mesh geometry={geo.midShell} material={mats.gunmetal} />
      <mesh geometry={geo.backPlate} material={mats.gunmetal} position={[0, 0, -0.57]} />
      <mesh geometry={geo.frontFrame} material={mats.gunmetal} position={[0, 0, 0.82]} />
      <mesh geometry={geo.innerBezel} material={mats.gunmetalLight} position={[0, 0, 0.92]} />
      <mesh geometry={geo.frontSeam} material={mats.champagne} position={[0, 0, 1.012]} />
      <mesh geometry={geo.openingSeam} material={mats.champagne} position={[0, 0, 1.07]} />
      <mesh geometry={geo.bodyBandA} material={mats.champagne} position={[0, 0, 0.18]} />
      <mesh geometry={geo.bodyBandB} material={mats.champagne} position={[0, 0, -0.22]} />
      {[
        [0, 0.855, 1.03, 0],
        [0, -0.855, 1.03, 0],
        [0.855, 0, 1.03, Math.PI / 2],
        [-0.855, 0, 1.03, Math.PI / 2],
      ].map(([x, y, z, rz], index) => (
        <group key={index} position={[x, y, z]} rotation={[0, 0, rz]}>
          <RoundedBox args={[0.3, 0.13, 0.14]} radius={0.03} smoothness={2} material={mats.steelDark} />
          <mesh
            geometry={geo.latchPin}
            material={mats.champagne}
            position={[0, 0, 0.085]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </group>
      ))}

      {/* Layer 1 — sealed shell: armor plates, corner ribs, gold inlays */}
      {[
        { position: [0, 1.48, 0.06], size: [1.14, 0.1, 1.06] },
        { position: [0, -1.48, 0.06], size: [1.14, 0.1, 1.06] },
        { position: [1.48, 0, 0.06], size: [0.1, 1.14, 1.06] },
        { position: [-1.48, 0, 0.06], size: [0.1, 1.14, 1.06] },
      ].map((entry, index) => (
        <RoundedBox
          key={index}
          args={entry.size as [number, number, number]}
          radius={0.035}
          smoothness={2}
          position={entry.position as [number, number, number]}
          material={mats.plate}
        />
      ))}
      {[
        { position: [0, 1.535, 0.42], size: [1.06, 0.018, 0.028] },
        { position: [0, 1.535, -0.3], size: [1.06, 0.018, 0.028] },
        { position: [0, -1.535, 0.42], size: [1.06, 0.018, 0.028] },
        { position: [0, -1.535, -0.3], size: [1.06, 0.018, 0.028] },
        { position: [1.535, 0, 0.42], size: [0.018, 1.06, 0.028] },
        { position: [1.535, 0, -0.3], size: [0.018, 1.06, 0.028] },
        { position: [-1.535, 0, 0.42], size: [0.018, 1.06, 0.028] },
        { position: [-1.535, 0, -0.3], size: [0.018, 1.06, 0.028] },
      ].map((entry, index) => (
        <mesh
          key={index}
          position={entry.position as [number, number, number]}
          material={mats.trimGold}
        >
          <boxGeometry args={entry.size as [number, number, number]} />
        </mesh>
      ))}
      {[
        { position: [0, 1.532, 0.06], size: [0.82, 0.018, 0.24] },
        { position: [0, -1.532, 0.06], size: [0.82, 0.018, 0.24] },
        { position: [1.532, 0, 0.06], size: [0.018, 0.82, 0.24] },
        { position: [-1.532, 0, 0.06], size: [0.018, 0.82, 0.24] },
      ].map((entry, index) => (
        <mesh
          key={index}
          position={entry.position as [number, number, number]}
          material={mats.steelDark}
        >
          <boxGeometry args={entry.size as [number, number, number]} />
        </mesh>
      ))}
      {CORNERS.map(([sx, sy], index) => {
        const rotZ = (-sx * sy * Math.PI) / 4
        return (
          <group
            key={index}
            position={[sx * 1.145, sy * 1.145, 0]}
            rotation={[0, 0, rotZ]}
          >
            <RoundedBox
              args={[0.7, 0.3, 0.28]}
              radius={0.05}
              smoothness={3}
              position={[0, 0, 0.76]}
              material={mats.plate}
            />
            <RoundedBox
              args={[0.78, 0.32, 0.2]}
              radius={0.05}
              smoothness={3}
              position={[0, 0, 0.48]}
              material={mats.gunmetalLight}
            />
            <RoundedBox
              args={[0.74, 0.3, 0.24]}
              radius={0.05}
              smoothness={3}
              position={[0, 0, 0.24]}
              material={mats.plate}
            />
            <mesh position={[0, 0, 0.912]} material={mats.trimGold}>
              <boxGeometry args={[0.58, 0.032, 0.02]} />
            </mesh>
          </group>
        )
      })}

      {/* Rear face */}
      <group position={[0, 0, -0.79]}>
        <mesh geometry={geo.backInset} material={mats.gunmetalLight} />
        <mesh geometry={geo.backTrim} material={mats.champagne} position={[0, 0, -0.055]} />
        <mesh
          geometry={geo.ventCylinder}
          material={mats.steelDark}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0, -0.06]}
        />
        <mesh geometry={geo.ventRingBig} material={mats.champagne} position={[0, 0, -0.1]} />
        <mesh geometry={geo.ventRingSmall} material={mats.champagne} position={[0, 0, -0.105]} />
      </group>

      {/* Inner back wall and circuit grid (Layer 4) */}
      <mesh geometry={geo.backWall} material={mats.backWall} position={[0, 0, -0.34]} />
      <lineSegments geometry={geo.gridLines} material={mats.gridLine} position={[0, 0, -0.305]} />

      {/* Translucent chambers (Layers 2 and 3) */}
      <group position={[0, 0, 0.12]}>
        <RoundedBox
          args={[1.5, 1.5, 1.36]}
          radius={0.07}
          smoothness={3}
          material={mats.glassOuter}
          renderOrder={1}
        />
        <lineSegments
          geometry={geo.chamberAEdges}
          material={mats.edgeOuterLine}
          renderOrder={3}
        />
        <RoundedBox
          args={[1.14, 1.14, 1.1]}
          radius={0.055}
          smoothness={3}
          material={mats.glassInner}
          renderOrder={2}
        />
        <lineSegments
          geometry={geo.chamberBEdges}
          material={mats.edgeInnerLine}
          renderOrder={4}
        />
      </group>

      {/* Verification gyroscope (Layer 4) */}
      <group position={[0, 0, 0.13]}>
        <lineSegments geometry={geo.verifyEdges} material={mats.verifyLine} renderOrder={5} />
        <group ref={gyroRef}>
          <mesh geometry={geo.torus} material={mats.ringLine} renderOrder={5} />
          <mesh
            geometry={geo.torus}
            material={mats.ringLine}
            rotation={[Math.PI / 2, 0.4, 0]}
            renderOrder={5}
          />
          <mesh
            geometry={geo.torusSmall}
            material={mats.ringLine}
            rotation={[0.9, 0.5, 0.3]}
            renderOrder={5}
          />
        </group>
      </group>

      {/* Cobalt data core (Layer 5) */}
      <group ref={coreRef} position={[0, 0, 0.22]} scale={1.22}>
        <instancedMesh
          ref={voxelsRef}
          args={[geo.voxel, mats.coreVoxel, CORE_VOXELS.length]}
          frustumCulled={false}
        />
        <mesh geometry={geo.innerGlow} material={mats.coreGlow} renderOrder={6} />
      </group>
      <sprite
        ref={bigGlowRef}
        position={[0, 0, 0.22]}
        scale={[2.0, 2.0, 1]}
        material={mats.spriteBig}
        renderOrder={7}
      />
      <sprite
        position={[0, 0, 0.24]}
        scale={[0.7, 0.7, 1]}
        material={mats.spriteSmall}
        renderOrder={8}
      />
    </group>
  )
}
