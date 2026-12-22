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

type TzMode = "utc" | "local"

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

function formatOffset(d: Date): string {
  const offsetMin = -d.getTimezoneOffset()
  const sign = offsetMin >= 0 ? "+" : "-"
  const abs = Math.abs(offsetMin)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return `UTC${sign}${pad2(h)}:${pad2(m)}`
}

function getLocalCity(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""
    const city = tz.split("/").pop()
    return city ? city.replace(/_/g, " ") : "Локальное"
  } catch {
    return "Локальное"
  }
}

function formatDate(date: Date, mode: TzMode): string {
  if (mode === "utc") {
    return date.toISOString().slice(0, 16).replace("T", " ") + " UTC"
  }
  const y = date.getFullYear()
  const mo = pad2(date.getMonth() + 1)
  const d = pad2(date.getDate())
  const h = pad2(date.getHours())
  const mi = pad2(date.getMinutes())
  return `${y}-${mo}-${d} ${h}:${mi} ${formatOffset(date)}`
}

function toInputValue(date: Date, mode: TzMode): string {
  if (mode === "utc") {
    return date.toISOString().slice(0, 16)
  }
  const y = date.getFullYear()
  const mo = pad2(date.getMonth() + 1)
  const d = pad2(date.getDate())
  const h = pad2(date.getHours())
  const mi = pad2(date.getMinutes())
  return `${y}-${mo}-${d}T${h}:${mi}`
}

function parseInputValue(value: string, mode: TzMode): Date | null {
  if (!value) return null
  const d = mode === "utc" ? new Date(value + ":00Z") : new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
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
    desiredDaysPerSecond,
    setDaysPerSecond,
    isAutoSlowed,
    displayDate,
    setDate,
    setToNow,
  } = useTime()

  const [open, setOpen] = useState(false)
  const [tzMode, setTzMode] = useState<TzMode>("local")
  const [dateInput, setDateInput] = useState(toInputValue(displayDate, "local"))

  const localCity = getLocalCity()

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

  const absDesired = Math.abs(desiredDaysPerSecond)
  const isReverse = desiredDaysPerSecond < 0

  const changeTzMode = (mode: TzMode) => {
    setTzMode(mode)
    setDateInput(toInputValue(displayDate, mode))
  }

  const openPicker = () => {
    setDateInput(toInputValue(displayDate, tzMode))
    setOpen((v) => !v)
  }

  const applyInput = () => {
    const d = parseInputValue(dateInput, tzMode)
    if (d) {
      setDate(d)
      setOpen(false)
    }
  }

  const applyYearsFromNow = (years: number) => {
    const d = new Date()
    d.setFullYear(d.getFullYear() + years)
    setDate(d)
    setDateInput(toInputValue(d, tzMode))
  }

  return (
    <div className="absolute bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[calc(100vw-0.75rem)]">
      {open && (
        <div className="mb-2 sm:mb-3 w-[calc(100vw-1.5rem)] sm:w-[22rem] rounded-xl bg-black/90 backdrop-blur-md border border-white/10 p-4 text-white shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="text-xs uppercase tracking-wider text-white/50">
              Дата и время
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => changeTzMode("local")}
                className={`px-2 py-0.5 rounded text-[11px] ${
                  tzMode === "local"
                    ? "bg-white/25 text-white"
                    : "bg-white/5 text-white/60 hover:bg-white/15"
                }`}
              >
                {localCity} ({formatOffset(displayDate)})
              </button>
              <button
                onClick={() => changeTzMode("utc")}
                className={`px-2 py-0.5 rounded text-[11px] ${
                  tzMode === "utc"
                    ? "bg-white/25 text-white"
                    : "bg-white/5 text-white/60 hover:bg-white/15"
                }`}
              >
                UTC
              </button>
            </div>
          </div>

          <input
            type="datetime-local"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-sm text-white focus:outline-none"
          />

          <div className="text-[11px] text-white/40 mt-1.5">
            {tzMode === "utc"
              ? "Ввод и отображение в UTC. Расчёты орбит всегда по абсолютному времени."
              : `Ввод и отображение в локальном поясе (${formatOffset(displayDate)}). Расчёты орбит — по UTC.`}
          </div>

          <div className="flex flex-wrap gap-1.5 mt-3">
            <button
              onClick={() => {
                const now = new Date()
                setToNow()
                setDateInput(toInputValue(now, tzMode))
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

      <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-black/80 backdrop-blur-md border border-white/10 text-white shadow-2xl max-w-full">
        <button
          onClick={togglePaused}
          title="Пауза / продолжить (Space)"
          className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-sky-500 hover:bg-sky-400 transition-colors shrink-0"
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
          onClick={() => setDaysPerSecond(isReverse ? absDesired : -absDesired)}
          title="Реверс времени"
          className={`px-2 sm:px-2.5 py-2 rounded-lg text-xs transition-colors shrink-0 ${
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
          className="flex flex-col items-start px-2 sm:px-3 py-1 rounded-lg hover:bg-white/10 transition-colors min-w-0 sm:min-w-[220px]"
        >
          <span className="text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap">
            {formatDate(displayDate, tzMode)}
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-white/45">
            <span>{paused ? "пауза" : formatRate(daysPerSecond)}</span>
            {!paused && isAutoSlowed && (
              <span
                title="Скорость временно ограничена при фокусе на планете, чтобы фон не мельтешил. После выхода в обзор вернётся выбранная скорость."
                className="inline-block px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[9px] uppercase tracking-wider"
              >
                авто
              </span>
            )}
          </span>
        </button>

        <div className="flex items-center gap-1 sm:pl-2 sm:border-l border-white/10 max-w-full overflow-x-auto">
          {SPEED_PRESETS.map((p) => {
            const active = Math.abs(absDesired - p.value) < 1e-6
            return (
              <button
                key={p.label}
                onClick={() => setDaysPerSecond(isReverse ? -p.value : p.value)}
                title={
                  Math.abs(p.value - REAL_TIME_DAYS_PER_SECOND) < 1e-9
                    ? "Реальное время: 1 секунда симуляции = 1 реальная секунда"
                    : undefined
                }
                className={`px-1.5 sm:px-2 py-1 rounded text-[10px] sm:text-[11px] whitespace-nowrap transition-colors ${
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