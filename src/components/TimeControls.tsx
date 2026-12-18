import { useTime } from "../context/TimeContext"

export function TimeControls() {
  const { timeScale, setTimeScale, paused, setPaused } = useTime()

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-3 rounded-xl bg-black/75 backdrop-blur-md border border-white/10 text-white">
      <button
        onClick={() => setPaused(!paused)}
        className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-sm"
      >
        {paused ? "▶" : "⏸"}
      </button>

      <input
        type="range"
        min={0}
        max={5}
        step={0.1}
        value={timeScale}
        onChange={(e) => setTimeScale(parseFloat(e.target.value))}
        className="w-40"
      />
      <span className="text-xs w-10 text-white/70">{timeScale.toFixed(1)}×</span>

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
    </div>
  )
}