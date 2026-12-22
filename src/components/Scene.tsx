import { useRef, useEffect } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { EffectComposer, Bloom } from "@react-three/postprocessing"
import * as THREE from "three"
import { sunData } from "../data/planets"
import type { PlanetData } from "../data/planets"
import { Sun } from "./Sun"
import { Planet } from "./Planet"
import { Orbit } from "./Orbit"
import { MilkyWayBackground } from "./MilkyWayBackground"
import { FreeFlyControls } from "./FreeFlyControls"

interface SceneProps {
  planets: PlanetData[]
  selected: PlanetData | null
  onSelect: (p: PlanetData) => void
  resetTrigger: number
  freeFly: boolean
}

const HOME_POSITION = new THREE.Vector3(0, 18, 30)
const HOME_TARGET = new THREE.Vector3(0, 0, 0)

export function Scene({
  planets,
  selected,
  onSelect,
  resetTrigger,
  freeFly,
}: SceneProps) {
  const onlyPlanets = planets.filter((p) => p.type === "planet")
  const collisionBodies = planets.some((p) => p.id === "sun")
    ? planets
    : [sunData, ...planets]

  const sunRadius = 2
  const selectedRadius = selected?.radius ?? sunRadius
  const ringOuter = selected?.hasRings ? selectedRadius * 2.35 : 0
  const minDistance = selected
    ? Math.max(selectedRadius * 1.35 + 0.08, ringOuter, 0.28)
    : sunRadius * 1.35 + 0.08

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

      <FreeFlyControls enabled={freeFly} />

      <CameraRig
        selected={selected}
        resetTrigger={resetTrigger}
        minDistance={minDistance}
        bodies={collisionBodies}
        freeFly={freeFly}
      />

      <OrbitControls
        makeDefault
        enabled={!freeFly}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={minDistance}
        maxDistance={120}
        maxPolarAngle={Math.PI}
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
  minDistance,
  bodies,
  freeFly,
}: {
  selected: PlanetData | null
  resetTrigger: number
  minDistance: number
  bodies: PlanetData[]
  freeFly: boolean
}) {
  const { camera } = useThree()
  const controls = useThree((s) => s.controls) as any
  const targetPos = useRef(new THREE.Vector3())
  const deltaVec = useRef(new THREE.Vector3())
  const bodyPos = useRef(new THREE.Vector3())

  const isResetting = useRef(false)
  const isFocusing = useRef(false)
  const focusElapsed = useRef(0)
  const prevSelectedId = useRef<string | null>(null)
  const prevTrigger = useRef(resetTrigger)
  const prevFreeFly = useRef(freeFly)

  useEffect(() => {
    if (selected?.id !== prevSelectedId.current) {
      prevSelectedId.current = selected?.id ?? null
      if (selected && !freeFly) {
        isFocusing.current = true
        focusElapsed.current = 0
        isResetting.current = false
      }
    }
  }, [selected, freeFly])

  useEffect(() => {
    if (prevFreeFly.current && !freeFly && controls) {
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(
        camera.quaternion
      )
      controls.target.copy(camera.position).addScaledVector(forward, 6)
      controls.update()
    }
    prevFreeFly.current = freeFly
  }, [freeFly, controls, camera])

  useFrame((state, delta) => {
    if (!controls) return

    controls.minDistance = minDistance
    const t = 1 - Math.pow(0.001, delta)

    if (!freeFly) {
      if (resetTrigger !== prevTrigger.current) {
        prevTrigger.current = resetTrigger
        isResetting.current = true
        isFocusing.current = false
      }

      if (selected) {
        const obj = state.scene.getObjectByName(`planet-${selected.id}`)
        if (obj) {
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

            camera.position
              .copy(controls.target)
              .add(dir.multiplyScalar(newDist))

            if (focusElapsed.current > 0.7) {
              isFocusing.current = false
            }
          } else {
            deltaVec.current.copy(targetPos.current).sub(controls.target)
            controls.target.add(deltaVec.current)
            camera.position.add(deltaVec.current)
          }
        }
      } else if (isResetting.current) {
        controls.target.lerp(HOME_TARGET, t)
        camera.position.lerp(HOME_POSITION, t)

        if (
          camera.position.distanceTo(HOME_POSITION) < 0.05 &&
          controls.target.distanceTo(HOME_TARGET) < 0.05
        ) {
          camera.position.copy(HOME_POSITION)
          controls.target.copy(HOME_TARGET)
          isResetting.current = false
        }
      }
    }

    for (const body of bodies) {
      const bodyObj = state.scene.getObjectByName(`planet-${body.id}`)
      if (!bodyObj) continue
      bodyObj.getWorldPosition(bodyPos.current)

      const ringOuter = body.hasRings ? body.radius * 2.35 : 0
      const safeRadius = Math.max(body.radius * 1.22 + 0.06, ringOuter)

      const dist = camera.position.distanceTo(bodyPos.current)
      if (dist < safeRadius) {
        const pushDir = camera.position.clone().sub(bodyPos.current)
        if (pushDir.lengthSq() < 1e-8) {
          pushDir.set(0, 1, 0)
        } else {
          pushDir.normalize()
        }
        camera.position
          .copy(bodyPos.current)
          .add(pushDir.multiplyScalar(safeRadius))
      }
    }

    if (!freeFly) {
      controls.update()
    }
  })

  return null
}