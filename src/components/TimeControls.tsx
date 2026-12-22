import { useEffect } from "react"
import { useTime } from "../context/TimeContext"

interface Props {
  compact?: boolean
}

export function TimeControls({ compact = false }: Props) {
  const { timeScale, setTimeScale, paused, setPaused } = useTime()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return
      const el = e.target as HTMLElement | null
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable)
      ) {
        return
      }
      e.preventDefault()
      setPaused(!paused)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [paused, setPaused])

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-3 rounded-xl bg-black/75 backdrop-blur-md border border-white/10 text-white z-10">
      <button
        onClick={() => setPaused(!paused)}
        title="Пауза / продолжить (Space)"
        className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-sm"
      >
        {paused ? "▶" : "⏸"}
      </button>

      <input
        type="range"
        min={0}
        max={compact ? 1 : 5}
        step={0.05}
        value={Math.min(timeScale, compact ? 1 : 5)}
        onChange={(e) => setTimeScale(parseFloat(e.target.value))}
        className="w-40"
      />
      <span className="text-xs w-12 text-white/70">{timeScale.toFixed(1)}×</span>

      {!compact && (
        <div className="flex gap-1">
          {[1, 10, 100].map((v) => (
            <button
              key={v}
              onClick={() => setTimeScale(v)}
              className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-xs"
            >
              ×{v}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}