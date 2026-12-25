import type { RefObject } from "react"
import * as THREE from "three"
import { useTextureSafe } from "../hooks/useTextureSafe"

const CLOUD_TEXTURE = "/textures/2k_earth_clouds.jpg"

const ATMOSPHERE_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDir = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

const ATMOSPHERE_OUTER_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float glow = pow(ndotv, uPower) * uIntensity;
    gl_FragColor = vec4(uColor * glow, 1.0);
  }
`

interface EarthCloudsProps {
  radius: number
  meshRef: RefObject<THREE.Mesh | null>
}

export function EarthClouds({ radius, meshRef }: EarthCloudsProps) {
  const cloudTexture = useTextureSafe(CLOUD_TEXTURE)

  if (!cloudTexture) return null

  return (
    <mesh ref={meshRef} name="earth-clouds">
      <sphereGeometry args={[radius * 1.012, 64, 64]} />
      <meshStandardMaterial
        key={cloudTexture.uuid}
        alphaMap={cloudTexture}
        color="#ffffff"
        roughness={1}
        metalness={0}
        transparent
        opacity={0.8}
        depthWrite={false}
      />
    </mesh>
  )
}

interface EarthAtmosphereProps {
  radius: number
}

export function EarthAtmosphere({ radius }: EarthAtmosphereProps) {
  return (
    <mesh name="earth-atmosphere-outer">
      <sphereGeometry args={[radius * 1.05, 64, 64]} />
      <shaderMaterial
        vertexShader={ATMOSPHERE_VERTEX}
        fragmentShader={ATMOSPHERE_OUTER_FRAGMENT}
        uniforms={{
          uColor: { value: new THREE.Color("#4a90d9") },
          uIntensity: { value: 1.4 },
          uPower: { value: 2.2 },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.BackSide}
      />
    </mesh>
  )
}