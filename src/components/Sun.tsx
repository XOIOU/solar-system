import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { SUN_TEXTURE } from "../data/planets"
import { useTextureSafe } from "../hooks/useTextureSafe"

export function Sun() {
  const meshRef = useRef<THREE.Mesh>(null)
  const texture = useTextureSafe(SUN_TEXTURE)

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.05
  })

  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          map={texture || undefined}
          color={texture ? "#ffffff" : "#ffcc33"}
          emissive="#ffaa00"
          emissiveIntensity={1.4}
        />
      </mesh>
      <pointLight
        position={[0, 0, 0]}
        intensity={5}
        distance={0}
        decay={0}
        color="#fff4c2"
      />
    </group>
  )
}