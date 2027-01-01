import { randomUUID } from 'node:crypto'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Database } from '../../src/db/types'

const url = process.env.SUPABASE_DB_TEST_URL
const anonKey = process.env.SUPABASE_DB_TEST_ANON_KEY
const serviceKey = process.env.SUPABASE_DB_TEST_SERVICE_ROLE_KEY

if (!url || !anonKey || !serviceKey) {
  throw new Error('Database test environment missing — global-setup must run with local Supabase running.')
}

const clientOptions = {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
}

describe('profiles RLS against local Supabase', () => {
  const suffix = randomUUID().slice(0, 8)
  const password = `DbTest!${suffix}`
  const emailA = `profile-a-${suffix}@recipio.test`
  const emailB = `profile-b-${suffix}@recipio.test`

  let admin: SupabaseClient<Database>
  let clientA: SupabaseClient<Database>
  let clientB: SupabaseClient<Database>
  let anonClient: SupabaseClient<Database>
  let userAId = ''
  let userBId = ''

  beforeAll(async () => {
    admin = createClient<Database>(url!, serviceKey!, clientOptions)
    clientA = createClient<Database>(url!, anonKey!, clientOptions)
    clientB = createClient<Database>(url!, anonKey!, clientOptions)
    anonClient = createClient<Database>(url!, anonKey!, clientOptions)

    const createdA = await admin.auth.admin.createUser({ email: emailA, password, email_confirm: true })
    if (createdA.error || !createdA.data.user) {
      throw new Error(`Failed to create test user A: ${createdA.error?.message ?? 'no user'}`)
    }
    userAId = createdA.data.user.id

    const createdB = await admin.auth.admin.createUser({ email: emailB, password, email_confirm: true })
    if (createdB.error || !createdB.data.user) {
      throw new Error(`Failed to create test user B: ${createdB.error?.message ?? 'no user'}`)
    }
    userBId = createdB.data.user.id

    const inserted = await admin.from('profiles').insert([{ id: userAId }, { id: userBId }])
    expect(inserted.error).toBeNull()

    const signInA = await clientA.auth.signInWithPassword({ email: emailA, password })
    expect(signInA.error).toBeNull()
    expect(signInA.data.session?.access_token).toBeTruthy()

    const signInB = await clientB.auth.signInWithPassword({ email: emailB, password })
    expect(signInB.error).toBeNull()
    expect(signInB.data.session?.access_token).toBeTruthy()
  })

  afterAll(async () => {
    if (userAId) await admin.auth.admin.deleteUser(userAId)
    if (userBId) await admin.auth.admin.deleteUser(userBId)
  })

  it('lets user A read their own profile', async () => {
    const { data, error } = await clientA.from('profiles').select('id').eq('id', userAId)

    expect(error).toBeNull()
    expect(data?.map((row) => row.id)).toEqual([userAId])
  })

  it('blocks signed-in user B from reading user A’s profile', async () => {
    const { data, error } = await clientB.from('profiles').select('id').eq('id', userAId)

    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('never exposes other users’ profiles in an unfiltered list query', async () => {
    const { data, error } = await clientB.from('profiles').select('id')

    expect(error).toBeNull()
    expect(data?.map((row) => row.id)).toEqual([userBId])
  })

  it('blocks unauthenticated clients from reading profiles', async () => {
    const { data, error } = await anonClient.from('profiles').select('id')

    expect(error).toBeNull()
    expect(data).toEqual([])
  })
})
