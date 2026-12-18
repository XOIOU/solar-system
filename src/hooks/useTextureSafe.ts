import { useEffect, useState } from "react"
import * as THREE from "three"

export function useTextureSafe(url: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    if (!url) return
    let cancelled = false
    const loader = new THREE.TextureLoader()
    loader.load(
      url,
      (t) => {
        if (cancelled) return
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8
        t.needsUpdate = true
        setTexture(t)
      },
      undefined,
      () => console.warn("Texture failed to load:", url)
    )
    return () => { cancelled = true }
  }, [url])

  return texture
}