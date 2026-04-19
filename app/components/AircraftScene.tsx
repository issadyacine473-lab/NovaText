'use client'

import { useRef, useEffect, useState, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Aircraft from './Aircraft'
import type { AircraftSpec } from '../data/aircraft'

gsap.registerPlugin(ScrollTrigger)

// ─── Camera controller (runs inside Canvas) ──────────────────────────────────
function CameraController({
  aircraftRef,
  onXRayChange,
  onPhaseChange,
}: {
  aircraftRef: React.RefObject<THREE.Group>
  onXRayChange: (v: boolean) => void
  onPhaseChange: (p: number) => void
}) {
  const { camera } = useThree()
  const shakeRef = useRef({ x: 0, y: 0 })
  const shakeDecay = useRef(0)

  useEffect(() => {
    camera.position.set(0, 0, 13)
    camera.lookAt(0, 0, 0)

    const shake = () => {
      shakeRef.current = { x: (Math.random() - 0.5) * 0.04, y: (Math.random() - 0.5) * 0.02 }
      shakeDecay.current = 1
    }

    const ctx = gsap.context(() => {
      const plane = document.querySelector('#phi-showcase') as HTMLElement
      if (!plane || !aircraftRef.current) return

      // Phase 0→1: zoom in entrance
      ScrollTrigger.create({
        trigger: '#phi-showcase',
        start: 'top top',
        end: '20% top',
        onUpdate: (self) => {
          if (!aircraftRef.current) return
          const p = self.progress
          aircraftRef.current.position.z = THREE.MathUtils.lerp(-18, 0, easeOut4(p))
          aircraftRef.current.scale.setScalar(THREE.MathUtils.lerp(0.15, 1, easeOut4(p)))
        },
        onLeaveBack: () => {
          if (!aircraftRef.current) return
          aircraftRef.current.position.z = -18
          aircraftRef.current.scale.setScalar(0.15)
        },
      })

      // Phase 1→2: rotate to profile
      ScrollTrigger.create({
        trigger: '#phi-showcase',
        start: '20% top',
        end: '45% top',
        onEnter: () => { shake(); onPhaseChange(1) },
        onUpdate: (self) => {
          if (!aircraftRef.current) return
          const p = easeInOut(self.progress)
          aircraftRef.current.rotation.y = THREE.MathUtils.lerp(0, -Math.PI * 0.5, p)
          camera.position.y = THREE.MathUtils.lerp(0, 1.0, p)
          camera.position.z = THREE.MathUtils.lerp(13, 15, p)
        },
        onLeaveBack: () => {
          shake()
          onPhaseChange(0)
        },
      })

      // Phase 2→3: X-Ray / zoom engine
      ScrollTrigger.create({
        trigger: '#phi-showcase',
        start: '45% top',
        end: '70% top',
        onEnter: () => { shake(); onXRayChange(true); onPhaseChange(2) },
        onLeaveBack: () => { shake(); onXRayChange(false); onPhaseChange(1) },
        onUpdate: (self) => {
          if (!aircraftRef.current) return
          const p = easeInOut(self.progress)
          camera.position.z = THREE.MathUtils.lerp(15, 9, p)
          camera.position.x = THREE.MathUtils.lerp(0, 3.5, p)
          camera.position.y = THREE.MathUtils.lerp(1.0, 0.0, p)
          aircraftRef.current.rotation.y = THREE.MathUtils.lerp(-Math.PI * 0.5, -Math.PI * 0.65, p)
        },
      })

      // Phase 3→4: pull back / reassemble
      ScrollTrigger.create({
        trigger: '#phi-showcase',
        start: '70% top',
        end: '90% top',
        onEnter: () => { shake(); onXRayChange(false); onPhaseChange(3) },
        onLeaveBack: () => { shake(); onXRayChange(true); onPhaseChange(2) },
        onUpdate: (self) => {
          if (!aircraftRef.current) return
          const p = easeInOut(self.progress)
          camera.position.z = THREE.MathUtils.lerp(9, 14, p)
          camera.position.x = THREE.MathUtils.lerp(3.5, 0, p)
          aircraftRef.current.rotation.y = THREE.MathUtils.lerp(-Math.PI * 0.65, -Math.PI * 0.2, p)
        },
      })
    })

    return () => ctx.revert()
  }, [])

  useFrame(() => {
    camera.lookAt(0, 0, 0)

    // Camera shake decay
    if (shakeDecay.current > 0.001) {
      camera.position.x += shakeRef.current.x * shakeDecay.current
      camera.position.y += shakeRef.current.y * shakeDecay.current
      shakeDecay.current *= 0.88
    }
  })

  return null
}

// ─── Easing helpers ───────────────────────────────────────────────────────────
const easeOut4 = (t: number) => 1 - Math.pow(1 - t, 4)
const easeInOut = (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

// ─── Main scene component ─────────────────────────────────────────────────────
interface AircraftSceneProps {
  aircraft: AircraftSpec
  onXRayChange: (v: boolean) => void
  onPhaseChange: (p: number) => void
  isXRay: boolean
}

export function AircraftScene({ aircraft, onXRayChange, onPhaseChange, isXRay }: AircraftSceneProps) {
  const aircraftRef = useRef<THREE.Group>(null)

  return (
    <Canvas
      style={{ position: 'absolute', inset: 0 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[6, 8, 4]} intensity={1.8} castShadow />
      <directionalLight position={[-4, 2, -6]} intensity={0.6} color="#e8f0ff" />
      <pointLight position={[0, -5, 2]} intensity={0.4} color="#fff" />

      <Suspense fallback={null}>
        <Environment preset="studio" />
        <group ref={aircraftRef} position={[0, 0, -18]} scale={0.15}>
          <Aircraft
            bodyColor={aircraft.bodyColor}
            xray={isXRay}
            accentColor={aircraft.accentColor}
          />
        </group>
      </Suspense>

      <CameraController
        aircraftRef={aircraftRef}
        onXRayChange={onXRayChange}
        onPhaseChange={onPhaseChange}
      />
    </Canvas>
  )
}
