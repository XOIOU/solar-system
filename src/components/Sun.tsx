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
          key={texture ? texture.uuid : "sun-fallback"}
          map={texture || undefined}
          emissiveMap={texture || undefined}
          emissive="#ffcc66"
          emissiveIntensity={3.0}
          color="#000000"
          toneMapped={false}
        />
      </mesh>
      <pointLight
        position={[0, 0, 0]}
        intensity={2.5}
        decay={0}
        distance={0}
        color="#fff4c2"
      />
    </group>
  )
}