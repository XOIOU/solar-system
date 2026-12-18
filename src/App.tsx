import { useState } from "react"
import { TimeProvider } from "./context/TimeContext"
import { Scene } from "./components/Scene"
import { PlanetInfoPanel } from "./components/PlanetInfoPanel"
import { SearchBar } from "./components/SearchBar"
import { TimeControls } from "./components/TimeControls"
import type { PlanetData } from "./data/planets"

export default function App() {
  const [selected, setSelected] = useState<PlanetData | null>(null)

  return (
    <TimeProvider>
      <div className="relative w-screen h-screen">
        <Scene selected={selected} onSelect={setSelected} />
        <SearchBar onSelect={setSelected} />
        <PlanetInfoPanel planet={selected} onClose={() => setSelected(null)} />
        <TimeControls />
      </div>
    </TimeProvider>
  )
}