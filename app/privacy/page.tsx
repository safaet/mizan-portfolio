import type { Metadata } from "next"
import Link from "next/link"
import { getSiteConfig } from "@/lib/cms"

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি | ঘোপাল ইউনিয়ন",
  description: "মতামত ও কর্মী রিপোর্টে দেওয়া তথ্য কীভাবে ব্যবহৃত হবে তার বিবরণ।",
}

export default async function PrivacyPage() {
  const siteConfig = await getSiteConfig()
  const policy = siteConfig.privacyPolicy
  return (
    <main className="min-h-screen bg-background px-4 py-8 md:py-14">
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-6 rounded-2xl border border-border bg-surface p-5 md:p-9">
        <Link href="/" className="w-fit text-sm font-semibold text-primary underline underline-offset-4">মূল ওয়েবসাইটে ফিরুন</Link>
        <header><p className="mb-2 text-sm font-semibold text-primary">আপনার তথ্যের গোপনীয়তা</p><h1 className="font-serif text-3xl font-bold text-foreground">{policy.title}</h1></header>
        <p className="rounded-xl border border-highlight/60 bg-background p-4 text-sm leading-relaxed text-foreground">{policy.prototypeNote}</p>
        <section className="flex flex-col gap-2"><h2 className="font-serif text-xl font-bold">{policy.collectedTitle}</h2><p className="leading-relaxed text-muted-foreground">{policy.collectedBody}</p></section>
        <section className="flex flex-col gap-2"><h2 className="font-serif text-xl font-bold">{policy.accessTitle}</h2><p className="leading-relaxed text-muted-foreground">{policy.accessBody}</p></section>
        <section className="flex flex-col gap-2"><h2 className="font-serif text-xl font-bold">{policy.purposeTitle}</h2><p className="leading-relaxed text-muted-foreground">{policy.purposeBody}</p></section>
        <section className="flex flex-col gap-2"><h2 className="font-serif text-xl font-bold">{policy.deletionTitle}</h2><p className="leading-relaxed text-muted-foreground">{policy.deletionBody} <a href={siteConfig.contact.facebookPage} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">ফেসবুক পেজে বার্তা পাঠান</a>।</p></section>
      </article>
    </main>
  )
}
