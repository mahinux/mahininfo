import { createClient } from "@/lib/supabase/server"
import { SITE_CONFIG_ID } from "@/lib/portfolio/constants"
import { parseHomePageJson } from "@/lib/portfolio/home-page"
import type { HomePageCopy } from "@/lib/portfolio/types"

/** Compare-and-set prevents simultaneous SEO/alt edits from silently overwriting each other. */
export async function updateSeoStore(change: (home: HomePageCopy) => void): Promise<void> {
  const supabase = await createClient()
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await supabase.from("site_config").select("home_page").eq("id", SITE_CONFIG_ID).maybeSingle()
    if (error) throw new Error(error.message)
    if (!data) throw new Error("Save Site settings first to create the site configuration.")
    const home = parseHomePageJson(data.home_page)
    change(home)
    let query = supabase.from("site_config").update({ home_page: home }).eq("id", SITE_CONFIG_ID)
    query = data.home_page == null ? query.is("home_page", null) : query.eq("home_page", JSON.stringify(data.home_page))
    const result = await query.select("id")
    if (result.error) throw new Error(result.error.message)
    if (result.data?.length) return
  }
  throw new Error("Settings changed in another session. Please try saving again.")
}
