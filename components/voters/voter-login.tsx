"use client"

import { useActionState } from "react"
import Link from "next/link"
import { ArrowLeft, KeyRound, Loader2, LockKeyhole, ShieldAlert } from "lucide-react"

import { login, type LoginState } from "@/app/voters/actions"

export function VoterLogin({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {})

  return (
    <main className="jaali flex min-h-dvh flex-col items-center justify-center bg-primary px-5 py-14">
      <div className="w-full max-w-[25rem]">
        <Link
          href="/"
          className="mb-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-on-dark-muted transition-colors hover:text-highlight-soft"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          প্রচারণা সাইটে ফিরুন
        </Link>

        <div className="rounded-[1.375rem] border border-highlight/25 bg-surface p-7 shadow-[0_24px_60px_-28px_rgba(7,28,22,0.75)] sm:p-8">
          <span
            className="mb-5 flex size-14 items-center justify-center rounded-full bg-primary-tint text-primary"
            aria-hidden="true"
          >
            <LockKeyhole className="size-7" strokeWidth={1.7} />
          </span>

          <h1 className="text-[1.5rem] leading-snug font-bold text-primary">ভোটার তালিকা</h1>
          <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted-foreground">
            এই পাতাটি শুধুমাত্র প্রার্থী ও নির্বাচনী টিমের জন্য। দেখতে পাসওয়ার্ড দিন।
          </p>

          {!configured ? (
            <p className="mt-6 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3.5 text-[0.9rem] leading-relaxed text-destructive">
              <ShieldAlert className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
              <span>
                সার্ভারে <code className="font-mono text-[0.85em]">VOTER_LIST_PASSWORD</code> সেট করা হয়নি, তাই এখন
                লগইন করা যাবে না।
              </span>
            </p>
          ) : null}

          <form action={formAction} className="mt-7 flex flex-col gap-2.5">
            <label htmlFor="voter-password" className="text-[0.9rem] font-semibold text-foreground">
              পাসওয়ার্ড
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute start-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="voter-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                disabled={!configured || pending}
                aria-describedby={state.error ? "voter-password-error" : undefined}
                aria-invalid={state.error ? true : undefined}
                className="h-[3.25rem] w-full rounded-xl border border-input bg-background ps-11 pe-4 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/25 disabled:opacity-60"
                placeholder="••••••••"
              />
            </div>

            {state.error ? (
              <p
                id="voter-password-error"
                role="alert"
                className="mt-0.5 text-[0.875rem] font-medium text-destructive"
              >
                {state.error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={!configured || pending}
              className="mt-3 inline-flex min-h-[3.25rem] items-center justify-center gap-2.5 rounded-xl bg-highlight px-5 text-[1.0625rem] font-bold text-ink transition-colors hover:bg-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight disabled:opacity-60"
            >
              {pending ? (
                <>
                  <Loader2 className="size-4.5 animate-spin" aria-hidden="true" />
                  যাচাই করা হচ্ছে…
                </>
              ) : (
                "প্রবেশ করুন"
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-[0.8125rem] leading-relaxed text-on-dark-muted">
          তালিকায় ভোটারদের ব্যক্তিগত তথ্য রয়েছে। পাসওয়ার্ড বা তথ্য কারও সঙ্গে শেয়ার করবেন না।
        </p>
      </div>
    </main>
  )
}
