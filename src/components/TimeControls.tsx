import { useEffect, useState } from "react"
import { useTime } from "../context/TimeContext"

const REAL_TIME_DAYS_PER_SECOND = 1 / 86400

const SPEED_PRESETS = [
  { label: "Реальное", value: REAL_TIME_DAYS_PER_SECOND },
  { label: "1 ч/с", value: 1 / 24 },
  { label: "1 д/с", value: 1 },
  { label: "1 нед/с", value: 7 },
  { label: "1 мес/с", value: 30 },
  { label: "1 год/с", value: 365.25 },
]

const QUICK_YEAR_OFFSETS = [10, 100]

function formatDateUtc(d: Date): string {
  return d.toISOString().slice(0, 16).replace("T", " ") + " UTC"
}

function toInputUtc(d: Date): string {
  return d.toISOString().slice(0, 16)
}

function yearsLabel(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return `${n} год`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} года`
  return `${n} лет`
}

function formatRate(daysPerSecond: number): string {
  const abs = Math.abs(daysPerSecond)
  const sign = daysPerSecond < 0 ? "-" : "+"
  if (Math.abs(abs - REAL_TIME_DAYS_PER_SECOND) < 1e-9) {
    return "реальное время"
  }
  if (abs >= 1) {
    return `${sign}${abs.toFixed(abs % 1 === 0 ? 0 : 1)} дн/с`
  }
  const hours = abs * 24
  if (hours >= 1) {
    return `${sign}${Math.round(hours)} ч/с`
  }
  return `${sign}${Math.round(abs * 86400)} с/с`
}

export function TimeControls() {
  const {
    paused,
    togglePaused,
    daysPerSecond,
    setDaysPerSecond,
    displayDate,
    setDate,
    setToNow,
  } = useTime()

  const [open, setOpen] = useState(false)
  const [dateInput, setDateInput] = useState(toInputUtc(displayDate))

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
      togglePaused()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [togglePaused])

  const absRate = Math.abs(daysPerSecond)
  const isReverse = daysPerSecond < 0

  const applyInput = () => {
    if (!dateInput) return
    const d = new Date(dateInput + ":00Z")
    if (!Number.isNaN(d.getTime())) {
      setDate(d)
      setOpen(false)
    }
  }

  const openPicker = () => {
    setDateInput(toInputUtc(displayDate))
    setOpen((v) => !v)
  }

  const applyYearsFromNow = (years: number) => {
    const d = new Date()
    d.setFullYear(d.getFullYear() + years)
    setDate(d)
    setDateInput(toInputUtc(d))
  }

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
      {open && (
        <div className="mb-3 w-80 rounded-xl bg-black/90 backdrop-blur-md border border-white/10 p-4 text-white shadow-2xl">
          <div className="text-xs uppercase tracking-wider text-white/50 mb-2">
            Дата и время (UTC)
          </div>
          <input
            type="datetime-local"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-sm text-white focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5 mt-3">
            <button
              onClick={() => {
                setToNow()
                setDateInput(toInputUtc(new Date()))
              }}
              className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-xs"
            >
              Сейчас
            </button>
            {QUICK_YEAR_OFFSETS.map((years) => (
              <button
                key={years}
                onClick={() => applyYearsFromNow(years)}
                className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-xs"
              >
                Через {yearsLabel(years)}
              </button>
            ))}
          </div>
          <div className="flex justify-end gap-2 mt-3">
            <button
              onClick={() => setOpen(false)}
              className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs"
            >
              Отмена
            </button>
            <button
              onClick={applyInput}
              className="px-3 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-xs font-medium"
            >
              Применить
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-black/80 backdrop-blur-md border border-white/10 text-white shadow-2xl">
        <button
          onClick={togglePaused}
          title="Пауза / продолжить (Space)"
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-sky-500 hover:bg-sky-400 transition-colors shrink-0"
        >
          {paused ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
            </svg>
          )}
        </button>

        <button
          onClick={() => setDaysPerSecond(isReverse ? absRate : -absRate)}
          title="Реверс времени"
          className={`px-2.5 py-2 rounded-lg text-xs transition-colors shrink-0 ${
            isReverse
              ? "bg-amber-500/30 text-amber-300 border border-amber-400/40"
              : "bg-white/10 hover:bg-white/20 text-white/80"
          }`}
        >
          {isReverse ? "◀" : "▶"}
        </button>

        <button
          onClick={openPicker}
          title="Выбрать дату"
          className="flex flex-col items-start px-3 py-1 rounded-lg hover:bg-white/10 transition-colors min-w-[190px]"
        >
          <span className="text-sm font-medium tracking-wide">
            {formatDateUtc(displayDate)}
          </span>
          <span className="text-[10px] text-white/45">
            {paused ? "пауза" : formatRate(daysPerSecond)}
          </span>
        </button>

        <div className="flex items-center gap-1 pl-2 border-l border-white/10">
          {SPEED_PRESETS.map((p) => {
            const active = Math.abs(absRate - p.value) < 1e-6
            return (
              <button
                key={p.label}
                onClick={() => setDaysPerSecond(isReverse ? -p.value : p.value)}
                title={
                  Math.abs(p.value - REAL_TIME_DAYS_PER_SECOND) < 1e-9
                    ? "Реальное время: 1 секунда симуляции = 1 реальная секунда"
                    : undefined
                }
                className={`px-2 py-1 rounded text-[11px] transition-colors ${
                  active
                    ? "bg-white/25 text-white"
                    : "bg-white/5 hover:bg-white/15 text-white/70"
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}