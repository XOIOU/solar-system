import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"

export const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0)

interface TimeContextValue {
  paused: boolean
  setPaused: (b: boolean) => void
  togglePaused: () => void
  daysPerSecond: number
  desiredDaysPerSecond: number
  setDaysPerSecond: (n: number) => void
  focusLimit: number | null
  setFocusLimit: (limit: number | null) => void
  isAutoSlowed: boolean
  displayDate: Date
  dateRef: { current: number }
  setDate: (d: Date | number) => void
  setToNow: () => void
  jumpByDays: (days: number) => void
}

const TimeContext = createContext<TimeContextValue | null>(null)

export function TimeProvider({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false)
  const [desiredDaysPerSecond, setDesiredDaysPerSecond] = useState(7)
  const [focusLimit, setFocusLimit] = useState<number | null>(null)

  const daysPerSecond = useMemo(() => {
    const abs = Math.abs(desiredDaysPerSecond)
    const capped =
      focusLimit !== null && focusLimit > 0 ? Math.min(abs, focusLimit) : abs
    return desiredDaysPerSecond < 0 ? -capped : capped
  }, [desiredDaysPerSecond, focusLimit])

  const isAutoSlowed =
    focusLimit !== null &&
    focusLimit > 0 &&
    Math.abs(desiredDaysPerSecond) > focusLimit + 1e-9

  const dateRef = useRef<number>(Date.now())
  const [displayDate, setDisplayDate] = useState<Date>(new Date(dateRef.current))

  useEffect(() => {
    let rafId = 0
    let last = performance.now()
    let lastUi = 0

    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now

      if (!paused) {
        dateRef.current += dt * daysPerSecond * 86400000
      }

      if (now - lastUi > 100) {
        setDisplayDate(new Date(dateRef.current))
        lastUi = now
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [paused, daysPerSecond])

  const setDate = (d: Date | number) => {
    dateRef.current = typeof d === "number" ? d : d.getTime()
    setDisplayDate(new Date(dateRef.current))
  }

  const setToNow = () => {
    setDate(new Date())
  }

  const jumpByDays = (days: number) => {
    dateRef.current += days * 86400000
    setDisplayDate(new Date(dateRef.current))
  }

  const togglePaused = () => setPaused((p) => !p)
  const setDaysPerSecond = (n: number) => setDesiredDaysPerSecond(n)

  return (
    <TimeContext.Provider
      value={{
        paused,
        setPaused,
        togglePaused,
        daysPerSecond,
        desiredDaysPerSecond,
        setDaysPerSecond,
        focusLimit,
        setFocusLimit,
        isAutoSlowed,
        displayDate,
        dateRef,
        setDate,
        setToNow,
        jumpByDays,
      }}
    >
      {children}
    </TimeContext.Provider>
  )
}

export function useTime() {
  const ctx = useContext(TimeContext)
  if (!ctx) throw new Error("useTime must be used within TimeProvider")
  return ctx
}