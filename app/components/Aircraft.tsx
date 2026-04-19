'use client'

import { useMemo, forwardRef } from 'react'
import * as THREE from 'three'

interface AircraftProps {
  bodyColor?: number
  xray?: boolean
  accentColor?: string
}

function createFuselageGeo(): THREE.BufferGeometry {
  const points = [
    [0.01, -4.6],
    [0.05, -4.3],
    [0.14, -3.9],
    [0.24, -3.2],
    [0.30, -2.0],
    [0.33, -0.5],
    [0.34,  0.5],
    [0.33,  2.0],
    [0.28,  3.0],
    [0.20,  3.6],
    [0.12,  4.1],
    [0.05,  4.4],
    [0.01,  4.6],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  return new THREE.LatheGeometry(points, 32)
}

function createWingGeo(side: 1 | -1): THREE.BufferGeometry {
  const s = side
  // Plan vertices in XZ plane (X=span, Z=chord)
  const rLE = new THREE.Vector3(s * 0.33,  0.0,  -1.0)
  const rTE = new THREE.Vector3(s * 0.33,  0.0,   1.0)
  const mLE = new THREE.Vector3(s * 2.4,   0.0,  -0.35)
  const mTE = new THREE.Vector3(s * 2.4,   0.0,   0.75)
  const tLE = new THREE.Vector3(s * 3.9,   0.0,   0.05)
  const tTE = new THREE.Vector3(s * 3.9,   0.0,   0.55)
  const t = 0.07 // wing thickness

  const lift = (v: THREE.Vector3) => new THREE.Vector3(v.x, v.y + t, v.z)
  const verts: number[] = []

  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  }

  // Lower surface
  tri(rLE, mLE, rTE)
  tri(mLE, mTE, rTE)
  tri(mLE, tLE, mTE)
  tri(tLE, tTE, mTE)

  // Upper surface (reverse winding)
  tri(rTE, mLE, rLE)
  tri(rTE, mTE, mLE)
  tri(mTE, tLE, mLE)
  tri(mTE, tTE, tLE)

  // Upper (lifted) — same panels raised
  const [rrLE, rrTE, mmLE, mmTE, ttLE, ttTE] = [rLE, rTE, mLE, mTE, tLE, tTE].map(lift)
  tri(rrLE, rrTE, mmLE)
  tri(mmLE, rrTE, mmTE)
  tri(mmLE, mmTE, ttLE)
  tri(ttLE, mmTE, ttTE)
  // Upper underside
  tri(mmLE, rrTE, rrLE)
  tri(mmTE, rrTE, mmLE)
  tri(ttLE, mmTE, mmLE)
  tri(ttTE, mmTE, ttLE)

  // Caps: LE edge
  tri(rLE, lift(rLE), mLE); tri(lift(rLE), lift(mLE), mLE)
  tri(mLE, lift(mLE), tLE); tri(lift(mLE), lift(tLE), tLE)
  // TE edge
  tri(rTE, mTE, lift(rTE)); tri(lift(rTE), mTE, lift(mTE))
  tri(mTE, tTE, lift(mTE)); tri(lift(mTE), tTE, lift(tTE))
  // Root cap
  tri(rLE, lift(rLE), rTE); tri(rTE, lift(rLE), lift(rTE))
  // Tip cap
  tri(tLE, tTE, lift(tLE)); tri(lift(tLE), tTE, lift(tTE))

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  geo.computeVertexNormals()
  return geo
}

function createHstabGeo(side: 1 | -1): THREE.BufferGeometry {
  const s = side
  const t = 0.05
  const rLE = new THREE.Vector3(s * 0.2,  0, -0.38)
  const rTE = new THREE.Vector3(s * 0.2,  0,  0.32)
  const tLE = new THREE.Vector3(s * 1.7,  0, -0.08)
  const tTE = new THREE.Vector3(s * 1.7,  0,  0.25)
  const lift = (v: THREE.Vector3) => new THREE.Vector3(v.x, v.y + t, v.z)
  const verts: number[] = []
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  }
  // Lower
  tri(rLE, tLE, rTE); tri(tLE, tTE, rTE)
  // Upper
  tri(rTE, tLE, rLE); tri(rTE, tTE, tLE)
  const [rrLE, rrTE, ttLE, ttTE] = [rLE, rTE, tLE, tTE].map(lift)
  tri(rrLE, rrTE, ttLE); tri(ttLE, rrTE, ttTE)
  tri(ttLE, rrTE, rrLE); tri(ttTE, rrTE, ttLE)
  tri(rLE, lift(rLE), tLE); tri(lift(rLE), lift(tLE), tLE)
  tri(rTE, tTE, lift(rTE)); tri(lift(rTE), tTE, lift(tTE))
  tri(rLE, lift(rLE), rTE); tri(rTE, lift(rLE), lift(rTE))
  tri(tLE, tTE, lift(tLE)); tri(lift(tLE), tTE, lift(tTE))
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  geo.computeVertexNormals()
  return geo
}

function createVstabGeo(): THREE.BufferGeometry {
  const t = 0.07
  const bL = new THREE.Vector3(0, 0,    -0.4)
  const bT = new THREE.Vector3(0, 0,     0.3)
  const tL = new THREE.Vector3(0, 1.6,  -0.6)
  const tT = new THREE.Vector3(0, 1.6,   0.05)
  const shift = (v: THREE.Vector3) => new THREE.Vector3(v.x + t, v.y, v.z)
  const verts: number[] = []
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  }
  tri(bL, tL, bT); tri(tL, tT, bT)
  tri(bT, tL, bL); tri(bT, tT, tL)
  const [sbL, sbT, stL, stT] = [bL, bT, tL, tT].map(shift)
  tri(sbL, sbT, stL); tri(stL, sbT, stT)
  tri(stL, sbT, sbL); tri(stT, sbT, stL)
  tri(bL, shift(bL), tL); tri(shift(bL), shift(tL), tL)
  tri(bT, tT, shift(bT)); tri(shift(bT), tT, shift(tT))
  tri(bL, shift(bL), bT); tri(bT, shift(bL), shift(bT))
  tri(tL, tT, shift(tL)); tri(shift(tL), tT, shift(tT))
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  geo.computeVertexNormals()
  return geo
}

const Aircraft = forwardRef<THREE.Group, AircraftProps>(function Aircraft(
  { bodyColor = 0xF0F2F4, xray = false, accentColor = '#0057FF' },
  ref
) {
  const fuselageGeo = useMemo(() => createFuselageGeo(), [])
  const wingGeoR = useMemo(() => createWingGeo(1), [])
  const wingGeoL = useMemo(() => createWingGeo(-1), [])
  const hstabGeoR = useMemo(() => createHstabGeo(1), [])
  const hstabGeoL = useMemo(() => createHstabGeo(-1), [])
  const vstabGeo = useMemo(() => createVstabGeo(), [])

  const engineGeo = useMemo(
    () => new THREE.CylinderGeometry(0.22, 0.20, 1.9, 16),
    []
  )
  const intakeGeo = useMemo(
    () => new THREE.TorusGeometry(0.22, 0.04, 8, 20),
    []
  )
  const nozzleGeo = useMemo(
    () => new THREE.CylinderGeometry(0.17, 0.13, 0.3, 12),
    []
  )

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: bodyColor,
        metalness: 0.88,
        roughness: 0.14,
        envMapIntensity: 1.4,
      }),
    [bodyColor]
  )

  const xrayMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        wireframe: true,
        transparent: true,
        opacity: 0.75,
      }),
    [accentColor]
  )

  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x1a2a3a,
        metalness: 0.1,
        roughness: 0.0,
        transparent: true,
        opacity: 0.7,
      }),
    []
  )

  const mat = xray ? xrayMat : bodyMat

  // Cockpit window positions along fuselage
  const cockpitWindows = [
    { x:  0.15, z: -3.5 },
    { x: -0.15, z: -3.5 },
    { x:  0.20, z: -3.1 },
    { x: -0.20, z: -3.1 },
  ]

  return (
    // Rotate so fuselage runs along Z (nose toward -Z, facing camera at +Z)
    <group ref={ref} rotation={[Math.PI / 2, 0, 0]}>
      {/* Fuselage */}
      <mesh geometry={fuselageGeo} material={mat} />

      {/* Cockpit windows */}
      {!xray && cockpitWindows.map((w, i) => (
        <mesh
          key={i}
          material={glassMat}
          position={[w.x, 0, w.z]}
        >
          <sphereGeometry args={[0.085, 8, 6]} />
        </mesh>
      ))}

      {/* Wings */}
      <mesh geometry={wingGeoR} material={mat} position={[0, 0, 0.2]} />
      <mesh geometry={wingGeoL} material={mat} position={[0, 0, 0.2]} />

      {/* Under-wing engines — right */}
      <group position={[1.9, -0.28, 0.0]}>
        <mesh geometry={engineGeo} material={mat} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={intakeGeo} material={mat} position={[0, -0.97, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={nozzleGeo} material={mat} position={[0, 0.97, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </group>

      {/* Under-wing engines — left */}
      <group position={[-1.9, -0.28, 0.0]}>
        <mesh geometry={engineGeo} material={mat} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={intakeGeo} material={mat} position={[0, -0.97, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={nozzleGeo} material={mat} position={[0, 0.97, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </group>

      {/* Horizontal stabilizers */}
      <group position={[0, 0, 3.6]}>
        <mesh geometry={hstabGeoR} material={mat} />
        <mesh geometry={hstabGeoL} material={mat} />
      </group>

      {/* Vertical stabilizer */}
      <group position={[-0.035, 0, 3.3]}>
        <mesh geometry={vstabGeo} material={mat} />
      </group>
    </group>
  )
})

export default Aircraft
