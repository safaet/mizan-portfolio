import { About } from "@/components/campaign/about"
import { Contact } from "@/components/campaign/contact"
import { Feedback } from "@/components/campaign/feedback"
import { Header } from "@/components/campaign/header"
import { Hero } from "@/components/campaign/hero"
import { PastWork } from "@/components/campaign/past-work"
import { Promises } from "@/components/campaign/promises"
import { Volunteer } from "@/components/campaign/volunteer"
import { VoteInfo } from "@/components/campaign/vote-info"

import { getSiteConfig } from "@/lib/cms"

export default async function Home() {
  const siteConfig = await getSiteConfig()
  return <><Header siteConfig={siteConfig} /><main><Hero siteConfig={siteConfig} /><About siteConfig={siteConfig} /><Promises siteConfig={siteConfig} /><Feedback content={siteConfig.feedback} wards={siteConfig.wards} /><PastWork siteConfig={siteConfig} /><VoteInfo siteConfig={siteConfig} /><Volunteer siteConfig={siteConfig} /></main><Contact siteConfig={siteConfig} /></>
}
