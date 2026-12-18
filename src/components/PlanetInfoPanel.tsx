import type { PlanetData } from "../data/planets"

interface Props {
  planet: PlanetData | null
  onClose: () => void
}

export function PlanetInfoPanel({ planet, onClose }: Props) {
  if (!planet) return null
  return (
    <div className="absolute top-4 right-4 w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-black/75 backdrop-blur-md border border-white/10 p-4 text-white">
      <div className="flex items-start justify-between mb-2">
        <h2 className="text-xl font-semibold">{planet.name}</h2>
        <button
          onClick={onClose}
          className="text-white/60 hover:text-white text-sm"
          aria-label="Закрыть"
        >
          ✕
        </button>
      </div>
      <p className="text-sm text-white/80 leading-relaxed">{planet.description}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-white/60">
        <div>Радиус (усл.): {planet.radius}</div>
        <div>Орбита (усл.): {planet.orbitRadius}</div>
        <div>Скорость: {planet.speed}</div>
        <div>Наклон оси: {planet.axialTilt.toFixed(2)}</div>
      </div>
    </div>
  )
}