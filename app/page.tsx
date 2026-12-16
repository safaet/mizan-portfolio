import { About } from '@/components/campaign/about'
import { CampaignFooter } from '@/components/campaign/footer'
import { Header } from '@/components/campaign/header'
import { Hero } from '@/components/campaign/hero'
import { Letter } from '@/components/campaign/letter'
import { MobileActionBar } from '@/components/campaign/mobile-action-bar'
import { Political } from '@/components/campaign/political'
import { Social } from '@/components/campaign/social'
import { Vision } from '@/components/campaign/promises'
import { VolunteerForm } from '@/components/campaign/volunteer-form'
import { VoteInfo } from '@/components/campaign/vote-info'
import { Contact } from '@/components/campaign/contact'
import { siteConfig } from '@/lib/site-config'

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: siteConfig.name,
  jobTitle: siteConfig.position,
  address: {
    '@type': 'PostalAddress',
    addressLocality: siteConfig.upazila,
    addressRegion: siteConfig.district,
    addressCountry: 'BD',
  },
  sameAs: [siteConfig.contact.facebookPage, siteConfig.contact.facebookProfile].filter(Boolean),
}

export default function Home() {
  const safePersonSchema = JSON.stringify(personSchema).replace(/</g, '\\u003c')

  return (
    <div className="pb-20 md:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safePersonSchema }} />
      <a href="#main" className="sr-only rounded-md bg-surface px-4 py-2 text-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:outline-2 focus:outline-offset-2 focus:outline-primary">{siteConfig.ui.skipToContent}</a>
      <Header />
      <main id="main">
        <Hero />
        <Vision />
        <About />
        <Political />
        <Social />
        <Letter />
        <VoteInfo />
        {siteConfig.contact.whatsapp && (
          <section id="volunteer" aria-labelledby="volunteer-title" className="bg-soft-surface">
            <div className="site-container section-padding">
              <h2 id="volunteer-title" className="section-title">{siteConfig.sections.volunteer}</h2>
              <p className="mb-6 mt-4 max-w-3xl leading-relaxed text-muted-foreground">{siteConfig.ui.volunteerIntro}</p>
              <VolunteerForm />
            </div>
          </section>
        )}
      </main>
      <Contact />
      <CampaignFooter />
      <MobileActionBar />
    </div>
  )
}
