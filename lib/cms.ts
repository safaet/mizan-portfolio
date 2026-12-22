import { createCms } from "v0-cms"
import config from "@/v0-cms.config"
import { getCampaignMedia } from "@/lib/media"

const cms = createCms({ config })

export async function getSiteConfig() {
  const candidate = await cms.getEntry("campaign", "candidate")
  if (!candidate) {
    throw new Error("Campaign content is missing from .v0-cms/campaign/candidate.md")
  }

  const media = await getCampaignMedia()
  return {
    ...candidate.data,
    photo: media.candidate_photo ?? candidate.data.photo,
    symbolImage: media.symbol_image ?? candidate.data.symbolImage,
  }
}

export type SiteConfig = Awaited<ReturnType<typeof getSiteConfig>>
