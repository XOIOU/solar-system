import { useMemo } from "react"
import * as THREE from "three"

interface Props {
  radius: number
  highlighted?: boolean
}

export function Orbit({ radius, highlighted }: Props) {
  const line = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const segments = 128
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(pts)
    const material = new THREE.LineBasicMaterial({
      color: highlighted ? "#ffffff" : "#555555",
      transparent: true,
      opacity: highlighted ? 0.9 : 0.35,
    })
    return new THREE.Line(geometry, material)
  }, [radius, highlighted])

  return <primitive object={line} />
}