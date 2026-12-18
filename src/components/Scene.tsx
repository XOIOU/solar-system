import { useRef, useEffect } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { EffectComposer, Bloom } from "@react-three/postprocessing"
import * as THREE from "three"
import { planets } from "../data/planets"
import type { PlanetData } from "../data/planets"
import { Sun } from "./Sun"
import { Planet } from "./Planet"
import { Orbit } from "./Orbit"
import { MilkyWayBackground } from "./MilkyWayBackground"

interface SceneProps {
  selected: PlanetData | null
  onSelect: (p: PlanetData) => void
  resetTrigger: number
}

const HOME_POSITION = new THREE.Vector3(0, 18, 30)
const HOME_TARGET = new THREE.Vector3(0, 0, 0)

export function Scene({ selected, onSelect, resetTrigger }: SceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 18, 30], fov: 55, near: 0.1, far: 2000 }}
    >
      <MilkyWayBackground />
      <ambientLight intensity={0.35} />

      <Sun onSelect={onSelect} isSelected={selected?.id === "sun"} />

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

      <CameraRig selected={selected} resetTrigger={resetTrigger} />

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
          luminanceSmoothing={0.2}
          intensity={1.0}
          radius={0.65}
          mipmapBlur
        />
      </EffectComposer>
    </Canvas>
  )
}

function CameraRig({
  selected,
  resetTrigger,
}: {
  selected: PlanetData | null
  resetTrigger: number
}) {
  const { camera } = useThree()
  const controls = useThree((s) => s.controls) as any
  const targetPos = useRef(new THREE.Vector3())
  const isResetting = useRef(false)
  const prevTrigger = useRef(resetTrigger)

  useEffect(() => {
    if (resetTrigger !== prevTrigger.current) {
      prevTrigger.current = resetTrigger
      isResetting.current = true
    }
  }, [resetTrigger])

  useFrame((state, delta) => {
    if (!controls) return

    const t = 1 - Math.pow(0.001, delta)

    // Если выбрана планета или Солнце — фокусируемся на них
    if (selected) {
      isResetting.current = false
      const obj = state.scene.getObjectByName(`planet-${selected.id}`)
      if (!obj) return

      obj.getWorldPosition(targetPos.current)
      controls.target.lerp(targetPos.current, t)

      const dir = camera.position.clone().sub(controls.target).normalize()
      const desiredDist =
        selected.id === "sun"
          ? selected.radius * 4.5
          : Math.max(selected.radius * 16, 3.5)
      const currentDist = camera.position.distanceTo(controls.target)
      const newDist = THREE.MathUtils.lerp(currentDist, desiredDist, t)

      camera.position.copy(controls.target).add(dir.multiplyScalar(newDist))
      controls.update()
      return
    }

    // Если нажата кнопка «Главный вид» — плавно возвращаемся к обзору
    if (isResetting.current) {
      controls.target.lerp(HOME_TARGET, t)
      camera.position.lerp(HOME_POSITION, t)
      controls.update()

      if (
        camera.position.distanceTo(HOME_POSITION) < 0.05 &&
        controls.target.distanceTo(HOME_TARGET) < 0.05
      ) {
        camera.position.copy(HOME_POSITION)
        controls.target.copy(HOME_TARGET)
        controls.update()
        isResetting.current = false
      }
    }
  })

  return null
}