import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { getSiteConfig } from "@/lib/cms"

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি | ঘোপাল ইউনিয়ন",
  description: "মতামত ও কর্মী রিপোর্টে দেওয়া তথ্য কীভাবে ব্যবহৃত হবে তার বিবরণ।",
}

export default async function PrivacyPage() {
  const siteConfig = await getSiteConfig()
  const policy = siteConfig.privacyPolicy
  const sections = [
    { title: policy.collectedTitle, body: policy.collectedBody },
    { title: policy.accessTitle, body: policy.accessBody },
    { title: policy.purposeTitle, body: policy.purposeBody },
  ]

  return (
    <main className="min-h-screen bg-background">
      <div className="jaali bg-primary text-white">
        <div className="site-container py-10 md:py-14">
          <Link
            href="/"
            className="flex min-h-11 w-fit items-center gap-2 text-[0.90625rem] font-semibold text-highlight-soft hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            মূল ওয়েবসাইটে ফিরুন
          </Link>
          <p className="mt-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-highlight/55 bg-highlight-soft/15 px-4 py-2 text-[0.78125rem] font-semibold text-highlight-soft">
              <ShieldCheck aria-hidden="true" className="size-4" />
              আপনার তথ্যের গোপনীয়তা
            </span>
          </p>
          <h1 className="mt-4 font-serif text-[1.875rem] font-extrabold leading-tight md:text-[2.75rem]">{policy.title}</h1>
        </div>
      </div>

      <article className="site-container flex max-w-3xl flex-col gap-7 py-10 md:py-14">
        <p className="rounded-[0.875rem] border-s-[3px] border-highlight bg-soft-surface p-4.5 text-[0.90625rem] leading-[1.85] text-foreground md:p-5">
          {policy.prototypeNote}
        </p>

        {sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-2.5">
            <h2 className="font-serif text-xl font-bold text-primary md:text-2xl">{section.title}</h2>
            <p className="text-[0.90625rem] leading-[1.9] text-muted-foreground md:text-[1.0625rem]">{section.body}</p>
          </section>
        ))}

        <section className="flex flex-col gap-2.5 rounded-[1.125rem] border border-border bg-surface p-5 md:p-7">
          <h2 className="font-serif text-xl font-bold text-primary md:text-2xl">{policy.deletionTitle}</h2>
          <p className="text-[0.90625rem] leading-[1.9] text-muted-foreground md:text-[1.0625rem]">
            {policy.deletionBody}{" "}
            <a
              href={siteConfig.contact.facebookPage}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              ফেসবুক পেজে বার্তা পাঠান
            </a>
            ।
          </p>
        </section>
      </article>
    </main>
  )
}
