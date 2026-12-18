import type { PlanetData } from "../data/planets"

interface Props {
  planet: PlanetData | null
  onClose: () => void
}

export function PlanetInfoPanel({ planet, onClose }: Props) {
  if (!planet) return null

  const badgeLabel =
    planet.type === "star"
      ? "Звезда"
      : planet.type === "system"
        ? "Система"
        : "Планета"

  return (
    <div className="absolute top-4 right-4 w-96 max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-xl bg-black/80 backdrop-blur-md border border-white/10 p-4 text-white shadow-2xl z-10">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <div className="inline-block px-2 py-0.5 mb-1.5 rounded text-[10px] uppercase tracking-wider bg-white/10 text-white/70">
            {badgeLabel}
          </div>
          <h2 className="text-xl font-semibold leading-tight">{planet.name}</h2>
        </div>
        <button
          onClick={onClose}
          className="text-white/60 hover:text-white text-sm shrink-0"
          aria-label="Закрыть"
        >
          ✕
        </button>
      </div>

      <p className="text-sm text-white/80 leading-relaxed">{planet.description}</p>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        {planet.diameter && (
          <div className="rounded-lg bg-white/5 p-2.5">
            <div className="text-white/45">Диаметр / размер</div>
            <div className="text-white/90 mt-0.5">{planet.diameter}</div>
          </div>
        )}
        {planet.distanceFromSun && (
          <div className="rounded-lg bg-white/5 p-2.5">
            <div className="text-white/45">Расположение</div>
            <div className="text-white/90 mt-0.5">{planet.distanceFromSun}</div>
          </div>
        )}
        {planet.orbitalPeriod && (
          <div className="rounded-lg bg-white/5 p-2.5">
            <div className="text-white/45">Период обращения</div>
            <div className="text-white/90 mt-0.5">{planet.orbitalPeriod}</div>
          </div>
        )}
        {planet.dayLength && (
          <div className="rounded-lg bg-white/5 p-2.5">
            <div className="text-white/45">
              {planet.type === "system" ? "Состав" : "Сутки"}
            </div>
            <div className="text-white/90 mt-0.5">{planet.dayLength}</div>
          </div>
        )}
        {planet.temperature && (
          <div className="rounded-lg bg-white/5 p-2.5">
            <div className="text-white/45">Температура</div>
            <div className="text-white/90 mt-0.5">{planet.temperature}</div>
          </div>
        )}
        {planet.gravity && (
          <div className="rounded-lg bg-white/5 p-2.5">
            <div className="text-white/45">Гравитация</div>
            <div className="text-white/90 mt-0.5">{planet.gravity}</div>
          </div>
        )}
        {planet.moons && (
          <div className="col-span-2 rounded-lg bg-white/5 p-2.5">
            <div className="text-white/45">Спутники / окружение</div>
            <div className="text-white/90 mt-0.5">{planet.moons}</div>
          </div>
        )}
      </div>

      {planet.facts && planet.facts.length > 0 && (
        <div className="mt-4">
          <h3 className="text-xs uppercase tracking-wider text-white/50 mb-1.5">
            Интересные факты
          </h3>
          <ul className="space-y-1.5 text-xs text-white/80 list-disc list-inside">
            {planet.facts.map((fact, i) => (
              <li key={i}>{fact}</li>
            ))}
          </ul>
        </div>
      )}

      {planet.type === "planet" && (
        <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-[11px] text-white/50">
          <div>Радиус (усл.): {planet.radius}</div>
          <div>Орбита (усл.): {planet.orbitRadius}</div>
          <div>Скорость: {planet.speed}</div>
          <div>Наклон оси: {planet.axialTilt.toFixed(2)}</div>
        </div>
      )}
    </div>
  )
}