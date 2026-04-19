'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AIRCRAFT } from '../data/aircraft'

interface Props {
  selectedIndex: number
  onSelect: (index: number) => void
}

export function ModelSelector({ selectedIndex, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    gsap.set(containerRef.current, { y: 60, opacity: 0 })
    ScrollTrigger.create({
      trigger: '#phi-showcase',
      start: '74% top',
      end: 'bottom bottom',
      onEnter: () => {
        gsap.to(containerRef.current, {
          y: 0, opacity: 1,
          duration: 0.7,
          ease: 'expo.out',
        })
      },
      onLeaveBack: () => {
        gsap.to(containerRef.current, {
          y: 60, opacity: 0,
          duration: 0.4,
        })
      },
    })
  }, [])

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        bottom: 60,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 80,
        display: 'flex',
        gap: 8,
        padding: '6px',
        borderRadius: 20,
        background: 'rgba(248,249,250,0.8)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(0,87,255,0.12)',
      }}
    >
      {AIRCRAFT.map((a, i) => (
        <button
          key={a.id}
          onClick={() => onSelect(i)}
          className={`model-btn ${selectedIndex === i ? 'active' : ''}`}
          style={{
            padding: '8px 20px',
            borderRadius: 14,
            border: '1px solid rgba(18,18,18,0.12)',
            cursor: 'none',
            fontSize: '0.65rem',
            letterSpacing: '0.2em',
            fontFamily: 'var(--font-jetbrains), monospace',
            fontWeight: 500,
            color: selectedIndex === i ? '#fff' : '#121212',
            background: selectedIndex === i ? '#0057FF' : 'transparent',
            transition: 'all 0.3s cubic-bezier(0.23,1,0.32,1)',
          }}
        >
          {a.name}
        </button>
      ))}
    </div>
  )
}
