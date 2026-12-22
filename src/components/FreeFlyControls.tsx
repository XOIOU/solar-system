import { useEffect, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"

interface Props {
  enabled: boolean
}

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el) return false
  return (
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.tagName === "SELECT" ||
    el.isContentEditable
  )
}

export function FreeFlyControls({ enabled }: Props) {
  const { camera, gl } = useThree()
  const keys = useRef<Record<string, boolean>>({})
  const yaw = useRef(0)
  const pitch = useRef(0)
  const locked = useRef(false)
  const dragging = useRef(false)
  const lastClient = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!enabled) {
      keys.current = {}
      dragging.current = false
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock()
      }
      return
    }

    locked.current = document.pointerLockElement === gl.domElement

    const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, "YXZ")
    yaw.current = euler.y
    pitch.current = THREE.MathUtils.clamp(
      euler.x,
      -Math.PI / 2 + 0.02,
      Math.PI / 2 - 0.02
    )

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      keys.current[e.code] = true
      if (
        [
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "KeyQ",
          "KeyE",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
        ].includes(e.code)
      ) {
        e.preventDefault()
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false
    }

    const onPointerLockChange = () => {
      locked.current = document.pointerLockElement === gl.domElement
      if (!locked.current) dragging.current = false
    }

    const onMouseMove = (e: MouseEvent) => {
      if (locked.current) {
        yaw.current -= e.movementX * 0.0022
        pitch.current = THREE.MathUtils.clamp(
          pitch.current - e.movementY * 0.0022,
          -Math.PI / 2 + 0.02,
          Math.PI / 2 - 0.02
        )
      } else if (dragging.current) {
        const dx = e.clientX - lastClient.current.x
        const dy = e.clientY - lastClient.current.y
        lastClient.current = { x: e.clientX, y: e.clientY }
        yaw.current -= dx * 0.004
        pitch.current = THREE.MathUtils.clamp(
          pitch.current - dy * 0.004,
          -Math.PI / 2 + 0.02,
          Math.PI / 2 - 0.02
        )
      }
    }

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0 || locked.current) return
      dragging.current = true
      lastClient.current = { x: e.clientX, y: e.clientY }
    }

    const onMouseUp = () => {
      dragging.current = false
    }

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    document.addEventListener("pointerlockchange", onPointerLockChange)
    window.addEventListener("mousemove", onMouseMove)
    gl.domElement.addEventListener("mousedown", onMouseDown)
    window.addEventListener("mouseup", onMouseUp)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      document.removeEventListener("pointerlockchange", onPointerLockChange)
      window.removeEventListener("mousemove", onMouseMove)
      gl.domElement.removeEventListener("mousedown", onMouseDown)
      window.removeEventListener("mouseup", onMouseUp)
    }
  }, [enabled, camera, gl])

  useFrame((_, delta) => {
    if (!enabled) return
    const dt = Math.min(delta, 0.05)

    camera.quaternion.setFromEuler(
      new THREE.Euler(pitch.current, yaw.current, 0, "YXZ")
    )

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion)
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
    const up = new THREE.Vector3(0, 1, 0)

    const move = new THREE.Vector3()
    if (keys.current["KeyW"] || keys.current["ArrowUp"]) move.add(forward)
    if (keys.current["KeyS"] || keys.current["ArrowDown"]) move.sub(forward)
    if (keys.current["KeyD"] || keys.current["ArrowRight"]) move.add(right)
    if (keys.current["KeyA"] || keys.current["ArrowLeft"]) move.sub(right)
    if (keys.current["KeyE"]) move.add(up)
    if (keys.current["KeyQ"]) move.sub(up)

    if (move.lengthSq() > 0) {
      move.normalize()
      const distFromSun = camera.position.length()
      const baseSpeed = THREE.MathUtils.clamp(distFromSun * 0.35, 3.5, 28)
      const boost =
        keys.current["ShiftLeft"] || keys.current["ShiftRight"] ? 4 : 1
      camera.position.addScaledVector(move, baseSpeed * boost * dt)
    }
  })

  return null
}