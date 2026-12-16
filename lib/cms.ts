import { createCms } from "v0-cms"
import config from "@/v0-cms.config"

const cms = createCms({ config })

export async function getSiteConfig() {
  const candidate = await cms.getEntry("campaign", "candidate")
  if (!candidate) {
    throw new Error("Campaign content is missing from .v0-cms/campaign/candidate.md")
  }
  return candidate.data
}

export type SiteConfig = Awaited<ReturnType<typeof getSiteConfig>>
