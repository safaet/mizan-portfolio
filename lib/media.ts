import { createClient } from "@supabase/supabase-js"
import { cache } from "react"

/**
 * Campaign photos live in Supabase Storage and are indexed by public.campaign_media.
 * Nothing is read from public/ anymore — that folder is served openly and is not
 * guaranteed to exist at runtime.
 */

export type CampaignMediaSlot = "candidate_photo" | "symbol_image"

const MEDIA_BUCKET = "campaign-media"

export const getCampaignMedia = cache(async (): Promise<Partial<Record<CampaignMediaSlot, string>>> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return {}

  const supabase = createClient(url, key, { auth: { persistSession: false } })
  const { data, error } = await supabase.from("campaign_media").select("slot, storage_path")

  if (error || !data) return {}

  const media: Partial<Record<CampaignMediaSlot, string>> = {}
  for (const row of data) {
    const { data: publicUrl } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(row.storage_path)
    media[row.slot as CampaignMediaSlot] = publicUrl.publicUrl
  }
  return media
})
