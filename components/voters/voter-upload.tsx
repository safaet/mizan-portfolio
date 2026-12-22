"use client"

import { useCallback, useRef, useState } from "react"
import { AlertCircle, CheckCircle2, FileSpreadsheet, Loader2, Upload, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { parseVoterWorkbook, WorkbookError, type ParsedWorkbook } from "@/lib/voter-workbook"

/**
 * Uploads Election Commission workbooks into the database.
 *
 * Files are handled one at a time, and each one is parsed in the browser then
 * sent up in batches of 500 rows. That keeps every request small and quick,
 * so no single call can hit a function timeout, and it means the progress bar
 * tracks real work rather than guessing.
 */

const BATCH = 500

type Phase = "queued" | "reading" | "parsing" | "uploading" | "done" | "failed" | "cancelled"

type Job = {
  id: string
  file: File
  phase: Phase
  progress: number // 0..1 within the file
  voters: number
  removals: number
  wards: number[]
  error?: string
}

const bn = (n: number) => n.toLocaleString("bn-BD")

const PHASE_LABEL: Record<Phase, string> = {
  queued: "অপেক্ষায়",
  reading: "ফাইল পড়া হচ্ছে",
  parsing: "তথ্য বিশ্লেষণ হচ্ছে",
  uploading: "আপলোড হচ্ছে",
  done: "সম্পন্ন",
  failed: "ব্যর্থ",
  cancelled: "বাতিল",
}

export function VoterUpload() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [running, setRunning] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const cancelled = useRef(false)

  const patch = useCallback((id: string, next: Partial<Job>) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...next } : j)))
  }, [])

  const addFiles = useCallback(
    (list: FileList | null) => {
      if (!list || running) return
      const picked = [...list].filter((f) => /\.xlsx$/i.test(f.name))
      const skipped = list.length - picked.length
      setNotice(skipped > 0 ? `${bn(skipped)}টি ফাইল বাদ দেওয়া হয়েছে — শুধু .xlsx ফাইল চলবে।` : null)
      setJobs((prev) => [
        ...prev,
        ...picked.map((file) => ({
          id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          phase: "queued" as Phase,
          progress: 0,
          voters: 0,
          removals: 0,
          wards: [] as number[],
        })),
      ])
    },
    [running]
  )

  async function post(payload: Record<string, unknown>) {
    const response = await fetch("/api/voters/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (response.status === 401) throw new Error("সেশন শেষ হয়ে গেছে — আবার লগইন করুন।")
    const data = (await response.json().catch(() => ({}))) as { error?: string }
    if (!response.ok) throw new Error(data.error ?? `সার্ভার ত্রুটি (${response.status})`)
    return data
  }

  async function runJob(job: Job) {
    patch(job.id, { phase: "reading", progress: 0.02 })
    const buffer = await job.file.arrayBuffer()

    patch(job.id, { phase: "parsing", progress: 0.08 })
    // Yield once so the browser paints "parsing" before the main thread blocks.
    await new Promise((r) => setTimeout(r, 0))
    let parsed: ParsedWorkbook
    try {
      parsed = await parseVoterWorkbook(buffer)
    } catch (error) {
      throw error instanceof WorkbookError ? error : new Error("ফাইলটি পড়া যায়নি।")
    }

    const wards = [...new Set(parsed.voters.map((v) => v.ward))].sort((a, b) => a - b)
    patch(job.id, { phase: "uploading", progress: 0.15, wards })

    // Clear each ward first: a corrected roll must not leave stale serials.
    for (const ward of wards) {
      if (cancelled.current) throw new Error("বাতিল করা হয়েছে")
      await post({ op: "clear-ward", ward })
    }

    const batches = Math.ceil(parsed.voters.length / BATCH)
    let sent = 0
    for (let i = 0; i < parsed.voters.length; i += BATCH) {
      if (cancelled.current) throw new Error("বাতিল করা হয়েছে")
      await post({ op: "voters", rows: parsed.voters.slice(i, i + BATCH) })
      sent += Math.min(BATCH, parsed.voters.length - i)
      patch(job.id, { progress: 0.15 + 0.75 * ((i / BATCH + 1) / batches), voters: sent })
    }

    if (parsed.removals.length > 0) {
      for (let i = 0; i < parsed.removals.length; i += BATCH) {
        await post({ op: "removals", rows: parsed.removals.slice(i, i + BATCH) })
      }
    }
    patch(job.id, { progress: 0.95, removals: parsed.removals.length })

    await post({
      op: "merge-meta",
      meta: { wards: parsed.wards, occupations: parsed.occupations, villages: parsed.villages },
    })

    patch(job.id, { phase: "done", progress: 1, voters: parsed.voters.length, removals: parsed.removals.length })
  }

  async function start() {
    if (running) return
    cancelled.current = false
    setRunning(true)
    setNotice(null)
    const pending = jobs.filter((j) => j.phase === "queued" || j.phase === "failed")
    for (const job of pending) {
      if (cancelled.current) {
        patch(job.id, { phase: "cancelled" })
        continue
      }
      patch(job.id, { phase: "queued", error: undefined, progress: 0, voters: 0, removals: 0 })
      try {
        await runJob(job)
      } catch (error) {
        patch(job.id, {
          phase: cancelled.current ? "cancelled" : "failed",
          error: error instanceof Error ? error.message : "অজানা ত্রুটি",
        })
      }
    }
    setRunning(false)
  }

  const done = jobs.filter((j) => j.phase === "done").length
  const failed = jobs.filter((j) => j.phase === "failed").length
  const overall = jobs.length === 0 ? 0 : jobs.reduce((sum, j) => sum + j.progress, 0) / jobs.length
  const totalVoters = jobs.reduce((n, j) => n + (j.phase === "done" ? j.voters : 0), 0)
  const pending = jobs.some((j) => j.phase === "queued" || j.phase === "failed")

  return (
    <div className="flex flex-col gap-5">
      {/* drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!running) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          addFiles(e.dataTransfer.files)
        }}
        className={cn(
          "rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-8",
          dragging ? "border-primary bg-primary-tint" : "border-border-strong bg-soft-surface",
          running && "opacity-60"
        )}
      >
        <Upload className="mx-auto size-7 text-primary" aria-hidden />
        <p className="mt-3 text-sm font-semibold text-foreground">
          এক্সেল ফাইল এখানে টেনে আনুন
        </p>
        <p className="mt-1 text-[0.8rem] leading-relaxed text-muted-foreground">
          একসাথে একাধিক ফাইল দেওয়া যাবে। শুধু নির্বাচন কমিশনের <code className="font-mono">.xlsx</code> ফাইল।
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          multiple
          // Visually hidden and out of the tab order: the styled button below
          // is the real control, and two tab stops for one action is noise.
          tabIndex={-1}
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ""
          }}
        />
        <Button
          type="button"
          variant="outline"
          className="mt-4 min-h-11"
          disabled={running}
          onClick={() => inputRef.current?.click()}
        >
          ফাইল বেছে নিন
        </Button>
      </div>

      {notice && (
        <p className="flex items-start gap-2 rounded-xl bg-highlight-soft px-3 py-2 text-[0.8rem] text-foreground">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {notice}
        </p>
      )}

      {/* overall progress */}
      {jobs.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-foreground">
              সর্বমোট অগ্রগতি
            </p>
            <p className="font-mono text-sm tabular-nums text-muted-foreground">
              {bn(done)}/{bn(jobs.length)} ফাইল
            </p>
          </div>
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-soft-surface"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(overall * 100)}
            aria-label="সর্বমোট আপলোড অগ্রগতি"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
              style={{ width: `${Math.round(overall * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-[0.8rem] text-muted-foreground">
            {totalVoters > 0 && <>{bn(totalVoters)} জন ভোটার যুক্ত হয়েছে। </>}
            {failed > 0 && <span className="text-destructive">{bn(failed)}টি ফাইল ব্যর্থ।</span>}
          </p>
        </div>
      )}

      {/* per-file rows */}
      {jobs.length > 0 && (
        <ul className="flex flex-col gap-2">
          {jobs.map((job) => (
            <li key={job.id} className="rounded-xl border border-border bg-card p-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0">
                  {job.phase === "done" ? (
                    <CheckCircle2 className="size-5 text-primary" aria-hidden />
                  ) : job.phase === "failed" ? (
                    <AlertCircle className="size-5 text-destructive" aria-hidden />
                  ) : job.phase === "queued" || job.phase === "cancelled" ? (
                    <FileSpreadsheet className="size-5 text-muted-foreground" aria-hidden />
                  ) : (
                    <Loader2 className="size-5 animate-spin text-primary" aria-hidden />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground" title={job.file.name}>
                    {job.file.name}
                  </p>
                  <p className="mt-0.5 text-[0.78rem] text-muted-foreground">
                    {PHASE_LABEL[job.phase]}
                    {job.phase === "uploading" && <> · {bn(Math.round(job.progress * 100))}%</>}
                    {job.phase === "done" && (
                      <>
                        {" "}· {bn(job.voters)} ভোটার
                        {job.removals > 0 && <> · {bn(job.removals)} বাদ</>}
                        {job.wards.length > 0 && <> · ওয়ার্ড {job.wards.map(bn).join(", ")}</>}
                      </>
                    )}
                  </p>
                  {job.error && <p className="mt-1 text-[0.78rem] text-destructive">{job.error}</p>}

                  {job.phase !== "queued" && job.phase !== "cancelled" && (
                    <div
                      className="mt-2 h-1.5 overflow-hidden rounded-full bg-soft-surface"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(job.progress * 100)}
                      aria-label={`${job.file.name} আপলোড অগ্রগতি`}
                    >
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] duration-300 ease-out",
                          job.phase === "failed" ? "bg-destructive" : "bg-primary"
                        )}
                        style={{ width: `${Math.max(2, Math.round(job.progress * 100))}%` }}
                      />
                    </div>
                  )}
                </div>

                {!running && job.phase !== "done" && (
                  <button
                    type="button"
                    onClick={() => setJobs((prev) => prev.filter((j) => j.id !== job.id))}
                    className="-m-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-soft-surface hover:text-foreground"
                    aria-label={`${job.file.name} তালিকা থেকে সরান`}
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={start} disabled={running || !pending} className="min-h-11 flex-1 sm:flex-none">
          {running ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> আপলোড চলছে…
            </>
          ) : (
            <>আপলোড শুরু করুন</>
          )}
        </Button>
        {running && (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => {
              cancelled.current = true
            }}
          >
            বাতিল করুন
          </Button>
        )}
        {!running && jobs.length > 0 && (
          <Button type="button" variant="ghost" className="min-h-11" onClick={() => setJobs([])}>
            তালিকা খালি করুন
          </Button>
        )}
      </div>

      <p className="text-[0.78rem] leading-relaxed text-muted-foreground">
        একই ওয়ার্ড আবার আপলোড করলে আগের তথ্য মুছে নতুন তথ্য বসবে, তাই সংশোধিত তালিকা নিরাপদে দেওয়া যায়।
        আপলোডের সময় পাতা বন্ধ করবেন না।
      </p>
    </div>
  )
}
