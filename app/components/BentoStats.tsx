'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { AircraftSpec } from '../data/aircraft'

gsap.registerPlugin(ScrollTrigger)

interface StatCardProps {
  label: string
  value: string
  unit: string
  delay?: number
  side?: 'left' | 'right'
}

function StatCard({ label, value, unit, delay = 0, side = 'left' }: StatCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.set(ref.current, { opacity: 0, x: side === 'left' ? -30 : 30 })
    ScrollTrigger.create({
      trigger: '#phi-showcase',
      start: '28% top',
      end: '75% top',
      onEnter: () => {
        gsap.to(ref.current, {
          opacity: 1, x: 0,
          duration: 0.6,
          delay,
          ease: 'expo.out',
        })
      },
      onLeaveBack: () => {
        gsap.to(ref.current, {
          opacity: 0, x: side === 'left' ? -30 : 30,
          duration: 0.4,
        })
      },
    })
  }, [delay, side])

  return (
    <div ref={ref} className="bento-card glass-panel p-5 min-w-[160px]">
      <p className="data-mono mb-3">{label}</p>
      <p className="data-value">{value}</p>
      <p className="data-mono mt-1">{unit}</p>
    </div>
  )
}

interface Props {
  aircraft: AircraftSpec
  isXRay: boolean
}

export function BentoStats({ aircraft, isXRay }: Props) {
  return (
    <>
      {/* Left side stats */}
      <div
        style={{
          position: 'absolute',
          left: 'clamp(16px, 3vw, 48px)',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          zIndex: 20,
        }}
      >
        <StatCard label="Vitesse max" value={aircraft.speed} unit="km/h" delay={0} side="left" />
        <StatCard label="Autonomie" value={aircraft.range} unit="km" delay={0.1} side="left" />
      </div>

      {/* Right side stats */}
      <div
        style={{
          position: 'absolute',
          right: 'clamp(16px, 3vw, 48px)',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          zIndex: 20,
        }}
      >
        <StatCard label="Plafond" value={aircraft.ceiling.toLocaleString()} unit="m" delay={0.15} side="right" />
        <StatCard label="Passagers" value={aircraft.passengers} unit="PAX" delay={0.25} side="right" />
      </div>

      {/* X-Ray indicator */}
      {isXRay && (
        <div
          style={{
            position: 'absolute',
            top: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 30,
          }}
          className="section-label xray-label flex items-center gap-2"
        >
          <span
            style={{
              display: 'inline-block',
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#0057FF',
              boxShadow: '0 0 8px #0057FF',
            }}
          />
          MODE X-RAY ACTIF
        </div>
      )}

      {/* Engine label (visible in xray) */}
      {isXRay && (
        <div
          style={{
            position: 'absolute',
            bottom: '15%',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 30,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <div
            style={{
              width: 1,
              height: 40,
              background: 'rgba(0,87,255,0.4)',
            }}
          />
          <span className="data-mono" style={{ color: '#0057FF', opacity: 1 }}>
            {aircraft.engines}
          </span>
        </div>
      )}
    </>
  )
}
