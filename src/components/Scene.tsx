import { useRef, useEffect } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { EffectComposer, Bloom } from "@react-three/postprocessing"
import * as THREE from "three"
import type { PlanetData } from "../data/planets"
import { Sun } from "./Sun"
import { Planet } from "./Planet"
import { Orbit } from "./Orbit"
import { MilkyWayBackground } from "./MilkyWayBackground"

interface SceneProps {
  planets: PlanetData[]
  selected: PlanetData | null
  onSelect: (p: PlanetData) => void
  resetTrigger: number
}

const HOME_POSITION = new THREE.Vector3(0, 18, 30)
const HOME_TARGET = new THREE.Vector3(0, 0, 0)

export function Scene({ planets, selected, onSelect, resetTrigger }: SceneProps) {
  const onlyPlanets = planets.filter((p) => p.type === "planet")

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 18, 30], fov: 55, near: 0.05, far: 2000 }}
    >
      <MilkyWayBackground />
      <ambientLight intensity={0.35} />

      <Sun onSelect={onSelect} isSelected={selected?.id === "sun"} />

      {onlyPlanets.map((p) => (
        <Orbit
          key={`orbit-${p.id}`}
          radius={p.orbitRadius}
          highlighted={selected?.id === p.id}
        />
      ))}

      {onlyPlanets.map((p) => (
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
        minDistance={0.25}
        maxDistance={120}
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
  const deltaVec = useRef(new THREE.Vector3())

  const isResetting = useRef(false)
  const isFocusing = useRef(false)
  const focusElapsed = useRef(0)
  const prevSelectedId = useRef<string | null>(null)
  const prevTrigger = useRef(resetTrigger)

  useEffect(() => {
    if (selected?.id !== prevSelectedId.current) {
      prevSelectedId.current = selected?.id ?? null
      if (selected) {
        isFocusing.current = true
        focusElapsed.current = 0
        isResetting.current = false
      }
    }
  }, [selected])

  useFrame((state, delta) => {
    if (!controls) return
    const t = 1 - Math.pow(0.001, delta)

    if (selected) {
      const obj = state.scene.getObjectByName(`planet-${selected.id}`)
      if (!obj) return
      obj.getWorldPosition(targetPos.current)

      if (isFocusing.current) {
        focusElapsed.current += delta
        controls.target.lerp(targetPos.current, t)

        const dir = camera.position.clone().sub(controls.target).normalize()
        const desiredDist =
          selected.id === "sun"
            ? selected.radius * 4.5
            : Math.max(selected.radius * 5.5, 0.75)
        const currentDist = camera.position.distanceTo(controls.target)
        const newDist = THREE.MathUtils.lerp(currentDist, desiredDist, t)

        camera.position.copy(controls.target).add(dir.multiplyScalar(newDist))
        controls.update()

        if (focusElapsed.current > 0.7) {
          isFocusing.current = false
        }
      } else {
        deltaVec.current.copy(targetPos.current).sub(controls.target)
        controls.target.add(deltaVec.current)
        camera.position.add(deltaVec.current)
        controls.update()
      }
      return
    }

    if (resetTrigger !== prevTrigger.current) {
      prevTrigger.current = resetTrigger
      isResetting.current = true
      isFocusing.current = false
    }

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