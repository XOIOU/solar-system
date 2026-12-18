import { useState, useMemo } from "react"
import { allBodies } from "../data/planets"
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
    return allBodies.filter((p) => p.name.toLowerCase().includes(q))
  }, [query])

  return (
    <div className="relative w-64">
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Поиск планеты или Солнца..."
        className="w-full h-10 px-3 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
      />
      {open && results.length > 0 && (
        <ul className="absolute left-0 right-0 mt-1 rounded-lg bg-black/85 backdrop-blur-md border border-white/10 overflow-hidden z-20">
          {results.map((p) => (
            <li key={p.id}>
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelect(p)
                  setQuery(p.name)
                  setOpen(false)
                }}
                className="w-full flex items-center justify-between text-left px-3 py-2 text-sm text-white hover:bg-white/10"
              >
                <span>{p.name}</span>
                <span className="text-[10px] uppercase tracking-wider text-white/40">
                  {p.type === "star" ? "звезда" : "планета"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}