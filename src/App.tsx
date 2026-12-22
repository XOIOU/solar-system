import { useEffect, useState } from "react"
import { TimeProvider, useTime } from "./context/TimeContext"
import { AuthProvider } from "./context/AuthContext"
import { Scene } from "./components/Scene"
import { PlanetInfoPanel } from "./components/PlanetInfoPanel"
import { SearchBar } from "./components/SearchBar"
import { TimeControls } from "./components/TimeControls"
import { AuthPanel } from "./components/AuthPanel"
import { fetchPlanets } from "./api/client"
import { allBodies, planets as fallbackPlanets, solarSystemData } from "./data/planets"
import type { PlanetData } from "./data/planets"

const FOCUS_MIN_ORBIT_SECONDS = 45
const MAX_DAYS_PER_SECOND = 365.25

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

export default function App() {
  return (
    <AuthProvider>
      <TimeProvider>
        <AppContent />
      </TimeProvider>
    </AuthProvider>
  )
}

function AppContent() {
  const { setFocusLimit } = useTime()
  const [bodies, setBodies] = useState<PlanetData[]>(allBodies)
  const [selected, setSelected] = useState<PlanetData | null>(null)
  const [resetTrigger, setResetTrigger] = useState(0)
  const [freeFly, setFreeFly] = useState(false)

  useEffect(() => {
    fetchPlanets()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setBodies(data)
        }
      })
      .catch(() => {
        setBodies(allBodies)
      })
  }, [])

  useEffect(() => {
    if (selected?.type === "planet" && selected.periodDays) {
      const limit = Math.min(
        MAX_DAYS_PER_SECOND,
        selected.periodDays / FOCUS_MIN_ORBIT_SECONDS
      )
      setFocusLimit(limit)
    } else {
      setFocusLimit(null)
    }

    return () => {
      setFocusLimit(null)
    }
  }, [selected, setFocusLimit])

  const handleSelect = (p: PlanetData) => {
    setSelected(p)
    setFreeFly(false)
    if (document.pointerLockElement) {
      document.exitPointerLock()
    }
  }

  const handleHome = () => {
    setSelected(null)
    setFreeFly(false)
    if (document.pointerLockElement) {
      document.exitPointerLock()
    }
    setResetTrigger((n) => n + 1)
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Escape") return
      if (isTypingTarget(e.target)) return
      if (freeFly) return
      if (!selected) return
      e.preventDefault()
      handleHome()
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [selected, freeFly])

  const toggleFreeFly = () => {
    const next = !freeFly
    setFreeFly(next)
    if (next) {
      setSelected(null)
      const canvas = document.querySelector("canvas")
      canvas?.requestPointerLock?.()
    } else if (document.pointerLockElement) {
      document.exitPointerLock()
    }
  }

  const lockPointer = () => {
    const canvas = document.querySelector("canvas")
    canvas?.requestPointerLock?.()
  }

  const panelData = selected ?? solarSystemData

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <Scene
        planets={bodies.length > 0 ? bodies : fallbackPlanets}
        selected={selected}
        onSelect={handleSelect}
        resetTrigger={resetTrigger}
        freeFly={freeFly}
      />

      {freeFly && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full border border-sky-300/70 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-sky-300" />
          </div>
        </div>
      )}

      <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex items-start gap-2 z-20 max-w-[calc(100vw-1.5rem)]">
        <SearchBar bodies={bodies} onSelect={handleSelect} />
        <button
          onClick={handleHome}
          title="Главный вид Солнечной системы (Esc)"
          aria-label="Главный вид"
          className="h-10 w-10 shrink-0 flex items-center justify-center rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20h14V9.5" />
          </svg>
        </button>

        <button
          onClick={toggleFreeFly}
          title={freeFly ? "Выйти в режим орбиты" : "Свободный полёт (WASD + мышь)"}
          aria-label="Свободный полёт"
          className={`h-10 px-3 shrink-0 flex items-center gap-2 rounded-lg backdrop-blur-md border transition-colors ${
            freeFly
              ? "bg-sky-500/80 border-sky-300/50 text-white"
              : "bg-black/75 border-white/10 text-white/80 hover:text-white hover:bg-white/10"
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2l7 7-7 13-7-13 7-7z" />
            <circle cx="12" cy="9" r="1.5" />
          </svg>
          {freeFly && <span className="text-xs font-medium hidden sm:inline">Полёт</span>}
        </button>
      </div>

      <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-20 flex items-center gap-2">
        <AuthPanel />
      </div>

      <PlanetInfoPanel planet={panelData} />

      {freeFly && (
        <div className="hidden md:block absolute bottom-24 left-6 z-20 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 px-3 py-2 text-[11px] text-white/75 leading-relaxed">
          <div className="font-medium text-white/90 mb-0.5">Свободный полёт</div>
          <div>
            <span className="text-sky-300">WASD</span> — движение ·{" "}
            <span className="text-sky-300">Q / E</span> — вниз / вверх
          </div>
          <div>
            <span className="text-sky-300">Shift</span> — ускорение ·{" "}
            <span className="text-sky-300">Мышь</span> — обзор ·{" "}
            <span className="text-sky-300">ESC</span> — отпустить курсор
          </div>
          {typeof document !== "undefined" && document.pointerLockElement === null && (
            <button
              onClick={lockPointer}
              className="mt-1.5 px-2 py-1 rounded bg-sky-500 hover:bg-sky-400 text-white text-[11px]"
            >
              Захватить курсор
            </button>
          )}
        </div>
      )}

      <TimeControls />
    </div>
  )
}