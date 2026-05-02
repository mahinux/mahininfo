import { createClient } from "@/lib/supabase/server"

export async function getDashboardUser() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    return user
  } catch {
    return null
  }
}

export async function isDashboardAdmin(): Promise<boolean> {
  const user = await getDashboardUser()
  if (!user) return false

  try {
    const supabase = await createClient()

    const { data: rpcData, error: rpcError } = await supabase.rpc("is_dashboard_editor")
    if (!rpcError && rpcData === true) {
      return true
    }

    const { data, error } = await supabase
      .from("site_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle()

    return !error && Boolean(data)
  } catch {
    return false
  }
}
