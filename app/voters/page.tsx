import type { Metadata } from "next"
import Link from "next/link"

import { VoterExplorer } from "@/components/voters/voter-explorer"
import { VoterLogin } from "@/components/voters/voter-login"
import { hasVoterAccess, isGateConfigured } from "@/lib/voter-auth"
import { getVoterIndex, getWard } from "@/lib/voters"
import { logout } from "./actions"

export const metadata: Metadata = {
  title: "ভোটার তালিকা",
  // Personal data behind a password: keep it out of every index and preview.
  robots: { index: false, follow: false, nocache: true },
}

// The cookie decides what this page renders, so it can never be prerendered.
export const dynamic = "force-dynamic"

export default async function VotersPage() {
  const configured = isGateConfigured()

  if (!configured || !(await hasVoterAccess())) {
    return <VoterLogin configured={configured} />
  }

  const index = await getVoterIndex()
  const firstWard = index?.wards[0]?.ward ?? 1
  const ward = await getWard(firstWard)

  if (!index || !ward) {
    return (
      <main className="jaali flex min-h-dvh flex-col items-center justify-center bg-primary px-5 py-12">
        <div className="w-full max-w-[27rem]">
          <div className="rounded-2xl border border-highlight/25 bg-surface p-7 text-center">
            <h1 className="text-[1.25rem] font-bold text-primary">তালিকা পাওয়া যায়নি</h1>
            <p className="mt-3 text-start text-[0.95rem] leading-relaxed text-muted-foreground">
              ভোটার তালিকার ডেটা এখনো এই সার্ভারে পৌঁছায়নি।{" "}
              <code className="font-mono text-[0.85em]">docs/</code> ফোল্ডারে এক্সেল ফাইলটি রেখে দুইটি
              কমান্ড চালান:
            </p>
            <ol className="mt-3 flex list-decimal flex-col gap-2 ps-5 text-start text-[0.85rem] leading-relaxed text-foreground">
              <li>
                <code className="font-mono text-[0.85em]">node scripts/build-voter-data.mjs</code> — এক্সেল
                থেকে JSON তৈরি করে
              </li>
              <li>
                <code className="font-mono text-[0.85em]">node scripts/upload-voter-data.mjs</code> — সেই JSON
                প্রাইভেট স্টোরেজে আপলোড করে
              </li>
            </ol>
          </div>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full border border-highlight/40 px-4 text-[0.8125rem] font-semibold text-highlight-soft transition-colors hover:bg-highlight/15"
            >
              সাইটে ফিরুন
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-full border border-highlight/40 px-4 text-[0.8125rem] font-semibold text-highlight-soft transition-colors hover:bg-highlight/15"
              >
                লগআউট
              </button>
            </form>
          </div>
        </div>
      </main>
    )
  }

  return <VoterExplorer index={index} initialWard={ward} onLogout={logout} />
}
