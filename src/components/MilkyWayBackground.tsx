import { useEffect } from "react"
import { useThree } from "@react-three/fiber"
import * as THREE from "three"
import { useTextureSafe } from "../hooks/useTextureSafe"

const MILKY_WAY_TEXTURE = "/textures/8k_stars_milky_way.jpg"

export function MilkyWayBackground() {
  const { scene } = useThree()
  const texture = useTextureSafe(MILKY_WAY_TEXTURE)

  useEffect(() => {
    if (!texture) return

    texture.mapping = THREE.EquirectangularReflectionMapping
    texture.colorSpace = THREE.SRGBColorSpace
    texture.needsUpdate = true

    scene.background = texture
    scene.backgroundIntensity = 0.85
    scene.backgroundBlurriness = 0.01

    return () => {
      scene.background = null
    }
  }, [scene, texture])

  return null
}