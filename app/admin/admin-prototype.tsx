"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Status = "new" | "in_progress" | "resolved"
type DemoSubmission = {
  id: string
  date: string
  source: "public" | "worker"
  name: string
  phone: string
  ward: string
  category: string
  kind: string
  urgency: "সাধারণ" | "জরুরি"
  status: Status
  message: string
  note: string
  read: boolean
}

const demoRows: DemoSubmission[] = [
  { id: "demo-1", date: "2026-12-16T08:15:00+06:00", source: "public", name: "নমুনা বাসিন্দা ১", phone: "01XXXXXXXXX", ward: "২", category: "রাস্তাঘাট ও কালভার্ট", kind: "সমস্যা", urgency: "জরুরি", status: "new", message: "নমুনা বার্তা: বাজারের পাশের রাস্তার একটি অংশ মেরামতের প্রয়োজন।", note: "", read: false },
  { id: "demo-2", date: "2026-12-15T18:30:00+06:00", source: "worker", name: "নমুনা কর্মী ১", phone: "01XXXXXXXXX", ward: "৫", category: "পানি ও ড্রেনেজ", kind: "এলাকার সমস্যা", urgency: "সাধারণ", status: "in_progress", message: "নমুনা রিপোর্ট: বৃষ্টির পরে একটি নালায় পানি জমে থাকে।", note: "", read: false },
  { id: "demo-3", date: "2026-12-15T11:05:00+06:00", source: "public", name: "নমুনা বাসিন্দা ২", phone: "01XXXXXXXXX", ward: "১", category: "শিক্ষা", kind: "পরামর্শ", urgency: "সাধারণ", status: "resolved", message: "নমুনা বার্তা: এলাকার শিক্ষার্থীদের জন্য পাঠাগারের ব্যবস্থা করা যেতে পারে।", note: "", read: true },
  { id: "demo-4", date: "2026-12-14T16:20:00+06:00", source: "worker", name: "নমুনা কর্মী ২", phone: "01XXXXXXXXX", ward: "৮", category: "কৃষি", kind: "ভোটারদের প্রতিক্রিয়া", urgency: "জরুরি", status: "new", message: "নমুনা রিপোর্ট: কৃষকদের সেচের পানি নিয়ে উদ্বেগ রয়েছে।", note: "", read: false },
  { id: "demo-5", date: "2026-12-13T09:40:00+06:00", source: "public", name: "নমুনা বাসিন্দা ৩", phone: "01XXXXXXXXX", ward: "৪", category: "স্বাস্থ্য", kind: "মতামত", urgency: "সাধারণ", status: "in_progress", message: "নমুনা বার্তা: স্বাস্থ্যকেন্দ্রে সাপ্তাহিক পরামর্শের সময় বাড়ানোর অনুরোধ।", note: "", read: true },
  { id: "demo-6", date: "2026-12-12T13:10:00+06:00", source: "public", name: "নমুনা বাসিন্দা ৪", phone: "01XXXXXXXXX", ward: "৬", category: "প্রবাসী পরিবার", kind: "পরামর্শ", urgency: "সাধারণ", status: "new", message: "নমুনা বার্তা: প্রবাসী পরিবারের জরুরি যোগাযোগের জন্য একটি সহায়তা ডেস্কের প্রস্তাব।", note: "", read: false },
]
const statusNames: Record<Status, string> = { new: "নতুন", in_progress: "চলমান", resolved: "সমাধান হয়েছে" }
const bn = (value: string | number) => String(value).replace(/[0-9]/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)])
const dateText = (value: string) => new Intl.DateTimeFormat("bn-BD", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Dhaka" }).format(new Date(value))
const filterClass = "min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"

export function AdminPrototype({ categories }: { categories: string[] }) {
  const [view, setView] = useState<"login" | "dashboard">("login")
  const [loginMessage, setLoginMessage] = useState("")
  const [rows, setRows] = useState(demoRows)
  const [tab, setTab] = useState<"all" | "public" | "worker">("all")
  const [filters, setFilters] = useState({ ward: "", category: "", kind: "", urgency: "", status: "", from: "", to: "", search: "" })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    const params = new URLSearchParams()
    if (tab !== "all") params.set("source", tab)
    Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value) })
    const query = params.toString()
    window.history.replaceState(null, "", query ? `/admin?${query}` : "/admin")
  }, [filters, tab])

  const unread = rows.filter((row) => !row.read).length
  const visibleRows = useMemo(() => rows.filter((row) => {
    if (tab === "public" && row.source !== "public") return false
    if (tab === "worker" && row.source !== "worker") return false
    if (filters.ward && row.ward !== filters.ward) return false
    if (filters.category && row.category !== filters.category) return false
    if (filters.kind && row.kind !== filters.kind) return false
    if (filters.urgency && row.urgency !== filters.urgency) return false
    if (filters.status && row.status !== filters.status) return false
    if (filters.from && row.date.slice(0, 10) < filters.from) return false
    if (filters.to && row.date.slice(0, 10) > filters.to) return false
    const query = filters.search.trim().toLocaleLowerCase("bn-BD")
    if (query && !`${row.name} ${row.phone} ${row.message}`.toLocaleLowerCase("bn-BD").includes(query)) return false
    return true
  }).sort((a, b) => b.date.localeCompare(a.date)), [filters, rows, tab])
  const selected = rows.find((row) => row.id === selectedId)

  const updateFilter = (key: keyof typeof filters, value: string) => setFilters((previous) => ({ ...previous, [key]: value }))
  const openDetail = (id: string) => {
    setSelectedId(id)
    setRows((previous) => previous.map((row) => row.id === id ? { ...row, read: true } : row))
  }
  const updateSelected = (change: Partial<DemoSubmission>) => {
    setRows((previous) => previous.map((row) => row.id === selectedId ? { ...row, ...change } : row))
  }

  if (view === "login") {
    return (
      <main className="min-h-screen bg-background px-4 py-8 md:py-12">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
          <div className="rounded-2xl border border-highlight/60 bg-surface p-4 md:p-5" role="note">
            <p className="font-semibold text-foreground">প্রোটোটাইপ — অ্যাডমিন লগইন ও জমা তথ্য সংযুক্ত নয়</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">এখানে কোনো বাস্তব অ্যাকাউন্ট যাচাই বা জমা পড়া তথ্য দেখা যায় না। ড্যাশবোর্ডের সব সারি কাল্পনিক নমুনা।</p>
          </div>
          <section className="rounded-2xl border border-border bg-surface p-6 md:p-8" aria-labelledby="admin-login-title">
            <p className="mb-2 text-sm font-semibold text-primary">ব্যক্তিগত ব্যবস্থাপনা</p>
            <h1 id="admin-login-title" className="font-serif text-3xl font-bold text-foreground">অ্যাডমিন প্রবেশ</h1>
            <form className="mt-6 flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); setLoginMessage("এই প্রোটোটাইপে লগইন যাচাই বন্ধ আছে। কোনো অ্যাকাউন্ট বা পাসওয়ার্ড পাঠানো হয়নি।") }}>
              <div className="flex flex-col gap-2"><Label htmlFor="admin-email">ইমেইল</Label><Input id="admin-email" type="email" autoComplete="username" className="min-h-11 rounded-lg border-input bg-background px-3 text-base" /></div>
              <div className="flex flex-col gap-2"><Label htmlFor="admin-password">পাসওয়ার্ড</Label><Input id="admin-password" type="password" autoComplete="current-password" className="min-h-11 rounded-lg border-input bg-background px-3 text-base" /></div>
              {loginMessage && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive" role="alert">{loginMessage}</p>}
              <Button type="submit" className="min-h-11 rounded-lg">প্রবেশ করুন</Button>
            </form>
            <div className="mt-6 border-t border-border pt-5">
              <p className="mb-3 text-sm leading-relaxed text-muted-foreground">শুধু পর্দা পর্যালোচনার জন্য কাল্পনিক নমুনা ড্যাশবোর্ড খুলুন। এটি কোনো বাস্তব লগইন নয়।</p>
              <Button type="button" variant="outline" onClick={() => { setView("dashboard"); setLoginMessage("") }} className="min-h-11 w-full rounded-lg">নমুনা ড্যাশবোর্ড দেখুন</Button>
            </div>
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background px-3 py-5 md:px-6 md:py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-highlight/60 bg-surface p-4 md:items-center md:p-5">
          <div><p className="font-semibold text-foreground">প্রোটোটাইপ ড্যাশবোর্ড · সব তথ্য কাল্পনিক</p><p className="mt-1 text-sm text-muted-foreground">এখানে বাস্তব জমা, ব্যক্তিগত তথ্য বা অ্যাডমিন নোট নেই। পরিবর্তনগুলো শুধু এই পৃষ্ঠায় সাময়িক।</p></div>
          <Button type="button" variant="outline" onClick={() => { setView("login"); setSelectedId(null) }} className="min-h-11 rounded-lg">প্রবেশ পর্দায় ফিরুন</Button>
        </div>

        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-sm font-semibold text-primary">মতামত ব্যবস্থাপনা</p><h1 className="font-serif text-3xl font-bold text-foreground">জমা পড়া বার্তা</h1></div>
          <div className="rounded-xl bg-primary-tint px-4 py-2 text-sm font-semibold text-primary">নতুন {bn(unread)}</div>
        </header>

        <nav aria-label="জমার ধরন" className="flex flex-wrap gap-2">
          {([{ id: "all", label: "সব", count: rows.length }, { id: "public", label: "জনসাধারণ", count: rows.filter((row) => row.source === "public").length }, { id: "worker", label: "কর্মী রিপোর্ট", count: rows.filter((row) => row.source === "worker").length }] as const).map((item) => (
            <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)} className={`min-h-11 rounded-lg border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-ring ${tab === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-foreground hover:bg-primary-tint"}`}>
              {item.label} <span className="ml-1">{bn(item.count)}</span>
            </button>
          ))}
        </nav>

        <section aria-label="ফিল্টার" className="rounded-2xl border border-border bg-surface p-4 md:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1.5"><Label htmlFor="filter-search">নাম, মোবাইল বা বার্তা খুঁজুন</Label><Input id="filter-search" value={filters.search} onChange={(event) => updateFilter("search", event.target.value)} className="min-h-11 rounded-lg border-input bg-background px-3 text-sm" /></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="filter-ward">ওয়ার্ড</Label><select id="filter-ward" value={filters.ward} onChange={(event) => updateFilter("ward", event.target.value)} className={filterClass}><option value="">সব ওয়ার্ড</option>{["১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"].map((ward) => <option key={ward}>{ward}</option>)}</select></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="filter-category">বিষয়</Label><select id="filter-category" value={filters.category} onChange={(event) => updateFilter("category", event.target.value)} className={filterClass}><option value="">সব বিষয়</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="filter-kind">ধরন</Label><select id="filter-kind" value={filters.kind} onChange={(event) => updateFilter("kind", event.target.value)} className={filterClass}><option value="">সব ধরন</option>{["সমস্যা", "মতামত", "পরামর্শ", "মাঠের পরিস্থিতি", "ভোটারদের প্রতিক্রিয়া", "এলাকার সমস্যা", "প্রচারণার প্রয়োজন"].map((item) => <option key={item}>{item}</option>)}</select></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="filter-urgency">গুরুত্ব</Label><select id="filter-urgency" value={filters.urgency} onChange={(event) => updateFilter("urgency", event.target.value)} className={filterClass}><option value="">সব</option><option value="সাধারণ">সাধারণ</option><option value="জরুরি">জরুরি</option></select></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="filter-status">অবস্থা</Label><select id="filter-status" value={filters.status} onChange={(event) => updateFilter("status", event.target.value)} className={filterClass}><option value="">সব অবস্থা</option><option value="new">নতুন</option><option value="in_progress">চলমান</option><option value="resolved">সমাধান হয়েছে</option></select></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="filter-from">শুরুর তারিখ</Label><Input id="filter-from" type="date" value={filters.from} onChange={(event) => updateFilter("from", event.target.value)} className="min-h-11 rounded-lg border-input bg-background px-3 text-sm" /></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="filter-to">শেষ তারিখ</Label><Input id="filter-to" type="date" value={filters.to} onChange={(event) => updateFilter("to", event.target.value)} className="min-h-11 rounded-lg border-input bg-background px-3 text-sm" /></div>
          </div>
        </section>

        <div className="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="নমুনা জমার তালিকা" className="min-w-0 rounded-2xl border border-border bg-surface p-3 md:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-xl font-bold">বার্তার তালিকা <span className="text-sm font-normal text-muted-foreground">({bn(visibleRows.length)})</span></h2><span className="text-sm text-muted-foreground">ঢাকা সময় · সর্বশেষ আগে</span></div>
            {notice && <p className="mb-3 rounded-lg bg-primary-tint p-3 text-sm text-primary" role="status">{notice}</p>}
            <div className="mb-4 flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => setNotice("প্রোটোটাইপে বাস্তব তথ্য নেই, তাই CSV রপ্তানি বন্ধ আছে।")} className="min-h-11 rounded-lg">CSV ডাউনলোড</Button>
              <Button type="button" variant="outline" onClick={() => setNotice("প্রোটোটাইপে বাস্তব তথ্য নেই, তাই Excel রপ্তানি বন্ধ আছে।")} className="min-h-11 rounded-lg">Excel / Google Sheet ডাউনলোড</Button>
            </div>
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">Google Sheet-এ খুলতে: Google Drive-এ .xlsx ফাইলটি আপলোড করে “Open with Google Sheets” চাপুন। প্রোটোটাইপে ডাউনলোড সক্রিয় নয়।</p>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead><tr className="border-b border-border text-muted-foreground"><th className="px-3 py-3 font-medium">তারিখ ও সময়</th><th className="px-3 py-3 font-medium">উৎস</th><th className="px-3 py-3 font-medium">নাম ও মোবাইল</th><th className="px-3 py-3 font-medium">ওয়ার্ড</th><th className="px-3 py-3 font-medium">বিষয় / ধরন</th><th className="px-3 py-3 font-medium">গুরুত্ব</th><th className="px-3 py-3 font-medium">অবস্থা</th></tr></thead>
                <tbody>{visibleRows.map((row) => <tr key={row.id} tabIndex={0} aria-label={`নমুনা বার্তার বিস্তারিত: ${row.name}, ওয়ার্ড ${row.ward}`} onClick={() => openDetail(row.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openDetail(row.id) } }} className={`cursor-pointer border-b border-border/70 transition hover:bg-primary-tint/50 focus-visible:outline-2 focus-visible:outline-ring ${!row.read ? "font-semibold" : ""}`}><td className="px-3 py-3">{dateText(row.date)}</td><td className="px-3 py-3">{row.source === "worker" ? "কর্মী" : "জনসাধারণ"}</td><td className="px-3 py-3">{row.name}<br /><span className="font-normal text-muted-foreground">{row.phone}</span></td><td className="px-3 py-3">{row.ward}</td><td className="px-3 py-3">{row.category}<br /><span className="font-normal text-muted-foreground">{row.kind}</span></td><td className="px-3 py-3"><span className={row.urgency === "জরুরি" ? "rounded-full bg-destructive/10 px-2 py-1 text-destructive" : "rounded-full bg-primary-tint px-2 py-1 text-primary"}>{row.urgency}</span></td><td className="px-3 py-3">{statusNames[row.status]}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 md:hidden">
              {visibleRows.map((row) => <button key={row.id} type="button" onClick={() => openDetail(row.id)} className={`flex min-h-11 flex-col gap-2 rounded-xl border border-border bg-background p-4 text-left focus-visible:outline-2 focus-visible:outline-ring ${!row.read ? "font-semibold" : ""}`}><span className="flex flex-wrap items-center justify-between gap-2"><span>{row.source === "worker" ? "কর্মী রিপোর্ট" : "জনসাধারণ"} · ওয়ার্ড {row.ward}</span><span className="text-sm text-muted-foreground">{dateText(row.date)}</span></span><span>{row.name} · {row.phone}</span><span>{row.category} · {row.kind}</span><span className="line-clamp-2 text-sm font-normal text-muted-foreground">{row.message}</span><span className="flex flex-wrap gap-2 text-sm"><span className={row.urgency === "জরুরি" ? "rounded-full bg-destructive/10 px-2 py-1 text-destructive" : "rounded-full bg-primary-tint px-2 py-1 text-primary"}>{row.urgency}</span><span className="rounded-full bg-soft-surface px-2 py-1 text-foreground">{statusNames[row.status]}</span></span></button>)}
              {visibleRows.length === 0 && <p className="rounded-xl bg-background p-5 text-center text-sm text-muted-foreground">এই ফিল্টারে কোনো নমুনা নেই।</p>}
            </div>
            {visibleRows.length === 0 && <p className="hidden py-8 text-center text-sm text-muted-foreground md:block">এই ফিল্টারে কোনো নমুনা নেই।</p>}
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm text-muted-foreground"><span>প্রতি পাতায় ২৫টি · নমুনা তালিকা</span><span>পৃষ্ঠা ১</span></div>
          </section>

          <aside className="rounded-2xl border border-border bg-surface p-5" aria-label="নমুনা বার্তার বিস্তারিত">
            {selected ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-primary">{selected.source === "worker" ? "কর্মী রিপোর্ট" : "জনসাধারণ"} · ওয়ার্ড {selected.ward}</p><h2 className="mt-1 font-serif text-xl font-bold">{selected.name}</h2></div><Button type="button" variant="outline" onClick={() => setSelectedId(null)} className="min-h-11 rounded-lg px-3">বন্ধ</Button></div>
                <dl className="grid grid-cols-2 gap-3 rounded-xl bg-background p-4 text-sm"><div><dt className="text-muted-foreground">মোবাইল</dt><dd className="font-medium">{selected.phone}</dd></div><div><dt className="text-muted-foreground">তারিখ</dt><dd className="font-medium">{dateText(selected.date)}</dd></div><div><dt className="text-muted-foreground">বিষয়</dt><dd className="font-medium">{selected.category}</dd></div><div><dt className="text-muted-foreground">ধরন</dt><dd className="font-medium">{selected.kind}</dd></div></dl>
                <div><h3 className="mb-2 text-sm font-semibold">বিস্তারিত</h3><p className="rounded-xl bg-background p-4 text-sm leading-relaxed">{selected.message}</p></div>
                <div className="flex flex-col gap-2"><Label htmlFor="demo-status">অবস্থা</Label><select id="demo-status" value={selected.status} onChange={(event) => updateSelected({ status: event.target.value as Status })} className={filterClass}><option value="new">নতুন</option><option value="in_progress">চলমান</option><option value="resolved">সমাধান হয়েছে</option></select></div>
                <div className="flex flex-col gap-2"><Label htmlFor="demo-note">ব্যক্তিগত অ্যাডমিন নোট · শুধু এই পর্দায়</Label><Textarea id="demo-note" rows={3} value={selected.note} onChange={(event) => updateSelected({ note: event.target.value })} className="min-h-24 rounded-lg border-input bg-background px-3 py-2 text-sm" /></div>
                <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled className="min-h-11 rounded-lg">কল করুন</Button><Button type="button" variant="outline" disabled className="min-h-11 rounded-lg">WhatsApp</Button><Button type="button" variant="destructive" onClick={() => { if (window.confirm("এই কাল্পনিক নমুনাটি তালিকা থেকে সরাবেন?")) { setRows((previous) => previous.filter((row) => row.id !== selected.id)); setSelectedId(null) } }} className="min-h-11 rounded-lg">নমুনা মুছুন</Button></div>
                <p className="text-xs leading-relaxed text-muted-foreground">অবস্থা ও নোটের পরিবর্তন কেবল এই ডেমো পৃষ্ঠায় থাকে; সার্ভারে সংরক্ষিত হয় না।</p>
              </div>
            ) : (
              <div className="flex min-h-48 flex-col justify-center gap-2 text-center"><h2 className="font-serif text-lg font-bold">একটি নমুনা বার্তা বেছে নিন</h2><p className="text-sm leading-relaxed text-muted-foreground">বিস্তারিত, অবস্থা ও নোটের প্রাক্‌দর্শন দেখতে তালিকা থেকে একটি সারি খুলুন।</p></div>
            )}
          </aside>
        </div>
      </div>
    </main>
  )
}
