import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getLeashUser } from '@leash/sdk/server'

/**
 * Supabase read + write example.
 *
 * Leash injects SUPABASE_URL and SUPABASE_KEY into the runtime env when this
 * app is deployed (or under `leash dev`). The schema for the `notes` table
 * lives in `supabase/schema.sql`.
 */
function client() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_KEY
  if (!url || !key) {
    throw new Error('SUPABASE_URL / SUPABASE_KEY not set — run under `leash dev` or set them in your Leash dashboard.')
  }
  return createClient(url, key)
}

export async function GET() {
  let supabase
  try {
    supabase = client()
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }

  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ notes: data })
}

export async function POST(req: NextRequest) {
  let user
  try {
    user = getLeashUser(req)
  } catch {
    return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  }

  let supabase
  try {
    supabase = client()
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }

  const body = await req.json().catch(() => ({}))
  if (!body || typeof body.body !== 'string' || !body.body.trim()) {
    return NextResponse.json({ error: 'body is required' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('notes')
    .insert({ body: body.body, author_user_id: user.id })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ note: data }, { status: 201 })
}
