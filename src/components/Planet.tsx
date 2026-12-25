import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import * as THREE from "three"
import { SATURN_RING_TEXTURE } from "../data/planets"
import type { PlanetData } from "../data/planets"
import { useTextureSafe } from "../hooks/useTextureSafe"
import { J2000_MS, useTime } from "../context/TimeContext"
import { EarthAtmosphere, EarthClouds } from "./EarthEnhancements"

interface Props {
  planet: PlanetData
  onSelect: (p: PlanetData) => void
  isSelected: boolean
}

const MAX_AXIAL_SPIN_RAD_PER_SEC = 2.0

export function Planet({ planet, onSelect, isSelected }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)
  const cloudRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)
  const spinRef = useRef(0)
  const texture = useTextureSafe(planet.texture)
  const ringTexture = useTextureSafe(planet.hasRings ? SATURN_RING_TEXTURE : "")
  const { dateRef, paused, daysPerSecond } = useTime()

  useFrame((_, delta) => {
    if (!groupRef.current) return

    const days = (dateRef.current - J2000_MS) / 86400000
    const period =
      planet.periodDays && planet.periodDays > 0 ? planet.periodDays : 365.256
    const l0 = planet.meanLongitudeJ2000 ?? 0
    const angleDeg = l0 + 360 * (days / period)
    const angle = (angleDeg * Math.PI) / 180

    groupRef.current.position.set(
      Math.cos(angle) * planet.orbitRadius,
      0,
      -Math.sin(angle) * planet.orbitRadius
    )

    if (meshRef.current) {
      const rawRate = planet.rotationSpeed * 10 * daysPerSecond
      const clampedRate = paused
        ? 0
        : THREE.MathUtils.clamp(
            rawRate,
            -MAX_AXIAL_SPIN_RAD_PER_SEC,
            MAX_AXIAL_SPIN_RAD_PER_SEC
          )
      spinRef.current += clampedRate * delta
      meshRef.current.rotation.y = spinRef.current
    }

    if (cloudRef.current) {
      cloudRef.current.rotation.y = spinRef.current * 1.06
    }
  })

  const ring = useMemo(() => {
    if (!planet.hasRings) return null
    const inner = planet.radius * 1.35
    const outer = planet.radius * 2.3
    const geo = new THREE.RingGeometry(inner, outer, 128)
    const pos = geo.attributes.position as THREE.BufferAttribute
    const uv = geo.attributes.uv as THREE.BufferAttribute
    const v = new THREE.Vector3()

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const r = v.length()
      uv.setXY(i, (r - inner) / (outer - inner), 0.5)
    }
    uv.needsUpdate = true

    return (
      <mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial
          alphaMap={ringTexture || undefined}
          color="#d6c297"
          side={THREE.DoubleSide}
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </mesh>
    )
  }, [planet.hasRings, planet.radius, ringTexture])

  return (
    <group ref={groupRef}>
      <group rotation={[0, 0, planet.axialTilt]}>
        <mesh
          name={`planet-${planet.id}`}
          ref={meshRef}
          onClick={(e) => {
            e.stopPropagation()
            onSelect(planet)
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            document.body.style.cursor = "pointer"
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto"
          }}
        >
          <sphereGeometry args={[planet.radius, 64, 64]} />
          <meshStandardMaterial
            key={texture ? texture.uuid : `fallback-${planet.id}`}
            map={texture || undefined}
            color={texture ? "#ffffff" : planet.color}
            roughness={0.85}
            metalness={0}
          />
        </mesh>

        {planet.id === "earth" && (
          <>
            <EarthClouds radius={planet.radius} meshRef={cloudRef} />
            <EarthAtmosphere radius={planet.radius} />
          </>
        )}

        {ring}
      </group>

      {isSelected && (
        <Html position={[0, planet.radius + 0.6, 0]} center distanceFactor={10}>
          <div className="px-2 py-1 rounded bg-black/70 text-white text-xs whitespace-nowrap">
            {planet.name}
          </div>
        </Html>
      )}
    </group>
  )
}   