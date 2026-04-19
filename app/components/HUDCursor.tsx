'use client'

import { useEffect, useRef } from 'react'

export function HUDCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const posRef = useRef({ x: -100, y: -100 })
  const currentRef = useRef({ x: -100, y: -100 })

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', onMove)

    let rafId: number
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    const animate = () => {
      currentRef.current.x = lerp(currentRef.current.x, posRef.current.x, 0.12)
      currentRef.current.y = lerp(currentRef.current.y, posRef.current.y, 0.12)

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${currentRef.current.x}px, ${currentRef.current.y}px) translate(-50%, -50%)`
      }
      rafId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      id="hud-cursor"
      ref={cursorRef}
      style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', zIndex: 9999 }}
    >
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
        {/* Outer ring */}
        <circle cx="20" cy="20" r="18" stroke="#0057FF" strokeWidth="0.8" opacity="0.5" />
        {/* Corner ticks */}
        <line x1="20" y1="2" x2="20" y2="8" stroke="#0057FF" strokeWidth="1.2" />
        <line x1="20" y1="32" x2="20" y2="38" stroke="#0057FF" strokeWidth="1.2" />
        <line x1="2" y1="20" x2="8" y2="20" stroke="#0057FF" strokeWidth="1.2" />
        <line x1="32" y1="20" x2="38" y2="20" stroke="#0057FF" strokeWidth="1.2" />
        {/* Center dot */}
        <circle cx="20" cy="20" r="1.5" fill="#0057FF" />
        {/* Corner brackets */}
        <path d="M6 14 L6 6 L14 6" stroke="#0057FF" strokeWidth="1" fill="none" opacity="0.7" />
        <path d="M34 14 L34 6 L26 6" stroke="#0057FF" strokeWidth="1" fill="none" opacity="0.7" />
        <path d="M6 26 L6 34 L14 34" stroke="#0057FF" strokeWidth="1" fill="none" opacity="0.7" />
        <path d="M34 26 L34 34 L26 34" stroke="#0057FF" strokeWidth="1" fill="none" opacity="0.7" />
      </svg>
      <span
        ref={labelRef}
        style={{
          position: 'absolute',
          top: '44px',
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-jetbrains), monospace',
          fontSize: '9px',
          letterSpacing: '0.2em',
          color: '#0057FF',
          whiteSpace: 'nowrap',
          opacity: 0.8,
        }}
      />
    </div>
  )
}
