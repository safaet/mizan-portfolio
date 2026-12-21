import { z } from "zod"
import { defineCollection, defineConfig, fields } from "v0-cms/config"

const promiseIcons = [
  "ShieldCheck", "Route", "ShieldAlert", "Scale", "HandCoins", "BriefcaseBusiness", "HeartPulse",
  "HeartHandshake", "Church", "GraduationCap", "House", "ClipboardCheck", "Tractor",
] as const

export default defineConfig({
  collections: {
    campaign: defineCollection({
      label: "Campaign website",
      titleField: "name",
      body: false,
      schema: z.object({
        name: fields.text(),
        shortName: fields.text(),
        position: fields.text(),
        union: fields.text(),
        upazila: fields.text(),
        district: fields.text(),
        electionLabel: fields.text(),
        slogan: fields.textarea(),
        highlights: z.array(z.object({ value: fields.text(), label: fields.text() })),
        photo: fields.image(),
        symbolName: fields.text(),
        symbolImage: fields.image(),
        bio: z.array(fields.textarea()),
        facts: z.array(z.object({ label: fields.text(), value: fields.textarea() })),
        promises: z.array(z.object({ title: fields.text(), body: fields.textarea(), icon: z.enum(promiseIcons) })),
        pastWork: z.array(z.object({ year: fields.text(), title: fields.text(), body: fields.textarea() })),
        vote: z.object({ date: fields.text(), time: fields.text(), pollingStationUrl: fields.url() }),
        contact: z.object({ phone: fields.text(), facebookPage: fields.url(), facebookProfile: fields.url(), office: fields.textarea() }),
        whatsappNumber: fields.text(),
        wards: z.array(fields.text()),
        navigation: z.array(z.object({ label: fields.text(), href: fields.text() })),
        sectionTitles: z.object({
          about: fields.text(),
          promises: fields.text(),
          promisesSubtitle: fields.textarea(),
          work: fields.text(),
          vote: fields.text(),
          volunteer: fields.text(),
          contact: fields.text(),
        }),
        volunteerIntro: fields.textarea(),
        feedback: z.object({
          title: fields.text(),
          intro: fields.textarea(),
          categories: z.array(fields.text()),
          kinds: z.array(fields.text()),
          workerReportTypes: z.array(fields.text()),
          consentText: fields.textarea(),
        }),
        privacyPolicy: z.object({
          title: fields.text(),
          prototypeNote: fields.textarea(),
          collectedTitle: fields.text(),
          collectedBody: fields.textarea(),
          accessTitle: fields.text(),
          accessBody: fields.textarea(),
          purposeTitle: fields.text(),
          purposeBody: fields.textarea(),
          deletionTitle: fields.text(),
          deletionBody: fields.textarea(),
        }),
        pollingHelp: fields.textarea(),
        pollingLinkText: fields.text(),
      }),
    }),
  },
})
