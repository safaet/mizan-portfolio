import { About } from "@/components/campaign/about"
import { Contact } from "@/components/campaign/contact"
import { Feedback } from "@/components/campaign/feedback"
import { Header } from "@/components/campaign/header"
import { Hero } from "@/components/campaign/hero"
import { MobileActionBar } from "@/components/campaign/mobile-action-bar"
import { PastWork } from "@/components/campaign/past-work"
import { Promises } from "@/components/campaign/promises"
import { TrustStrip } from "@/components/campaign/trust-strip"
import { Volunteer } from "@/components/campaign/volunteer"
import { VoteInfo } from "@/components/campaign/vote-info"

import { getSiteConfig } from "@/lib/cms"

export default async function Home() {
  const siteConfig = await getSiteConfig()
  return (
    <>
      <a
        href="#promises"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-60 focus:rounded-lg focus:bg-highlight focus:px-5 focus:py-3 focus:font-bold focus:text-ink"
      >
        মূল অংশে যান
      </a>
      <Header siteConfig={siteConfig} />
      {/* Bottom clearance for the fixed mobile action bar. */}
      <div className="pb-[5.5rem] lg:pb-0">
      <main>
        <Hero siteConfig={siteConfig} />
        <TrustStrip siteConfig={siteConfig} />
        <About siteConfig={siteConfig} />
        <Promises siteConfig={siteConfig} />
        <PastWork siteConfig={siteConfig} />
        <VoteInfo siteConfig={siteConfig} />
        <Feedback content={siteConfig.feedback} wards={siteConfig.wards} />
        <Volunteer siteConfig={siteConfig} />
      </main>
      <Contact siteConfig={siteConfig} />
      </div>
      <MobileActionBar siteConfig={siteConfig} />
    </>
  )
}
