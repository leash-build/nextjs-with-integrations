'use client'

import { useEffect, useState } from 'react'
import { useLeashAuth } from '@leash/sdk'

type GmailMessage = { id: string; threadId: string }
type IssuesResponse = { messages?: GmailMessage[]; resultSizeEstimate?: number; error?: string }
type Note = { id: string; body: string; author_user_id: string; created_at: string }

export default function Home() {
  const { user, isLoading, error } = useLeashAuth()
  const [messages, setMessages] = useState<GmailMessage[] | null>(null)
  const [messagesError, setMessagesError] = useState<string | null>(null)
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [notesError, setNotesError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    if (!user) return
    fetch('/api/issues')
      .then((r) => r.json())
      .then((data: IssuesResponse) => {
        if (data.error) setMessagesError(data.error)
        else setMessages(data.messages ?? [])
      })
      .catch((e) => setMessagesError(String(e)))

    fetch('/api/notes')
      .then((r) => r.json())
      .then((data: { notes?: Note[]; error?: string }) => {
        if (data.error) setNotesError(data.error)
        else setNotes(data.notes ?? [])
      })
      .catch((e) => setNotesError(String(e)))
  }, [user])

  async function postNote(e: React.FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    setPosting(true)
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ body: draft }),
      })
      const data: { note?: Note; error?: string } = await res.json()
      if (data.error) setNotesError(data.error)
      else if (data.note) {
        setNotes((prev) => (prev ? [data.note as Note, ...prev] : [data.note as Note]))
        setDraft('')
      }
    } catch (e) {
      setNotesError(String(e))
    } finally {
      setPosting(false)
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: 720, margin: '60px auto', padding: '0 20px' }}>
      <h1>nextjs-with-integrations</h1>
      <p style={{ color: '#555' }}>
        A Leash starter that wires up an integration call, a Supabase read/write, and an
        auth-gated client view. Read the source under <code>src/app/</code>.
      </p>

      <section style={{ marginTop: 32, padding: 20, background: '#f5f5f5', borderRadius: 8 }}>
        <h2 style={{ marginTop: 0 }}>Auth</h2>
        {isLoading ? (
          <p>Loading...</p>
        ) : error ? (
          <p style={{ color: 'red' }}>Error: {error.message}</p>
        ) : user ? (
          <div>
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>User ID:</strong> {user.id}</p>
          </div>
        ) : (
          <p style={{ color: '#999' }}>Not authenticated — deploy on Leash or run `leash dev` to see your user.</p>
        )}
      </section>

      {user && (
        <>
          <section style={{ marginTop: 24, padding: 20, background: '#f0f0ff', borderRadius: 8 }}>
            <h2 style={{ marginTop: 0 }}>Recent Gmail messages</h2>
            <p style={{ color: '#555', fontSize: 14 }}>
              Fetched server-side via the Leash SDK at <code>/api/issues</code>. Connect Gmail in
              your Leash dashboard to populate this list.
            </p>
            {messagesError ? (
              <p style={{ color: 'red' }}>Error: {messagesError}</p>
            ) : messages == null ? (
              <p style={{ color: '#999' }}>Loading messages...</p>
            ) : messages.length === 0 ? (
              <p style={{ color: '#999' }}>No messages.</p>
            ) : (
              <ul>
                {messages.map((m) => (
                  <li key={m.id}>
                    <code>{m.id}</code> <span style={{ color: '#888' }}>(thread {m.threadId})</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section style={{ marginTop: 24, padding: 20, background: '#fff7e8', borderRadius: 8 }}>
            <h2 style={{ marginTop: 0 }}>Notes (Supabase)</h2>
            <p style={{ color: '#555', fontSize: 14 }}>
              Reads/writes the <code>notes</code> table via <code>/api/notes</code>. Apply
              <code> supabase/schema.sql</code> against your Leash-provisioned database first.
            </p>
            <form onSubmit={postNote} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a note..."
                style={{ flex: 1, padding: '8px 10px', border: '1px solid #ccc', borderRadius: 6 }}
              />
              <button type="submit" disabled={posting || !draft.trim()} style={{ padding: '8px 14px' }}>
                {posting ? 'Saving...' : 'Add note'}
              </button>
            </form>
            {notesError ? (
              <p style={{ color: 'red' }}>Error: {notesError}</p>
            ) : notes == null ? (
              <p style={{ color: '#999' }}>Loading notes...</p>
            ) : notes.length === 0 ? (
              <p style={{ color: '#999' }}>No notes yet.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {notes.map((n) => (
                  <li key={n.id} style={{ borderBottom: '1px solid #eee', padding: '8px 0' }}>
                    <div>{n.body}</div>
                    <div style={{ color: '#888', fontSize: 12 }}>
                      {new Date(n.created_at).toLocaleString()} · {n.author_user_id}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  )
}
