import { useEffect, useState } from "react"
import { createNote, deleteNote, fetchNotes, updateNote } from "../api/client"
import type { Note } from "../api/client"
import { useAuth } from "../context/AuthContext"

interface Props {
  planetId: string
}

export function NotesPanel({ planetId }: Props) {
  const { user } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [text, setText] = useState("")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingText, setEditingText] = useState("")
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    if (!user) {
      setNotes([])
      return
    }
    try {
      const list = await fetchNotes(planetId)
      setNotes(list)
    } catch {
      setNotes([])
    }
  }

  useEffect(() => {
    load()
  }, [planetId, user])

  if (!user) {
    return (
      <div className="mt-4 pt-3 border-t border-white/10 text-xs text-white/50">
        Войдите, чтобы добавлять заметки и избранное.
      </div>
    )
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setError(null)
    try {
      await createNote(planetId, text.trim())
      setText("")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка")
    }
  }

  const handleSave = async (id: number) => {
    if (!editingText.trim()) return
    try {
      await updateNote(id, editingText.trim())
      setEditingId(null)
      setEditingText("")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка")
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteNote(id)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка")
    }
  }

  return (
    <div className="mt-4 pt-3 border-t border-white/10">
      <h3 className="text-xs uppercase tracking-wider text-white/50 mb-2">
        Мои заметки
      </h3>

      <form onSubmit={handleAdd} className="flex gap-2 mb-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Новая заметка..."
          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-xs text-white"
        >
          Добавить
        </button>
      </form>

      {error && <div className="text-xs text-red-400 mb-2">{error}</div>}

      {notes.length === 0 ? (
        <div className="text-xs text-white/40">Заметок пока нет.</div>
      ) : (
        <ul className="space-y-2">
          {notes.map((n) => (
            <li key={n.id} className="rounded-lg bg-white/5 p-2.5 text-xs">
              {editingId === n.id ? (
                <div className="flex flex-col gap-2">
                  <textarea
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    rows={2}
                    className="w-full px-2 py-1.5 rounded bg-white/10 border border-white/10 text-white"
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => { setEditingId(null); setEditingText("") }}
                      className="px-2 py-1 rounded bg-white/10 hover:bg-white/20"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={() => handleSave(n.id)}
                      className="px-2 py-1 rounded bg-sky-500 hover:bg-sky-400"
                    >
                      Сохранить
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-white/85 whitespace-pre-wrap">{n.text}</div>
                  <div className="flex gap-2 justify-end mt-1.5">
                    <button
                      onClick={() => { setEditingId(n.id); setEditingText(n.text) }}
                      className="text-white/50 hover:text-white"
                    >
                      Изменить
                    </button>
                    <button
                      onClick={() => handleDelete(n.id)}
                      className="text-red-400/80 hover:text-red-400"
                    >
                      Удалить
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}