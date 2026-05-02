/**
 * Adds a user to site_admins using the service role key (bypasses RLS).
 *
 * 1. Supabase → Project Settings → API → copy "service_role" secret
 * 2. Add to .env.local: SUPABASE_SERVICE_ROLE_KEY=eyJ...
 * 3. Run:
 *    node --env-file=.env.local scripts/add-site-admin.mjs 9e7a6f0b-626b-4812-b14a-5acd5106f338
 */

import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRole =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY
const userId = process.argv[2]

if (!url || !serviceRole || !userId) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or UUID argument.\n" +
      "Paste supabase/add-site-admin.sql into the Supabase SQL Editor instead."
  )
  process.exit(1)
}

const sb = createClient(url, serviceRole, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const { error } = await sb.from("site_admins").upsert({ user_id: userId }, { onConflict: "user_id" })

if (error) {
  console.error(error.message)
  process.exit(1)
}

console.log("OK — site_admins includes", userId)
