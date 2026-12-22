import type { PlanetData } from "../data/planets"

const API_BASE = "http://localhost:8000"
const TOKEN_KEY = "solar_system_token"

export interface User {
  id: number
  email: string
  username: string
  createdAt: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  user: User
}

export interface Note {
  id: number
  userId: number
  planetId: string
  text: string
  createdAt: string
  updatedAt: string
}

export interface FavoriteRecord {
  id: number
  planetId: string
  createdAt: string
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {})
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json")
  }
  const token = getToken()
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    let detail = `HTTP ${res.status}`
    try {
      const data = await res.json()
      if (typeof data?.detail === "string") detail = data.detail
    } catch {
      // ignore
    }
    throw new Error(detail)
  }
  if (res.status === 204) {
    return undefined as T
  }
  return res.json() as Promise<T>
}

export function fetchPlanets(): Promise<PlanetData[]> {
  return request<PlanetData[]>("/api/planets")
}

export function registerUser(email: string, username: string, password: string): Promise<User> {
  return request<User>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, username, password }),
  })
}

export function loginUser(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

export function fetchMe(): Promise<User> {
  return request<User>("/api/auth/me")
}

export function fetchNotes(planetId?: string): Promise<Note[]> {
  const query = planetId ? `?planet_id=${encodeURIComponent(planetId)}` : ""
  return request<Note[]>(`/api/notes${query}`)
}

export function createNote(planetId: string, text: string): Promise<Note> {
  return request<Note>("/api/notes", {
    method: "POST",
    body: JSON.stringify({ planetId, text }),
  })
}

export function updateNote(noteId: number, text: string): Promise<Note> {
  return request<Note>(`/api/notes/${noteId}`, {
    method: "PUT",
    body: JSON.stringify({ text }),
  })
}

export function deleteNote(noteId: number): Promise<void> {
  return request<void>(`/api/notes/${noteId}`, { method: "DELETE" })
}

export function fetchFavorites(): Promise<PlanetData[]> {
  return request<PlanetData[]>("/api/favorites")
}

export function addFavorite(planetId: string): Promise<FavoriteRecord> {
  return request<FavoriteRecord>("/api/favorites", {
    method: "POST",
    body: JSON.stringify({ planetId }),
  })
}

export function removeFavorite(planetId: string): Promise<void> {
  return request<void>(`/api/favorites/${encodeURIComponent(planetId)}`, {
    method: "DELETE",
  })
}