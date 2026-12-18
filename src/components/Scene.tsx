import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls, Stars } from "@react-three/drei"
import { EffectComposer, Bloom } from "@react-three/postprocessing"
import * as THREE from "three"
import { planets } from "../data/planets"
import type { PlanetData } from "../data/planets"
import { Sun } from "./Sun"
import { Planet } from "./Planet"
import { Orbit } from "./Orbit"
import { useRef } from "react"

interface SceneProps {
  selected: PlanetData | null
  onSelect: (p: PlanetData) => void
}

export function Scene({ selected, onSelect }: SceneProps) {
  return (
    <Canvas 
      dpr={[1, 1.5]} 
      camera={{ position: [0, 18, 30], fov: 55, near: 0.1, far: 20000 }}>
      <color attach="background" args={["#000005"]} />
      <ambientLight intensity={0.35} />
      <Stars radius={500} depth={200} count={12000} factor={7} saturation={0} fade={false} />
      <Sun />
      {planets.map((p) => (
        <Orbit
          key={`orbit-${p.id}`}
          radius={p.orbitRadius}
          highlighted={selected?.id === p.id}
        />
      ))}
      {planets.map((p) => (
        <Planet
          key={p.id}
          planet={p}
          onSelect={onSelect}
          isSelected={selected?.id === p.id}
        />
      ))}
      <CameraRig selected={selected} />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={90}
        maxPolarAngle={Math.PI / 2.05}
      />
      <EffectComposer multisampling={0}>
        <Bloom 
        luminanceThreshold={1.4}
        luminanceSmoothing={0.25}
        intensity={1.2} 
        radius={0.7}
        mipmapBlur
         />
      </EffectComposer>
    </Canvas>
  )
}

function CameraRig({ selected }: { selected: PlanetData | null }) {
  const { camera } = useThree()
  const controls = useThree((s) => s.controls) as any
  const targetPos = useRef(new THREE.Vector3())

  useFrame((state, delta) => {
    if (!selected || !controls) return
    const obj = state.scene.getObjectByName(`planet-${selected.id}`)
    if (!obj) return

    // Получаем МИРОВУЮ позицию планеты на орбите
    obj.getWorldPosition(targetPos.current)

    const t = 1 - Math.pow(0.001, delta)
    controls.target.lerp(targetPos.current, t)

    const dir = camera.position.clone().sub(controls.target).normalize()
    const desiredDist = Math.max(selected.radius * 16, 3.5)
    const currentDist = camera.position.distanceTo(controls.target)
    const newDist = THREE.MathUtils.lerp(currentDist, desiredDist, t)

    camera.position.copy(controls.target).add(dir.multiplyScalar(newDist))
    controls.update()
  })

  return null
}