import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { VoterLogin } from "@/components/voters/voter-login"
import { VoterUpload } from "@/components/voters/voter-upload"
import { hasVoterAccess, isGateConfigured } from "@/lib/voter-auth"
import { getVoterIndex } from "@/lib/voters"

export const metadata: Metadata = {
  title: "ভোটার তালিকা আপলোড",
  robots: { index: false, follow: false, nocache: true },
}

export const dynamic = "force-dynamic"

export default async function VoterUploadPage() {
  const configured = isGateConfigured()

  // Uploading replaces the roll, so it sits behind the same gate as reading it.
  if (!configured || !(await hasVoterAccess())) {
    return <VoterLogin configured={configured} />
  }

  const index = await getVoterIndex()
  const existing = index?.totals?.voters ?? 0

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/voters"
        className="-mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowRight className="size-4 rotate-180" aria-hidden />
        ভোটার তালিকায় ফিরুন
      </Link>

      <h1 className="mt-2 font-serif text-2xl font-bold text-foreground sm:text-3xl">
        তালিকা আপলোড
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        নির্বাচন কমিশনের এক্সেল ফাইল থেকে ভোটার তথ্য সরাসরি ডেটাবেজে যুক্ত করুন। মূল ফাইল
        (সব ওয়ার্ড একসাথে) অথবা ওয়ার্ডভিত্তিক আলাদা ফাইল — দুটোই চলবে।
      </p>

      {existing > 0 && (
        <p className="mt-3 rounded-xl bg-primary-tint px-3 py-2 text-[0.82rem] text-foreground">
          এখন ডেটাবেজে {existing.toLocaleString("bn-BD")} জন ভোটারের তথ্য আছে।
        </p>
      )}

      <div className="mt-6">
        <VoterUpload />
      </div>
    </main>
  )
}
