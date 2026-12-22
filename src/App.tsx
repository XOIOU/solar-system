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
  const { setTimeScale } = useTime()
  const [bodies, setBodies] = useState<PlanetData[]>(allBodies)
  const [selected, setSelected] = useState<PlanetData | null>(null)
  const [resetTrigger, setResetTrigger] = useState(0)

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

  const handleSelect = (p: PlanetData) => {
    setSelected(p)
    if (p.type === "planet") {
      setTimeScale(1)
    }
  }

  const handleHome = () => {
    setSelected(null)
    setResetTrigger((n) => n + 1)
  }

  const panelData = selected ?? solarSystemData
  const isPlanetFocused = selected?.type === "planet"

  return (
    <div className="relative w-screen h-screen">
      <Scene
        planets={bodies.length > 0 ? bodies : fallbackPlanets}
        selected={selected}
        onSelect={handleSelect}
        resetTrigger={resetTrigger}
      />

      <div className="absolute top-4 left-4 flex items-start gap-2 z-10">
        <SearchBar bodies={bodies} onSelect={handleSelect} />
        <button
          onClick={handleHome}
          title="Главный вид Солнечной системы"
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
      </div>

      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <AuthPanel />
      </div>

      <PlanetInfoPanel planet={panelData} />

      <TimeControls compact={isPlanetFocused} />
    </div>
  )
}