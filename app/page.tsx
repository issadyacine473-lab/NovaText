'use client'

import { useRef, useState, useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SmoothScrollProvider } from './components/SmoothScroll'
import { AircraftScene } from './components/AircraftScene'
import { BentoStats } from './components/BentoStats'
import { Timeline } from './components/Timeline'
import { ModelSelector } from './components/ModelSelector'
import { HUDCursor } from './components/HUDCursor'
import { AIRCRAFT } from './data/aircraft'

gsap.registerPlugin(ScrollTrigger)

const PHASE_LABELS = ['ENTRÉE', 'PROFIL 360°', 'ANALYSE X-RAY', 'VUE D\'ENSEMBLE']

export default function Home() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isXRay, setIsXRay] = useState(false)
  const [phase, setPhase] = useState(0)
  const [transitioning, setTransitioning] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const phiTextRef = useRef<HTMLSpanElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const aircraft = AIRCRAFT[selectedIndex]

  // Chromatic aberration transition when switching models
  const handleModelSelect = (index: number) => {
    if (index === selectedIndex || transitioning) return
    setTransitioning(true)
    if (overlayRef.current) {
      overlayRef.current.style.display = 'block'
      overlayRef.current.classList.add('chromatic-flash')
    }
    setTimeout(() => {
      setSelectedIndex(index)
      if (overlayRef.current) {
        overlayRef.current.style.display = 'none'
        overlayRef.current.classList.remove('chromatic-flash')
      }
      setTransitioning(false)
    }, 500)
  }

  // PHI text parallax blur on scroll
  useEffect(() => {
    if (!phiTextRef.current) return
    ScrollTrigger.create({
      trigger: '#phi-showcase',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const blur = self.progress * 14
        const motionX = self.progress * -60
        if (phiTextRef.current) {
          phiTextRef.current.style.filter = `blur(${blur}px)`
          phiTextRef.current.style.transform = `translateX(${motionX}px)`
        }
      },
    })

    // Header fade out on scroll
    if (headerRef.current) {
      ScrollTrigger.create({
        trigger: '#phi-showcase',
        start: 'top top',
        end: '12% top',
        onUpdate: (self) => {
          if (headerRef.current) {
            headerRef.current.style.opacity = String(1 - self.progress * 1.5)
          }
        },
      })
    }
  }, [])

  return (
    <SmoothScrollProvider>
      <HUDCursor />

      {/* Chromatic aberration overlay */}
      <div
        ref={overlayRef}
        style={{
          display: 'none',
          position: 'fixed',
          inset: 0,
          zIndex: 200,
          pointerEvents: 'none',
          background: 'linear-gradient(135deg, rgba(255,0,0,0.08), rgba(0,0,255,0.08))',
        }}
      />

      {/* Header */}
      <header
        ref={headerRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          padding: '24px 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
        }}
      >
        <div>
          <p className="section-label">
            <span className="aero-line" />
            PHI AÉRONAUTIQUE
          </p>
        </div>
        <div
          style={{
            fontFamily: 'var(--font-jetbrains), monospace',
            fontSize: '0.65rem',
            letterSpacing: '0.2em',
            opacity: 0.4,
          }}
        >
          THE AIR SHOWROOM
        </div>
        <div
          style={{
            fontFamily: 'var(--font-jetbrains), monospace',
            fontSize: '0.65rem',
            letterSpacing: '0.2em',
            opacity: 0.4,
          }}
        >
          {PHASE_LABELS[phase]}
        </div>
      </header>

      {/* ─── Scroll showcase (sticky 3D scene) ─── */}
      <section
        id="phi-showcase"
        style={{ height: '600vh', position: 'relative' }}
      >
        <div
          style={{
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflow: 'hidden',
            background: phase === 2
              ? 'linear-gradient(160deg, #0a0f1a 0%, #0d1528 100%)'
              : 'linear-gradient(160deg, #F8F9FA 0%, #E8E9EB 100%)',
            transition: 'background 0.8s ease',
          }}
        >
          {/* PHI background text */}
          <div className="phi-bg-text">
            <span ref={phiTextRef}>{aircraft.name.split(' ')[0]}</span>
          </div>

          {/* 3D Canvas */}
          <AircraftScene
            aircraft={aircraft}
            onXRayChange={setIsXRay}
            onPhaseChange={setPhase}
            isXRay={isXRay}
          />

          {/* Bento stats */}
          <BentoStats aircraft={aircraft} isXRay={isXRay} />

          {/* Aircraft name + tagline (bottom-center) */}
          <div
            style={{
              position: 'absolute',
              bottom: 72,
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              zIndex: 20,
              pointerEvents: 'none',
            }}
          >
            <h1
              style={{
                fontFamily: 'var(--font-playfair), Georgia, serif',
                fontSize: 'clamp(28px, 4vw, 52px)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: phase === 2 ? '#F8F9FA' : '#121212',
                transition: 'color 0.6s ease',
                lineHeight: 1,
              }}
            >
              {aircraft.name}
            </h1>
            <p
              className="data-mono mt-2"
              style={{
                color: phase === 2 ? 'rgba(248,249,250,0.5)' : undefined,
                transition: 'color 0.6s ease',
              }}
            >
              {aircraft.tagline}
            </p>
          </div>

          {/* Scroll hint */}
          <div
            style={{
              position: 'absolute',
              right: 'clamp(16px, 3vw, 48px)',
              bottom: 72,
              zIndex: 20,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              opacity: phase === 0 ? 1 : 0,
              transition: 'opacity 0.4s ease',
            }}
          >
            <span
              className="data-mono"
              style={{ writingMode: 'vertical-rl', letterSpacing: '0.3em' }}
            >
              SCROLL
            </span>
            <div
              style={{
                width: 1,
                height: 48,
                background: 'linear-gradient(to bottom, rgba(0,87,255,0.6), transparent)',
              }}
            />
          </div>
        </div>
      </section>

      {/* ─── Timeline ─── */}
      <Timeline />

      {/* ─── Model Selector ─── */}
      <ModelSelector selectedIndex={selectedIndex} onSelect={handleModelSelect} />
    </SmoothScrollProvider>
  )
}
