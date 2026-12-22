import type { Metadata } from "next"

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
      <main className="jaali flex min-h-dvh flex-col items-center justify-center bg-primary px-5 text-center">
        <div className="max-w-[26rem] rounded-2xl border border-highlight/25 bg-surface p-7">
          <h1 className="text-[1.25rem] font-bold text-primary">তালিকা পাওয়া যায়নি</h1>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">
            এই সার্ভারে ভোটার তালিকার ডেটা পৌঁছায়নি। স্থানীয়ভাবে চালাতে{" "}
            <code className="font-mono text-[0.85em]">docs/</code> ফোল্ডারে এক্সেল ফাইল রেখে{" "}
            <code className="font-mono text-[0.85em]">node scripts/build-voter-data.mjs</code> চালান। লাইভ
            সাইটের জন্য <code className="font-mono text-[0.85em]">data/voters/</code> ফোল্ডারটি ডিপ্লয়ে
            থাকতে হবে।
          </p>
        </div>
      </main>
    )
  }

  return <VoterExplorer index={index} initialWard={ward} onLogout={logout} />
}
