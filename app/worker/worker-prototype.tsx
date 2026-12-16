"use client"

import Link from "next/link"
import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { SiteConfig } from "@/lib/cms"

const digits = "০১২৩৪৫৬৭৮৯"
const englishDigits = (value: string) => value.replace(/[০-৯]/g, (digit) => String(digits.indexOf(digit)))
const validPhone = (value: string) => /^01[3-9]\d{8}$/.test(englishDigits(value).replace(/[\s()-]/g, "").replace(/^\+?880/, "0"))
const oneOf = (values: readonly string[], message: string) => z.string().min(1, message).refine((value) => values.includes(value), message)
type ReportValues = {
  name: string
  phone: string
  ward: string
  village?: string
  reportType: string
  category: string
  urgency: "সাধারণ" | "জরুরি"
  message: string
  consent: boolean
}
const fieldClass = "min-h-11 rounded-lg border-input bg-background px-3 text-base"
const selectClass = "min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-ring"

export function WorkerPrototype({ content, wards }: { content: SiteConfig["feedback"]; wards: string[] }) {
  const [screen, setScreen] = useState<"access" | "report">("access")
  const [accessError, setAccessError] = useState("")
  const [reportResult, setReportResult] = useState("")
  const reportSchema = z.object({
    name: z.string().trim().min(1, "আপনার নাম লিখুন।"),
    phone: z.string().trim().refine(validPhone, "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর লিখুন।"),
    ward: oneOf(wards, "ওয়ার্ড নির্বাচন করুন।"),
    village: z.string().trim().optional(),
    reportType: oneOf(content.workerReportTypes, "রিপোর্টের ধরন নির্বাচন করুন।"),
    category: oneOf(content.categories, "বিষয় নির্বাচন করুন।"),
    urgency: z.enum(["সাধারণ", "জরুরি"]),
    message: z.string().trim().min(1, "বিস্তারিত লিখুন।").max(2000, "বার্তা ২০০০ অক্ষরের মধ্যে লিখুন।"),
    consent: z.boolean().refine(Boolean, "সম্মতি দিতে হবে।"),
  })
  const accessForm = useForm<{ code: string }>({ resolver: zodResolver(z.object({ code: z.string().min(1, "প্রবেশ কোড লিখুন।") })) })
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<ReportValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: { name: "", phone: "", ward: "", village: "", reportType: "", category: "", urgency: "সাধারণ", message: "", consent: false },
  })
  const message = watch("message") ?? ""

  const submitReport = () => setReportResult("ডেমো রিপোর্ট তৈরি হয়েছে, তবে এটি সার্ভারে পাঠানো বা সংরক্ষণ করা হয়নি।")
  const openReportPreview = () => {
    setScreen("report")
    setAccessError("")
    setReportResult("")
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 md:py-12">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <Link href="/" className="w-fit text-sm font-semibold text-primary underline underline-offset-4">মূল ওয়েবসাইটে ফিরুন</Link>
        <div className="rounded-2xl border border-highlight/60 bg-surface p-4 md:p-5" role="note">
          <p className="font-semibold text-foreground">প্রোটোটাইপ — কর্মী যাচাই ও রিপোর্ট সংরক্ষণ চালু নেই</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">এখানে কোনো প্রবেশ কোড যাচাই বা রিপোর্ট সংরক্ষণ হয় না। নিচের রিপোর্ট ফর্মটি শুধু পর্দার প্রাক্‌দর্শন।</p>
        </div>

        {screen === "access" ? (
          <section className="rounded-2xl border border-border bg-surface p-6 md:p-8" aria-labelledby="worker-title">
            <p className="mb-2 text-sm font-semibold text-primary">কর্মীদের জন্য</p>
            <h1 id="worker-title" className="font-serif text-3xl font-bold text-foreground">কর্মী প্রবেশ কোড</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">প্রচারণা দলের দেওয়া কোড দিয়ে কর্মী রিপোর্ট ব্যবস্থায় প্রবেশ করুন। এই প্রোটোটাইপে কোড যাচাই সক্রিয় নয়।</p>
            <form className="mt-6 flex flex-col gap-4" onSubmit={accessForm.handleSubmit(() => setAccessError("এই প্রোটোটাইপে প্রবেশ কোড যাচাই করা হয় না।"))} noValidate>
              <div className="flex flex-col gap-2">
                <Label htmlFor="worker-access-code">প্রবেশ কোড</Label>
                <Input id="worker-access-code" type="password" autoComplete="one-time-code" className={fieldClass} {...accessForm.register("code")} />
                {accessForm.formState.errors.code && <p className="text-sm text-destructive" role="alert">{accessForm.formState.errors.code.message}</p>}
              </div>
              {accessError && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive" role="alert">{accessError}</p>}
              <Button type="submit" className="min-h-11 w-full rounded-lg sm:w-fit">কোড যাচাই করুন</Button>
            </form>
            <div className="mt-6 border-t border-border pt-5">
              <p className="mb-3 text-sm text-muted-foreground">ইন্টারফেস দেখার জন্য কোড যাচাই ছাড়াই নমুনা ফর্ম খুলুন:</p>
              <Button type="button" variant="outline" onClick={openReportPreview} className="min-h-11 rounded-lg">রিপোর্ট ফর্মের প্রাক্‌দর্শন</Button>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-border bg-surface p-5 md:p-8" aria-labelledby="worker-report-title">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-sm font-semibold text-primary">প্রাক্‌দর্শন · কর্মী</p>
                <h1 id="worker-report-title" className="font-serif text-3xl font-bold text-foreground">কর্মী রিপোর্ট</h1>
              </div>
              <Button type="button" variant="outline" onClick={() => setScreen("access")} className="min-h-11 rounded-lg">প্রবেশ পর্দায় ফিরুন</Button>
            </div>
            <form onSubmit={handleSubmit(submitReport)} noValidate className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2"><Label htmlFor="worker-name">নাম</Label><Input id="worker-name" autoComplete="name" aria-invalid={!!errors.name} className={fieldClass} {...register("name")} />{errors.name && <p role="alert" className="text-sm text-destructive">{errors.name.message}</p>}</div>
                <div className="flex flex-col gap-2"><Label htmlFor="worker-phone">মোবাইল নম্বর</Label><Input id="worker-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="০১XXXXXXXXX" aria-invalid={!!errors.phone} className={fieldClass} {...register("phone")} />{errors.phone && <p role="alert" className="text-sm text-destructive">{errors.phone.message}</p>}</div>
                <div className="flex flex-col gap-2"><Label htmlFor="worker-ward">ওয়ার্ড নং</Label><select id="worker-ward" aria-invalid={!!errors.ward} className={selectClass} {...register("ward")}><option value="">ওয়ার্ড নির্বাচন করুন</option>{wards.map((ward) => <option key={ward} value={ward}>{ward}</option>)}</select>{errors.ward && <p role="alert" className="text-sm text-destructive">{errors.ward.message}</p>}</div>
                <div className="flex flex-col gap-2"><Label htmlFor="worker-village">গ্রাম/এলাকা <span className="font-normal text-muted-foreground">(ঐচ্ছিক)</span></Label><Input id="worker-village" className={fieldClass} {...register("village")} /></div>
                <div className="flex flex-col gap-2"><Label htmlFor="worker-report-type">রিপোর্টের ধরন</Label><select id="worker-report-type" aria-invalid={!!errors.reportType} className={selectClass} {...register("reportType")}><option value="">ধরন নির্বাচন করুন</option>{content.workerReportTypes.map((item) => <option key={item} value={item}>{item}</option>)}</select>{errors.reportType && <p role="alert" className="text-sm text-destructive">{errors.reportType.message}</p>}</div>
                <div className="flex flex-col gap-2"><Label htmlFor="worker-category">বিষয়</Label><select id="worker-category" aria-invalid={!!errors.category} className={selectClass} {...register("category")}><option value="">বিষয় নির্বাচন করুন</option>{content.categories.map((item) => <option key={item} value={item}>{item}</option>)}</select>{errors.category && <p role="alert" className="text-sm text-destructive">{errors.category.message}</p>}</div>
              </div>
              <fieldset className="flex flex-col gap-2"><legend className="mb-2 text-sm font-medium">গুরুত্ব</legend><div className="flex flex-wrap gap-2">{["সাধারণ", "জরুরি"].map((urgency) => <label key={urgency} className="cursor-pointer"><input type="radio" value={urgency} className="peer sr-only" {...register("urgency")} /><span className="flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-medium peer-checked:border-primary peer-checked:bg-primary-tint peer-checked:text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-ring">{urgency}</span></label>)}</div></fieldset>
              <div className="flex flex-col gap-2"><div className="flex items-end justify-between gap-3"><Label htmlFor="worker-message">বিস্তারিত</Label><span className="text-sm text-muted-foreground">{String(message.length).replace(/[0-9]/g, (digit) => digits[Number(digit)])}/২০০০</span></div><Textarea id="worker-message" rows={5} maxLength={2000} aria-invalid={!!errors.message} className="min-h-32 rounded-lg border-input bg-background px-3 py-2 text-base" {...register("message")} />{errors.message && <p role="alert" className="text-sm text-destructive">{errors.message.message}</p>}</div>
              <div className="flex items-start gap-3 rounded-xl bg-background p-4"><input id="worker-consent" type="checkbox" aria-invalid={!!errors.consent} className="mt-1 size-5 shrink-0 accent-primary" {...register("consent")} /><Label htmlFor="worker-consent" className="cursor-pointer text-sm leading-relaxed">{content.consentText}</Label></div>
              {errors.consent && <p className="-mt-3 text-sm text-destructive" role="alert">{errors.consent.message}</p>}
              {reportResult && <p className="rounded-lg bg-primary-tint p-3 text-sm text-primary" role="status">{reportResult}</p>}
              <Button type="submit" className="min-h-11 w-full rounded-lg sm:w-fit">নমুনা রিপোর্ট পাঠান</Button>
              <p className="text-sm leading-relaxed text-muted-foreground">গোপনীয়তা সম্পর্কে জানতে <Link href="/privacy" className="font-semibold text-primary underline underline-offset-4">গোপনীয়তা নীতি</Link> পড়ুন।</p>
            </form>
          </section>
        )}
        <p className="text-center text-sm text-muted-foreground">এই প্রোটোটাইপে নাম, মোবাইল নম্বর বা রিপোর্ট ব্রাউজারের বাইরে যায় না।</p>
      </div>
    </main>
  )
}
