'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const PHASES = ['ENTRÉE', 'PROFIL', 'X-RAY', 'SÉLECTION'] as const

export function Timeline() {
  const progressRef = useRef<HTMLDivElement>(null)
  const [activePhase, setActivePhase] = useState(0)

  useEffect(() => {
    ScrollTrigger.create({
      trigger: '#phi-showcase',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (progressRef.current) {
          progressRef.current.style.width = `${self.progress * 100}%`
        }
        const phase = Math.min(3, Math.floor(self.progress * 4))
        setActivePhase(phase)
      },
    })
  }, [])

  return (
    <div className="timeline-bar flex items-center px-6 gap-6">
      {/* Progress line */}
      <div style={{ flex: 1, position: 'relative', height: 2 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(18,18,18,0.1)',
            borderRadius: 1,
          }}
        />
        <div
          ref={progressRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            height: '100%',
            background: '#0057FF',
            borderRadius: 1,
            width: '0%',
            transition: 'width 0.1s linear',
            boxShadow: '0 0 6px rgba(0,87,255,0.6)',
          }}
        />
        {/* Phase dots */}
        {PHASES.map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: '50%',
              left: `${(i / (PHASES.length - 1)) * 100}%`,
              transform: 'translate(-50%, -50%)',
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: i <= activePhase ? '#0057FF' : 'rgba(18,18,18,0.2)',
              transition: 'background 0.3s ease',
              boxShadow: i <= activePhase ? '0 0 6px rgba(0,87,255,0.8)' : 'none',
            }}
          />
        ))}
      </div>

      {/* Phase labels */}
      <div style={{ display: 'flex', gap: 24 }}>
        {PHASES.map((phase, i) => (
          <span
            key={phase}
            className="data-mono"
            style={{
              color: i === activePhase ? '#0057FF' : undefined,
              opacity: i === activePhase ? 1 : 0.35,
              transition: 'all 0.3s ease',
            }}
          >
            {phase}
          </span>
        ))}
      </div>
    </div>
  )
}
