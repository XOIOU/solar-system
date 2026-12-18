import { createContext, useContext, useState } from "react"
import type { ReactNode } from "react"

interface TimeContextValue {
  timeScale: number
  setTimeScale: (n: number) => void
  paused: boolean
  setPaused: (b: boolean) => void
}

const TimeContext = createContext<TimeContextValue | null>(null)

export function TimeProvider({ children }: { children: ReactNode }) {
  const [timeScale, setTimeScale] = useState(1)
  const [paused, setPaused] = useState(false)
  return (
    <TimeContext.Provider value={{ timeScale, setTimeScale, paused, setPaused }}>
      {children}
    </TimeContext.Provider>
  )
}

export function useTime() {
  const ctx = useContext(TimeContext)
  if (!ctx) throw new Error("useTime must be used within TimeProvider")
  return ctx
}