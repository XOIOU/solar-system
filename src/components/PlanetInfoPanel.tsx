import { useEffect, useState } from "react"
import { addFavorite, removeFavorite } from "../api/client"
import { useAuth } from "../context/AuthContext"
import type { PlanetData } from "../data/planets"
import { NotesPanel } from "./NotesPanel"

interface Props {
  planet: PlanetData | null
}

export function PlanetInfoPanel({ planet }: Props) {
  const { user, favorites, refreshFavorites } = useAuth()
  const [favBusy, setFavBusy] = useState(false)
  const [favError, setFavError] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    setCollapsed(false)
  }, [planet?.id])

  if (!planet) return null

  const badgeLabel =
    planet.type === "star"
      ? "Звезда"
      : planet.type === "system"
        ? "Система"
        : "Планета"

  const isFavorite = favorites.some((f) => f.id === planet.id)

  const toggleFavorite = async () => {
    if (!user) return
    setFavBusy(true)
    setFavError(null)
    try {
      if (isFavorite) {
        await removeFavorite(planet.id)
      } else {
        await addFavorite(planet.id)
      }
      await refreshFavorites()
    } catch (err) {
      setFavError(err instanceof Error ? err.message : "Ошибка")
    } finally {
      setFavBusy(false)
    }
  }

  return (
    <>
      <div
        className={`absolute top-16 right-3 sm:right-4 w-[calc(100vw-1.5rem)] sm:w-96 max-h-[calc(100dvh-11rem)] sm:max-h-[calc(100vh-5rem)] overflow-y-auto rounded-xl bg-black/80 backdrop-blur-md border border-white/10 p-3 sm:p-4 text-white shadow-2xl z-10 transition-all duration-300 ease-out ${
          collapsed
            ? "translate-x-[calc(100%+1.5rem)] opacity-0 pointer-events-none"
            : "translate-x-0 opacity-100"
        }`}
      >
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <div className="inline-block px-2 py-0.5 mb-1.5 rounded text-[10px] uppercase tracking-wider bg-white/10 text-white/70">
              {badgeLabel}
            </div>
            <h2 className="text-lg sm:text-xl font-semibold leading-tight">{planet.name}</h2>
          </div>
          <button
            onClick={() => setCollapsed(true)}
            title="Свернуть панель"
            aria-label="Свернуть панель"
            className="text-white/70 hover:text-white text-sm shrink-0 px-2 py-1 rounded hover:bg-white/10 transition-colors"
          >
            &gt;&gt;
          </button>
        </div>

        <p className="text-sm text-white/80 leading-relaxed">{planet.description}</p>

        {planet.type !== "system" && (
          <div className="mt-3">
            {user ? (
              <button
                disabled={favBusy}
                onClick={toggleFavorite}
                className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                  isFavorite
                    ? "bg-amber-500/20 border border-amber-400/40 text-amber-300 hover:bg-amber-500/30"
                    : "bg-white/10 hover:bg-white/20 text-white"
                }`}
              >
                {isFavorite ? "★ Убрать из избранного" : "☆ Добавить в избранное"}
              </button>
            ) : (
              <div className="text-xs text-white/45">
                Войдите, чтобы добавлять в избранное и вести заметки.
              </div>
            )}
            {favError && <div className="text-xs text-red-400 mt-1">{favError}</div>}
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 min-[420px]:grid-cols-2 gap-2 text-xs">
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
            <div className="col-span-full rounded-lg bg-white/5 p-2.5">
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
            <div>Период (сут.): {planet.periodDays ?? "—"}</div>
            <div>Наклон оси: {planet.axialTilt.toFixed(2)}</div>
          </div>
        )}

        {planet.type !== "system" && <NotesPanel planetId={planet.id} />}
      </div>

      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          title="Развернуть панель"
          aria-label="Развернуть панель"
          className="absolute top-16 right-0 z-10 h-14 w-8 rounded-l-lg bg-black/80 backdrop-blur-md border border-r-0 border-white/10 text-white/80 hover:text-white hover:bg-white/10 flex items-center justify-center text-sm shadow-xl transition-colors"
        >
          &lt;&lt;
        </button>
      )}
    </>
  )
}