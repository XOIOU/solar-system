import { createContext, useContext, useEffect, useState } from "react"
import type { ReactNode } from "react"
import {
  fetchFavorites,
  fetchMe,
  getToken,
  loginUser,
  registerUser,
  setToken,
} from "../api/client"
import type { User } from "../api/client"
import type { PlanetData } from "../data/planets"

interface AuthContextValue {
  user: User | null
  loading: boolean
  favorites: PlanetData[]
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  logout: () => void
  refreshFavorites: () => Promise<void>
  setFavorites: (items: PlanetData[]) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState<PlanetData[]>([])

  const refreshFavorites = async () => {
    if (!getToken()) {
      setFavorites([])
      return
    }
    try {
      const items = await fetchFavorites()
      setFavorites(items)
    } catch {
      setFavorites([])
    }
  }

  useEffect(() => {
    const init = async () => {
      if (!getToken()) {
        setLoading(false)
        return
      }
      try {
        const me = await fetchMe()
        setUser(me)
        await refreshFavorites()
      } catch {
        setToken(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  const login = async (email: string, password: string) => {
    const res = await loginUser(email, password)
    setToken(res.accessToken)
    setUser(res.user)
    await refreshFavorites()
  }

  const register = async (email: string, username: string, password: string) => {
    await registerUser(email, username, password)
    await login(email, password)
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    setFavorites([])
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        favorites,
        login,
        register,
        logout,
        refreshFavorites,
        setFavorites,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}