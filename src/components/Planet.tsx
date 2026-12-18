import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import * as THREE from "three"
import { SATURN_RING_TEXTURE } from "../data/planets"
import type { PlanetData } from "../data/planets"
import { useTextureSafe } from "../hooks/useTextureSafe"
import { useTime } from "../context/TimeContext"

interface Props {
  planet: PlanetData
  onSelect: (p: PlanetData) => void
  isSelected: boolean
}

const BASE_SPEED = 0.3

export function Planet({ planet, onSelect, isSelected }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)
  const angle = useRef(Math.random() * Math.PI * 2)
  const texture = useTextureSafe(planet.texture)
  const ringTexture = useTextureSafe(planet.hasRings ? SATURN_RING_TEXTURE : "")
  const { timeScale, paused } = useTime()

  useFrame((_, delta) => {
    if (!groupRef.current) return
    if (!paused) {
      angle.current += delta * planet.speed * BASE_SPEED * timeScale
      groupRef.current.position.set(
        Math.cos(angle.current) * planet.orbitRadius,
        0,
        Math.sin(angle.current) * planet.orbitRadius
      )
      if (meshRef.current) {
        meshRef.current.rotation.y += delta * planet.rotationSpeed * timeScale * 4
      }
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
            emissive={isSelected ? planet.color : "#000000"}
            emissiveIntensity={isSelected ? 0.2 : 0}
          />
        </mesh>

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