import { useState, useMemo } from "react"
import { planets } from "../data/planets"
import type { PlanetData } from "../data/planets"

interface Props {
  onSelect: (p: PlanetData) => void
}

export function SearchBar({ onSelect }: Props) {
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return planets.filter((p) => p.name.toLowerCase().includes(q))
  }, [query])

  return (
    <div className="absolute top-4 left-4 w-64">
      <input
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Поиск планеты..."
        className="w-full px-3 py-2 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
      />
      {open && results.length > 0 && (
        <ul className="mt-1 rounded-lg bg-black/85 backdrop-blur-md border border-white/10 overflow-hidden">
          {results.map((p) => (
            <li key={p.id}>
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelect(p)
                  setQuery(p.name)
                  setOpen(false)
                }}
                className="w-full text-left px-3 py-2 text-sm text-white hover:bg-white/10"
              >
                {p.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}