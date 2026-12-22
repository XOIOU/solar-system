import { useState } from "react"
import { useAuth } from "../context/AuthContext"

export function AuthPanel() {
  const { user, login, register, logout, loading } = useAuth()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (loading) return null

  if (user) {
    return (
      <div className="flex items-center gap-2 px-3 h-10 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-white text-sm">
        <span className="text-white/80 max-w-[80px] sm:max-w-none truncate">
          {user.username}
        </span>
        <button
          onClick={logout}
          className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20 shrink-0"
        >
          Выйти
        </button>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (mode === "login") {
        await login(email.trim(), password)
      } else {
        await register(email.trim(), username.trim(), password)
      }
      setOpen(false)
      setPassword("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="h-10 px-3 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-white text-sm hover:bg-white/10"
      >
        Войти
      </button>

      {open && (
        <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-16 sm:top-auto sm:mt-2 sm:w-80 rounded-xl bg-black/90 backdrop-blur-md border border-white/10 p-4 text-white shadow-2xl z-40">
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => { setMode("login"); setError(null) }}
              className={`flex-1 py-1.5 rounded text-sm ${mode === "login" ? "bg-white/20" : "bg-white/5 text-white/60"}`}
            >
              Вход
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setError(null) }}
              className={`flex-1 py-1.5 rounded text-sm ${mode === "register" ? "bg-white/20" : "bg-white/5 text-white/60"}`}
            >
              Регистрация
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/40 focus:outline-none"
            />
            {mode === "register" && (
              <input
                type="text"
                required
                minLength={2}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Имя пользователя"
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/40 focus:outline-none"
              />
            )}
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Пароль (мин. 6 символов)"
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/40 focus:outline-none"
            />

            {error && <div className="text-xs text-red-400">{error}</div>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-sm font-medium text-white disabled:opacity-50"
            >
              {submitting ? "Подождите..." : mode === "login" ? "Войти" : "Зарегистрироваться"}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}