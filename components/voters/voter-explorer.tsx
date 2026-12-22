"use client"

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ChevronDown, Download, Loader2, LogOut, RotateCcw, Search, SlidersHorizontal, TriangleAlert, Upload, Users, X } from "lucide-react"

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import type { VoterIndex, VoterRow, WardData } from "@/lib/voter-types"

/* ------------------------------------------------------------------ utils */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯"

/** 1234 -> ১,২৩৪ */
function bn(value: number): string {
  return value
    .toLocaleString("en-US")
    .replace(/\d/g, (d) => BN_DIGITS[Number(d)])
}

/** Bengali digits with no thousands separator — for identifiers and dates. */
function bnPlain(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)])
}

/** Accepts Bengali digits typed into the search box when matching voter numbers. */
function asciiDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
}

function ageAt(birthDate: string, reference: Date): number | null {
  if (!birthDate) return null
  const born = new Date(`${birthDate}T00:00:00Z`)
  if (Number.isNaN(born.getTime())) return null
  let age = reference.getUTCFullYear() - born.getUTCFullYear()
  const monthDiff = reference.getUTCMonth() - born.getUTCMonth()
  if (monthDiff < 0 || (monthDiff === 0 && reference.getUTCDate() < born.getUTCDate())) age--
  return age
}

function formatBirthDate(iso: string): string {
  if (!iso) return "—"
  const [y, m, d] = iso.split("-")
  return `${bnPlain(d)}/${bnPlain(m)}/${bnPlain(y)}`
}

const GENDER_LABEL = ["পুরুষ", "মহিলা"] as const

type GenderFilter = "all" | "0" | "1"
type SortKey = "serial" | "name" | "ageAsc" | "ageDesc"

const SORT_LABELS: Record<SortKey, string> = {
  serial: "ক্রমিক অনুযায়ী",
  name: "নাম (ক-চ)",
  ageAsc: "বয়স (কম আগে)",
  ageDesc: "বয়স (বেশি আগে)",
}

const PAGE_SIZE = 40

/* -------------------------------------------------------------- component */

type Props = {
  index: VoterIndex
  initialWard: WardData
  onLogout: () => void
}

export function VoterExplorer({ index, initialWard, onLogout }: Props) {
  const [wards, setWards] = useState<Map<number, WardData>>(() => new Map([[initialWard.ward, initialWard]]))
  const [wardNo, setWardNo] = useState(initialWard.ward)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [query, setQuery] = useState("")
  const [gender, setGender] = useState<GenderFilter>("all")
  const [occupation, setOccupation] = useState(-1)
  const [house, setHouse] = useState("")
  const [minAge, setMinAge] = useState("")
  const [maxAge, setMaxAge] = useState("")
  const [sort, setSort] = useState<SortKey>("serial")

  const [visible, setVisible] = useState(PAGE_SIZE)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [migratedOpen, setMigratedOpen] = useState(false)
  const [detail, setDetail] = useState<VoterRow | null>(null)

  const deferredQuery = useDeferredValue(query)
  const deferredHouse = useDeferredValue(house)
  const resultsTop = useRef<HTMLDivElement>(null)
  const controlsBar = useRef<HTMLDivElement>(null)
  const shell = useRef<HTMLDivElement>(null)

  const ward = wards.get(wardNo)
  const referenceDate = useMemo(() => new Date(`${index.publishedAt}T00:00:00Z`), [index.publishedAt])

  // Publish the sticky bar's real height so the desktop sidebar can pin just
  // below it at any width.
  useEffect(() => {
    const bar = controlsBar.current
    const root = shell.current
    if (!bar || !root) return
    const sync = () => root.style.setProperty("--voter-bar-h", `${bar.offsetHeight}px`)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [])

  /* ------------------------------------------------------------ ward load */

  const selectWard = useCallback(
    async (next: number) => {
      setWardNo(next)
      setVisible(PAGE_SIZE)
      setMigratedOpen(false)
      setLoadError(null)
      if (wards.has(next)) return

      setLoading(true)
      try {
        const response = await fetch(`/api/voters/${next}`)
        if (response.status === 401) {
          setLoadError("সেশনের মেয়াদ শেষ। পাতাটি রিফ্রেশ করে আবার লগইন করুন।")
          return
        }
        if (!response.ok) throw new Error(String(response.status))
        const data: WardData = await response.json()
        setWards((prev) => new Map(prev).set(next, data))
      } catch {
        setLoadError("ওয়ার্ডের তথ্য আনা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।")
      } finally {
        setLoading(false)
      }
    },
    [wards]
  )

  /* ----------------------------------------------------- derived searching */

  // One lowercase haystack per voter, rebuilt only when the ward changes.
  const haystacks = useMemo(() => {
    if (!ward) return []
    return ward.rows.map((r) => `${r[1]} ${r[3]} ${r[4]} ${r[7]} ${r[2]}`.toLowerCase())
  }, [ward])

  const ages = useMemo(() => {
    if (!ward) return []
    return ward.rows.map((r) => ageAt(r[6], referenceDate))
  }, [ward, referenceDate])

  // Occupations actually present in this ward, so the dropdown never offers a
  // choice that yields nothing.
  const wardOccupations = useMemo(() => {
    if (!ward) return []
    const seen = new Map<number, number>()
    for (const r of ward.rows) seen.set(r[5], (seen.get(r[5]) ?? 0) + 1)
    return [...seen.entries()]
      .filter(([id]) => id >= 0)
      .map(([id, count]) => ({ id, label: index.occupations[id] ?? "—", count }))
      .sort((a, b) => b.count - a.count)
  }, [ward, index.occupations])

  // The handful of large homesteads worth a one-tap shortcut.
  const topHouses = useMemo(() => {
    if (!ward) return []
    const seen = new Map<string, number>()
    for (const r of ward.rows) if (r[7]) seen.set(r[7], (seen.get(r[7]) ?? 0) + 1)
    return [...seen.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }))
  }, [ward])

  const filtered = useMemo(() => {
    if (!ward) return []
    const q = asciiDigits(deferredQuery.trim().toLowerCase())
    const h = deferredHouse.trim().toLowerCase()
    const lo = minAge === "" ? null : Number(asciiDigits(minAge))
    const hi = maxAge === "" ? null : Number(asciiDigits(maxAge))

    const out: { row: VoterRow; age: number | null }[] = []
    for (let i = 0; i < ward.rows.length; i++) {
      const row = ward.rows[i]
      if (gender !== "all" && String(row[9]) !== gender) continue
      if (occupation >= 0 && row[5] !== occupation) continue
      if (q && !haystacks[i].includes(q)) continue
      if (h && !row[7].toLowerCase().includes(h)) continue
      const age = ages[i]
      if (lo !== null && Number.isFinite(lo) && (age === null || age < lo)) continue
      if (hi !== null && Number.isFinite(hi) && (age === null || age > hi)) continue
      out.push({ row, age })
    }

    if (sort === "name") out.sort((a, b) => a.row[1].localeCompare(b.row[1], "bn"))
    else if (sort === "ageAsc") out.sort((a, b) => (a.age ?? 999) - (b.age ?? 999))
    else if (sort === "ageDesc") out.sort((a, b) => (b.age ?? -1) - (a.age ?? -1))
    else out.sort((a, b) => a.row[9] - b.row[9] || a.row[0] - b.row[0])

    return out
  }, [ward, haystacks, ages, deferredQuery, deferredHouse, gender, occupation, minAge, maxAge, sort])

  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [deferredQuery, deferredHouse, gender, occupation, minAge, maxAge, sort])

  const activeFilters =
    (gender !== "all" ? 1 : 0) +
    (occupation >= 0 ? 1 : 0) +
    (house.trim() ? 1 : 0) +
    (minAge ? 1 : 0) +
    (maxAge ? 1 : 0)

  const resetFilters = () => {
    setGender("all")
    setOccupation(-1)
    setHouse("")
    setMinAge("")
    setMaxAge("")
    setSort("serial")
  }

  /* ------------------------------------------------------------- download */

  const downloadCsv = () => {
    if (!ward) return
    const header = [
      "ওয়ার্ড",
      "ক্রমিক",
      "নাম",
      "ভোটার নং",
      "পিতা",
      "মাতা",
      "পেশা",
      "জন্ম তারিখ",
      "বয়স",
      "ঠিকানা",
      "লিঙ্গ",
      "তালিকার পৃষ্ঠা",
    ]
    const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`
    const lines = [header.map(escape).join(",")]
    for (const { row, age } of filtered) {
      lines.push(
        [
          ward.ward,
          row[0],
          row[1],
          row[2],
          row[3],
          row[4],
          index.occupations[row[5]] ?? "",
          row[6],
          age ?? "",
          row[7],
          GENDER_LABEL[row[9]],
          row[10],
        ]
          .map(escape)
          .join(",")
      )
    }
    // The BOM makes Excel open Bengali text correctly instead of as mojibake.
    const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `ward-${ward.ward}-voters-${filtered.length}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  /* ------------------------------------------------------------- rendering */

  const wardMeta = index.wards.find((w) => w.ward === wardNo)
  const shown = filtered.slice(0, visible)

  const filterPanel = (
    <FilterPanel
      gender={gender}
      setGender={setGender}
      occupation={occupation}
      setOccupation={setOccupation}
      occupations={wardOccupations}
      house={house}
      setHouse={setHouse}
      topHouses={topHouses}
      minAge={minAge}
      setMinAge={setMinAge}
      maxAge={maxAge}
      setMaxAge={setMaxAge}
      sort={sort}
      setSort={setSort}
      onReset={resetFilters}
      activeFilters={activeFilters}
    />
  )

  return (
    <div ref={shell} className="min-h-dvh bg-background pb-24 lg:pb-10">
      {/* ------------------------------------------------------------ header */}
      <header className="jaali bg-primary">
        <div className="site-container pt-3.5 pb-1">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <Link
                href="/"
                className="-mt-1 inline-flex min-h-11 items-center gap-1.5 text-[0.75rem] font-semibold text-on-dark-muted transition-colors hover:text-highlight-soft"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                সাইটে ফিরুন
              </Link>
              <h1 className="-mt-1.5 truncate text-[1.125rem] leading-tight font-bold text-white sm:text-[1.375rem]">
                ভোটার তালিকা
              </h1>
              {/* The stat tiles below are per-ward; without this the first
                  ward's count reads as the whole roll. */}
              <p className="mt-0.5 truncate text-[0.75rem] text-on-dark-muted">
                {index.union} — সর্বমোট {bn(index.totals.voters)} জন
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/voters/upload"
                aria-label="ভোটার তালিকা আপলোড"
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-highlight/40 px-3.5 text-[0.8125rem] font-semibold text-highlight-soft transition-colors hover:bg-highlight/15"
              >
                <Upload className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">আপলোড</span>
              </Link>
              <button
                type="button"
                onClick={() => onLogout()}
                aria-label="লগআউট"
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-highlight/40 px-3.5 text-[0.8125rem] font-semibold text-highlight-soft transition-colors hover:bg-highlight/15"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">লগআউট</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Only the controls stick: search and ward switching are needed at every
          scroll position, the title and sign-out are not. */}
      <div
        ref={controlsBar}
        className="sticky top-0 z-30 bg-primary pt-2.5 pb-2.5 shadow-[0_6px_24px_-14px_rgba(7,28,22,0.8)]"
      >
        <div className="site-container">
          {/* search */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute start-3.5 top-1/2 size-4.5 -translate-y-1/2 text-primary/60"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="নাম, ভোটার নং, পিতা বা মাতার নাম…"
              aria-label="ভোটার খুঁজুন"
              className="h-[3rem] w-full rounded-xl border border-highlight/30 bg-surface ps-11 pe-10 text-base text-foreground outline-none transition-shadow placeholder:text-muted-foreground/80 focus-visible:ring-3 focus-visible:ring-highlight/40"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="খোঁজা মুছুন"
                className="absolute end-1.5 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-soft-surface"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          {/* ward chips */}
          <div
            // The bleed has to equal .site-container's gutter exactly: 18px at
            // <=480px and 24px above. At -mx-5 (20px) the strip overhung the
            // viewport by 2px and the whole page scrolled sideways.
            className="-mx-[18px] mt-2.5 flex gap-2 overflow-x-auto px-[18px] pb-1 [scrollbar-width:none] min-[481px]:-mx-6 min-[481px]:px-6 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="ওয়ার্ড বাছুন"
          >
            {index.wards.map((w) => {
              const active = w.ward === wardNo
              return (
                <button
                  key={w.ward}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`ওয়ার্ড ${bn(w.ward)} — ${bn(w.total)} জন ভোটার`}
                  onClick={() => selectWard(w.ward)}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[0.8125rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight lg:gap-1 lg:px-2.5 lg:text-[0.75rem] ${
                    active
                      ? "border-highlight bg-highlight text-ink"
                      : "border-highlight/25 text-on-dark-muted hover:border-highlight/50 hover:text-highlight-soft"
                  }`}
                >
                  ওয়ার্ড {bn(w.ward)}
                  {/* The count sits in its own pill: "ওয়ার্ড ১ ৪,৬৪৬" put two
                      numbers side by side and read as one. */}
                  <span
                    className={`rounded-full px-1.5 py-px text-[0.6875rem] font-bold tabular-nums ${
                      active ? "bg-ink/15 text-ink" : "bg-highlight/10 text-on-dark-muted"
                    }`}
                  >
                    {bn(w.total)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="site-container">
        {/* ward heading + counts */}
        <section className="mt-5 rounded-2xl border border-border bg-surface p-5">
          <p className="eyebrow text-highlight-deep">
            ভোটার এলাকা {wardMeta ? bn(Number(wardMeta.areaNo)) : "—"}
          </p>
          <h2 className="mt-1.5 text-[1.3rem] leading-snug font-bold text-primary">
            ওয়ার্ড {bn(wardNo)} — {wardMeta?.area ?? ""}
          </h2>
          <dl className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { label: "এই ওয়ার্ডে", value: wardMeta?.total ?? 0 },
              { label: "পুরুষ", value: wardMeta?.male ?? 0 },
              { label: "মহিলা", value: wardMeta?.female ?? 0 },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-soft-surface px-3 py-2.5 text-center">
                <dt className="text-[0.75rem] font-semibold text-highlight-deep">{stat.label}</dt>
                <dd className="mt-0.5 text-[1.0625rem] font-bold text-primary">{bn(stat.value)}</dd>
              </div>
            ))}
          </dl>

          {ward && ward.migrated.length > 0 ? (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setMigratedOpen((open) => !open)}
                aria-expanded={migratedOpen}
                aria-controls="migrated-list"
                className="inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-border-strong px-3.5 text-start text-[0.8125rem] font-semibold text-muted-foreground transition-colors hover:bg-soft-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>মাইগ্রেট / বাদ পড়া — {bn(ward.migrated.length)} জন</span>
                <ChevronDown
                  className={`size-4 shrink-0 transition-transform ${migratedOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              {migratedOpen ? (
                <ul id="migrated-list" className="mt-2 flex flex-col gap-1.5">
                  {ward.migrated.map((entry) => (
                    <li
                      key={`${entry.gender}-${entry.serial}-${entry.page}`}
                      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-soft-surface px-3 py-2.5 text-[0.8125rem]"
                    >
                      <span className="font-semibold text-foreground">
                        ক্রমিক {bn(entry.serial)} · {entry.gender}
                      </span>
                      <span className="text-muted-foreground">
                        {entry.note} <span className="opacity-75">(পৃষ্ঠা {bn(entry.page)})</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </section>

        {loadError ? (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3.5 text-[0.9rem] text-destructive"
          >
            <TriangleAlert className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
            {loadError}
          </p>
        ) : null}

        <div className="mt-5 lg:flex lg:items-start lg:gap-6">
          {/* ------------------------------------------------ desktop filters */}
          <aside className="hidden lg:sticky lg:top-[calc(var(--voter-bar-h,11rem)+1rem)] lg:block lg:max-h-[calc(100dvh-var(--voter-bar-h,11rem)-2rem)] lg:w-[17.5rem] lg:shrink-0 lg:overflow-y-auto lg:overscroll-contain">
            <div className="rounded-2xl border border-border bg-surface p-5">{filterPanel}</div>
          </aside>

          {/* --------------------------------------------------------- results */}
          <main className="min-w-0 flex-1" ref={resultsTop}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.95rem] font-semibold text-foreground" aria-live="polite">
                <Users className="me-1.5 -mt-0.5 inline size-4 text-primary" aria-hidden="true" />
                {bn(filtered.length)} জন ভোটার
                {filtered.length !== (wardMeta?.total ?? 0) ? (
                  <span className="font-normal text-muted-foreground"> / {bn(wardMeta?.total ?? 0)}</span>
                ) : null}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadCsv}
                  disabled={filtered.length === 0}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-[0.8125rem] font-semibold text-primary transition-colors hover:bg-soft-surface disabled:opacity-50"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-primary-hover lg:hidden"
                >
                  <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                  ফিল্টার
                  {activeFilters > 0 ? (
                    <span className="ms-0.5 inline-flex size-5 items-center justify-center rounded-full bg-highlight text-[0.6875rem] font-bold text-ink">
                      {bn(activeFilters)}
                    </span>
                  ) : null}
                </button>
              </div>
            </div>

            {loading ? (
              <p className="mt-10 flex items-center justify-center gap-2.5 text-muted-foreground">
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                ওয়ার্ডের তালিকা আসছে…
              </p>
            ) : filtered.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-border-strong bg-surface px-5 py-12 text-center">
                <p className="text-[1.0625rem] font-semibold text-foreground">কোনো ভোটার মেলেনি</p>
                <p className="mx-auto mt-2 max-w-[22rem] text-[0.9rem] leading-relaxed text-muted-foreground">
                  বানান একটু বদলে দেখুন, অথবা ফিল্টারগুলো সরিয়ে আবার চেষ্টা করুন।
                </p>
                {(activeFilters > 0 || query) && (
                  <button
                    type="button"
                    onClick={() => {
                      resetFilters()
                      setQuery("")
                    }}
                    className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong px-4 text-[0.875rem] font-semibold text-primary hover:bg-soft-surface"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    সব ফিল্টার মুছুন
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* mobile: cards */}
                <ul className="mt-4 flex flex-col gap-2.5 lg:hidden">
                  {shown.map(({ row, age }) => (
                    <li key={`${row[9]}-${row[0]}-${row[2]}`}>
                      <button
                        type="button"
                        onClick={() => setDetail(row)}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-soft-surface"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[1.0625rem] leading-snug font-bold text-foreground">{row[1]}</span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[0.6875rem] font-bold ${
                              row[9] === 0 ? "bg-primary-tint text-primary" : "bg-highlight-soft/40 text-highlight-deep"
                            }`}
                          >
                            {GENDER_LABEL[row[9]]}
                          </span>
                        </div>
                        <p className="mt-1.5 font-mono text-[0.8125rem] text-muted-foreground">
                          ভোটার নং {bnPlain(row[2])}
                        </p>
                        <p className="mt-1 text-[0.875rem] leading-relaxed text-muted-foreground">
                          পিতা: {row[3] || "—"}
                        </p>
                        <p className="mt-0.5 text-[0.875rem] leading-relaxed text-muted-foreground">{row[7]}</p>
                        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.75rem] font-semibold text-highlight-deep">
                          <span>ক্রমিক {bn(row[0])}</span>
                          {age !== null ? <span>বয়স {bn(age)}</span> : null}
                          <span>{index.occupations[row[5]] ?? "—"}</span>
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>

                {/* desktop: table */}
                <div className="mt-4 hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block">
                  <table className="w-full border-collapse text-[0.875rem]">
                    <thead>
                      <tr className="bg-soft-surface text-start">
                        {["ক্রমিক", "নাম", "ভোটার নং", "পিতা / মাতা", "পেশা", "বয়স", "ঠিকানা"].map((label) => (
                          <th
                            key={label}
                            scope="col"
                            className="px-3.5 py-3 text-start text-[0.75rem] font-bold tracking-wide text-highlight-deep"
                          >
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map(({ row, age }) => (
                        <tr
                          key={`${row[9]}-${row[0]}-${row[2]}`}
                          onClick={() => setDetail(row)}
                          className="cursor-pointer border-t border-border transition-colors hover:bg-soft-surface/60"
                        >
                          <td className="px-3.5 py-3 align-top whitespace-nowrap text-muted-foreground">
                            {bn(row[0])}
                            <span
                              className={`ms-2 rounded px-1.5 py-0.5 text-[0.6875rem] font-bold ${
                                row[9] === 0
                                  ? "bg-primary-tint text-primary"
                                  : "bg-highlight-soft/40 text-highlight-deep"
                              }`}
                            >
                              {GENDER_LABEL[row[9]]}
                            </span>
                          </td>
                          <td className="px-3.5 py-3 align-top font-semibold text-foreground">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                setDetail(row)
                              }}
                              className="text-start underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              {row[1]}
                            </button>
                          </td>
                          <td className="px-3.5 py-3 align-top font-mono text-[0.8125rem] whitespace-nowrap text-muted-foreground">
                            {bnPlain(row[2])}
                          </td>
                          <td className="px-3.5 py-3 align-top text-muted-foreground">
                            {row[3] || "—"}
                            <span className="block text-[0.8125rem] opacity-80">{row[4] || "—"}</span>
                          </td>
                          <td className="px-3.5 py-3 align-top text-muted-foreground">
                            {index.occupations[row[5]] ?? "—"}
                          </td>
                          <td className="px-3.5 py-3 align-top whitespace-nowrap text-muted-foreground">
                            {age !== null ? bn(age) : "—"}
                          </td>
                          <td className="max-w-[18rem] px-3.5 py-3 align-top text-muted-foreground">{row[7]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {visible < filtered.length ? (
                  <button
                    type="button"
                    onClick={() => setVisible((n) => n + PAGE_SIZE * 2)}
                    className="mt-5 inline-flex min-h-[3rem] w-full items-center justify-center rounded-xl border border-border-strong bg-surface text-[0.9375rem] font-bold text-primary transition-colors hover:bg-soft-surface"
                  >
                    আরও {bn(Math.min(PAGE_SIZE * 2, filtered.length - visible))} জন দেখুন
                  </button>
                ) : (
                  <p className="mt-5 text-center text-[0.8125rem] text-muted-foreground">
                    তালিকার শেষ — {bn(filtered.length)} জন দেখানো হয়েছে
                  </p>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* ------------------------------------------------- mobile filter sheet */}
      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-2xl bg-surface p-5">
          <SheetTitle className="pe-14 text-[1.125rem] font-bold text-primary">ফিল্টার</SheetTitle>
          <div className="mt-4">{filterPanel}</div>
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="mt-6 inline-flex min-h-[3.25rem] w-full items-center justify-center rounded-xl bg-primary text-[1rem] font-bold text-white"
          >
            {bn(filtered.length)} জন দেখুন
          </button>
        </SheetContent>
      </Sheet>

      {/* -------------------------------------------------------- detail sheet */}
      <Sheet open={detail !== null} onOpenChange={(open) => !open && setDetail(null)}>
        <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-2xl bg-surface p-5">
          {detail ? (
            <>
              <SheetTitle className="pe-14 text-[1.25rem] leading-snug font-bold text-primary">
                {detail[1]}
              </SheetTitle>
              <dl className="mt-5 flex flex-col gap-0">
                {[
                  ["ভোটার নং", bnPlain(detail[2])],
                  ["পিতা", detail[3] || "—"],
                  ["মাতা", detail[4] || "—"],
                  ["পেশা", index.occupations[detail[5]] ?? "—"],
                  ["জন্ম তারিখ", formatBirthDate(detail[6])],
                  ["বয়স", (() => { const a = ageAt(detail[6], referenceDate); return a === null ? "—" : `${bn(a)} বছর` })()],
                  ["লিঙ্গ", GENDER_LABEL[detail[9]]],
                  ["ঠিকানা", detail[7]],
                  ["ওয়ার্ড", `${bn(wardNo)} — ${wardMeta?.area ?? ""}`],
                  ["ক্রমিক", bn(detail[0])],
                  ["তালিকার পৃষ্ঠা", bn(detail[10])],
                ].map(([label, value]) => (
                  <div
                    key={label as string}
                    className="flex items-start justify-between gap-4 border-b border-border py-2.5 last:border-b-0"
                  >
                    <dt className="shrink-0 text-[0.875rem] font-semibold text-highlight-deep">{label}</dt>
                    <dd className="text-end text-[0.9375rem] leading-relaxed text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}

/* ----------------------------------------------------------- filter panel */

type FilterPanelProps = {
  gender: GenderFilter
  setGender: (value: GenderFilter) => void
  occupation: number
  setOccupation: (value: number) => void
  occupations: { id: number; label: string; count: number }[]
  house: string
  setHouse: (value: string) => void
  topHouses: { name: string; count: number }[]
  minAge: string
  setMinAge: (value: string) => void
  maxAge: string
  setMaxAge: (value: string) => void
  sort: SortKey
  setSort: (value: SortKey) => void
  onReset: () => void
  activeFilters: number
}

function FilterPanel(props: FilterPanelProps) {
  const fieldClass =
    "h-[3rem] w-full rounded-xl border border-input bg-background px-3.5 text-base text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"

  return (
    <div className="flex flex-col gap-5">
      {/* gender */}
      <fieldset>
        <legend className="mb-2 text-[0.8125rem] font-bold text-highlight-deep">লিঙ্গ</legend>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["all", "সব"],
              ["0", "পুরুষ"],
              ["1", "মহিলা"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={props.gender === value}
              onClick={() => props.setGender(value)}
              className={`inline-flex min-h-11 items-center justify-center rounded-xl border text-[0.9rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                props.gender === value
                  ? "border-primary bg-primary text-white"
                  : "border-border-strong bg-background text-foreground hover:bg-soft-surface"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* occupation */}
      <div>
        <label htmlFor="voter-occupation" className="mb-2 block text-[0.8125rem] font-bold text-highlight-deep">
          পেশা
        </label>
        <select
          id="voter-occupation"
          value={props.occupation}
          onChange={(event) => props.setOccupation(Number(event.target.value))}
          className={fieldClass}
        >
          <option value={-1}>সব পেশা</option>
          {props.occupations.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label} ({bn(o.count)})
            </option>
          ))}
        </select>
      </div>

      {/* age */}
      <fieldset>
        <legend className="mb-2 text-[0.8125rem] font-bold text-highlight-deep">বয়স</legend>
        <div className="flex items-center gap-2.5">
          <input
            type="number"
            inputMode="numeric"
            min={18}
            max={120}
            value={props.minAge}
            onChange={(event) => props.setMinAge(event.target.value)}
            placeholder="কমপক্ষে"
            aria-label="সর্বনিম্ন বয়স"
            className={fieldClass}
          />
          <span className="text-muted-foreground" aria-hidden="true">
            —
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={18}
            max={120}
            value={props.maxAge}
            onChange={(event) => props.setMaxAge(event.target.value)}
            placeholder="সর্বোচ্চ"
            aria-label="সর্বোচ্চ বয়স"
            className={fieldClass}
          />
        </div>
      </fieldset>

      {/* house */}
      <div>
        <label htmlFor="voter-house" className="mb-2 block text-[0.8125rem] font-bold text-highlight-deep">
          বাড়ি / এলাকা
        </label>
        <input
          id="voter-house"
          type="text"
          value={props.house}
          onChange={(event) => props.setHouse(event.target.value)}
          placeholder="যেমন: মুন্সি বাড়ী"
          className={fieldClass}
        />
        {props.topHouses.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {props.topHouses.map((h) => (
              <button
                key={h.name}
                type="button"
                onClick={() => props.setHouse(props.house === h.name ? "" : h.name)}
                className={`inline-flex min-h-11 items-center gap-1 rounded-full border px-2.5 text-[0.75rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  props.house === h.name
                    ? "border-primary bg-primary text-white"
                    : "border-border-strong text-muted-foreground hover:bg-soft-surface"
                }`}
              >
                {h.name}
                <span className="opacity-70">{bn(h.count)}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* sort */}
      <div>
        <label htmlFor="voter-sort" className="mb-2 block text-[0.8125rem] font-bold text-highlight-deep">
          সাজান
        </label>
        <select
          id="voter-sort"
          value={props.sort}
          onChange={(event) => props.setSort(event.target.value as SortKey)}
          className={fieldClass}
        >
          {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
            <option key={key} value={key}>
              {SORT_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      {props.activeFilters > 0 ? (
        <button
          type="button"
          onClick={props.onReset}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border-strong text-[0.875rem] font-semibold text-primary transition-colors hover:bg-soft-surface"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          ফিল্টার মুছুন ({bn(props.activeFilters)})
        </button>
      ) : null}
    </div>
  )
}
