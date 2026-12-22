import type { Metadata } from "next"
import Link from "next/link"
import { Upload } from "lucide-react"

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
              ভোটার তালিকার ডেটা এখনো এই সার্ভারে পৌঁছায়নি। নির্বাচন কমিশনের এক্সেল ফাইল
              আপলোড করলেই তালিকা এখানে দেখা যাবে।
            </p>
            {/* The upload button normally lives in the explorer header, which
                does not render when there is no data — so the empty state has
                to offer the way out of its own emptiness. */}
            <Link
              href="/voters/upload"
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-[0.9rem] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <Upload className="size-4" aria-hidden="true" />
              এক্সেল ফাইল আপলোড করুন
            </Link>
            <p className="mt-3 text-[0.78rem] leading-relaxed text-muted-foreground">
              অথবা টার্মিনাল থেকে{" "}
              <code className="font-mono text-[0.9em]">pnpm voters:build</code> ও{" "}
              <code className="font-mono text-[0.9em]">pnpm voters:import</code> চালান।
            </p>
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
