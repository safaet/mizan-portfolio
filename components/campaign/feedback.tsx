"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { SiteConfig } from "@/lib/cms"

const banglaDigits = "০১২৩৪৫৬৭৮৯"
const englishDigits = (value: string) => value.replace(/[০-৯]/g, (digit) => String(banglaDigits.indexOf(digit)))
const phoneIsValid = (phone: string) => {
  const digits = englishDigits(phone).replace(/[\s()-]/g, "").replace(/^\+?880/, "0")
  return /^01[3-9]\d{8}$/.test(digits)
}
const oneOf = (values: readonly string[], message: string) => z.string().min(1, message).refine((value) => values.includes(value), message)

type FeedbackValues = {
  name: string
  phone: string
  ward: string
  village?: string
  category: string
  kind: string
  message: string
  consent: boolean
  website: string
}

const inputClass = "min-h-11 rounded-lg border-input bg-background px-3 text-base"
const selectClass = "min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-ring"

export function Feedback({ content, wards }: { content: SiteConfig["feedback"]; wards: string[] }) {
  const renderedAt = useRef(Date.now())
  const [complete, setComplete] = useState(false)
  const [prototypeError, setPrototypeError] = useState("")
  const feedbackSchema = z.object({
    name: z.string().trim().min(1, "আপনার নাম লিখুন।").max(120, "নাম ১২০ অক্ষরের মধ্যে লিখুন।"),
    phone: z.string().trim().refine(phoneIsValid, "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর লিখুন।"),
    ward: oneOf(wards, "ওয়ার্ড নম্বর নির্বাচন করুন।"),
    village: z.string().trim().max(120, "গ্রাম বা এলাকার নাম ১২০ অক্ষরের মধ্যে লিখুন।").optional(),
    category: oneOf(content.categories, "বিষয় নির্বাচন করুন।"),
    kind: oneOf(content.kinds, "বার্তার ধরন নির্বাচন করুন।"),
    message: z.string().trim().min(1, "বিস্তারিত লিখুন।").max(2000, "বার্তা ২০০০ অক্ষরের মধ্যে লিখুন।"),
    consent: z.boolean().refine(Boolean, "সম্মতি দিতে হবে।"),
    website: z.string(),
  })
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { name: "", phone: "", ward: "", village: "", category: "", kind: content.kinds[0] ?? "", message: "", consent: false, website: "" },
  })
  const message = watch("message") ?? ""

  const onSubmit = (values: FeedbackValues) => {
    setPrototypeError("")
    if (values.website) {
      setPrototypeError("ফর্মটি জমা দেওয়া যায়নি। আবার চেষ্টা করুন।")
      return
    }
    if (Date.now() - renderedAt.current < 3000) {
      setPrototypeError("ফর্মটি পূরণ করে কয়েক মুহূর্ত পরে আবার পাঠান।")
      return
    }
    setComplete(true)
  }

  const startAgain = () => {
    reset()
    renderedAt.current = Date.now()
    setComplete(false)
    setPrototypeError("")
  }

  return (
    <section id="feedback" className="scroll-mt-16 border-y border-border bg-background">
      <div className="site-container grid gap-8 py-14 md:grid-cols-[280px_1fr] md:gap-12 md:py-20">
        <div>
          <p className="mb-3 inline-flex rounded-full bg-primary-tint px-3 py-1 text-sm font-semibold text-primary">জনগণের মতামত</p>
          <h2 className="section-title mb-3">{content.title}</h2>
          <p className="text-base leading-relaxed text-muted-foreground">{content.intro}</p>
          <p className="mt-4 rounded-2xl border border-highlight/50 bg-surface p-4 text-sm leading-relaxed text-foreground">
            প্রোটোটাইপ নোট: এই নমুনা ফর্মে কোনো তথ্য সার্ভারে পাঠানো বা সংরক্ষণ করা হয় না।
          </p>
        </div>

        {complete ? (
          <div className="flex min-h-64 flex-col items-start justify-center gap-4 rounded-2xl border border-border bg-surface p-6 md:p-8" role="status" aria-live="polite">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary-tint text-2xl font-bold text-primary" aria-hidden="true">✓</span>
            <h3 className="font-serif text-2xl font-bold text-foreground">ধন্যবাদ! আপনার বার্তা পৌঁছেছে। প্রয়োজনে আমরা আপনার সঙ্গে যোগাযোগ করব।</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">এটি শুধু প্রোটোটাইপের নমুনা নিশ্চিতকরণ। আপনার তথ্য কোথাও পাঠানো বা সংরক্ষণ করা হয়নি।</p>
            <Button type="button" onClick={startAgain} className="min-h-11 rounded-lg px-5">আরেকটি পাঠান</Button>
            <p className="text-sm leading-relaxed text-muted-foreground">গোপনীয়তা সম্পর্কে জানতে <Link href="/privacy" className="font-semibold text-primary underline underline-offset-4">গোপনীয়তা নীতি</Link> পড়ুন।</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 md:p-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="feedback-name">নাম</Label>
                <Input id="feedback-name" autoComplete="name" aria-invalid={!!errors.name} className={inputClass} {...register("name")} />
                {errors.name && <p className="text-sm text-destructive" role="alert">{errors.name.message}</p>}
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="feedback-phone">মোবাইল নম্বর</Label>
                <Input id="feedback-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="০১XXXXXXXXX" aria-invalid={!!errors.phone} className={inputClass} {...register("phone")} />
                {errors.phone && <p className="text-sm text-destructive" role="alert">{errors.phone.message}</p>}
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="feedback-ward">ওয়ার্ড নং</Label>
                <select id="feedback-ward" aria-invalid={!!errors.ward} className={selectClass} {...register("ward")}>
                  <option value="">ওয়ার্ড নির্বাচন করুন</option>
                  {wards.map((ward) => <option key={ward} value={ward}>{ward}</option>)}
                </select>
                {errors.ward && <p className="text-sm text-destructive" role="alert">{errors.ward.message}</p>}
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="feedback-village">গ্রাম/এলাকা <span className="font-normal text-muted-foreground">(ঐচ্ছিক)</span></Label>
                <Input id="feedback-village" autoComplete="address-level3" aria-invalid={!!errors.village} className={inputClass} {...register("village")} />
                {errors.village && <p className="text-sm text-destructive" role="alert">{errors.village.message}</p>}
              </div>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="feedback-category">বিষয়</Label>
                <select id="feedback-category" aria-invalid={!!errors.category} className={selectClass} {...register("category")}>
                  <option value="">বিষয় নির্বাচন করুন</option>
                  {content.categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
                {errors.category && <p className="text-sm text-destructive" role="alert">{errors.category.message}</p>}
              </div>
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium text-foreground">ধরন</legend>
              <div className="flex flex-wrap gap-2">
                {content.kinds.map((kind) => (
                  <label key={kind} className="cursor-pointer">
                    <input type="radio" value={kind} className="peer sr-only" {...register("kind")} />
                    <span className="flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-medium text-foreground transition peer-checked:border-primary peer-checked:bg-primary-tint peer-checked:text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-ring">{kind}</span>
                  </label>
                ))}
              </div>
              {errors.kind && <p className="text-sm text-destructive" role="alert">{errors.kind.message}</p>}
            </fieldset>

            <div className="flex flex-col gap-2">
              <div className="flex items-end justify-between gap-3">
                <Label htmlFor="feedback-message">বিস্তারিত</Label>
                <span className="text-sm text-muted-foreground" aria-live="polite">{String(message.length).replace(/[0-9]/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)])}/২০০০</span>
              </div>
              <Textarea id="feedback-message" rows={5} maxLength={2000} aria-invalid={!!errors.message} className="min-h-32 rounded-lg border-input bg-background px-3 py-2 text-base" {...register("message")} />
              {errors.message && <p className="text-sm text-destructive" role="alert">{errors.message.message}</p>}
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-background p-4">
              <input id="feedback-consent" type="checkbox" className="mt-1 size-5 shrink-0 accent-primary" aria-invalid={!!errors.consent} {...register("consent")} />
              <Label htmlFor="feedback-consent" className="cursor-pointer text-sm leading-relaxed">{content.consentText}</Label>
            </div>
            {errors.consent && <p className="-mt-3 text-sm text-destructive" role="alert">{errors.consent.message}</p>}

            <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <Label htmlFor="feedback-website">ওয়েবসাইট</Label>
              <Input id="feedback-website" tabIndex={-1} autoComplete="off" {...register("website")} />
            </div>
            {prototypeError && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive" role="alert">{prototypeError}</p>}
            <div className="flex flex-col items-start gap-3">
              <Button type="submit" className="min-h-11 w-full rounded-lg px-6 sm:w-auto">পাঠান</Button>
              <p className="text-sm leading-relaxed text-muted-foreground">গোপনীয়তা সম্পর্কে জানতে <Link href="/privacy" className="font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary">গোপনীয়তা নীতি</Link> পড়ুন।</p>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
