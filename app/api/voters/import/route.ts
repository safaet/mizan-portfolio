import { NextResponse } from "next/server"

import { hasVoterAccess } from "@/lib/voter-auth"
import { clearVoterCache } from "@/lib/voters"

/**
 * Receives a voter roll from the upload page, a batch at a time.
 *
 * The browser parses the workbook and posts rows here in chunks, rather than
 * uploading the file for the server to parse. Two reasons: a serverless
 * function would risk its duration limit part-way through 25,766 rows, which
 * is the one failure that leaves a half-written table; and chunking is what
 * makes an honest progress bar possible.
 *
 * Every op requires the same session cookie as the rest of /voters. Writes
 * use the service key, because the tables deny anon and authenticated
 * outright.
 */

export const dynamic = "force-dynamic"
export const maxDuration = 60

const MAX_ROWS_PER_CALL = 1200

/**
 * Descriptive fields that are not in the workbook — they match
 * scripts/build-voter-data.mjs. Only used when the meta row does not exist
 * yet; a value already in the database is never overwritten.
 */
const DESCRIPTION = {
  union: "১০ নং ঘোপাল ইউনিয়ন",
  upazila: "ছাগলনাইয়া",
  district: "ফেনী",
  listLabel: "চূড়ান্ত ভোটার তালিকা",
  publishedAt: "2026-12-09",
}

function db() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  if (!url || !key) return null
  return { url: url.replace(/\/+$/, ""), key }
}

async function send(pathname: string, init: RequestInit & { prefer?: string } = {}) {
  const config = db()
  if (!config) throw new Error("ডেটাবেজের সংযোগ কনফিগার করা নেই।")
  const response = await fetch(`${config.url}/rest/v1${pathname}`, {
    ...init,
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
      Prefer: init.prefer ?? "return=minimal",
    },
    cache: "no-store",
  })
  if (!response.ok) {
    const detail = await response.text()
    // PostgREST echoes the offending row; keep it out of the browser.
    console.error(`voter import ${init.method ?? "GET"} ${pathname} -> ${response.status}`, detail)
    const hint = response.status === 404 ? "ডেটাবেজ টেবিল পাওয়া যায়নি — মাইগ্রেশন চালানো হয়েছে তো?" : null
    throw new Error(hint ?? `ডেটাবেজ ত্রুটি (${response.status})।`)
  }
  return response
}

/* ---------------------------------------------------------- validation --- */

const isInt = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi
const isText = (v: unknown) => v === null || (typeof v === "string" && v.length <= 300)

function cleanVoters(rows: unknown): Record<string, unknown>[] {
  if (!Array.isArray(rows)) throw new Error("rows must be an array")
  if (rows.length > MAX_ROWS_PER_CALL) throw new Error("ব্যাচ অনেক বড়।")
  return rows.map((raw, i) => {
    const r = raw as Record<string, unknown>
    if (!isInt(r.ward, 1, 99)) throw new Error(`সারি ${i + 1}: ওয়ার্ড নম্বর ভুল।`)
    if (!isInt(r.gender, 0, 1)) throw new Error(`সারি ${i + 1}: লিঙ্গ ভুল।`)
    if (!isInt(r.serial, 0, 1_000_000)) throw new Error(`সারি ${i + 1}: ক্রমিক নম্বর ভুল।`)
    if (typeof r.name !== "string" || r.name.length === 0) throw new Error(`সারি ${i + 1}: নাম নেই।`)
    for (const key of ["father", "mother", "occupation", "house", "village", "voter_no"]) {
      if (!isText(r[key] ?? null)) throw new Error(`সারি ${i + 1}: ${key} ভুল।`)
    }
    const birth = r.birth_date
    if (birth !== null && !(typeof birth === "string" && /^\d{4}-\d{2}-\d{2}$/.test(birth))) {
      throw new Error(`সারি ${i + 1}: জন্মতারিখ ভুল।`)
    }
    return {
      ward: r.ward,
      gender: r.gender,
      serial: r.serial,
      name: r.name.slice(0, 300),
      voter_no: typeof r.voter_no === "string" ? r.voter_no : "",
      father: r.father ?? null,
      mother: r.mother ?? null,
      occupation: r.occupation ?? null,
      birth_date: birth ?? null,
      house: r.house ?? null,
      village: r.village ?? null,
      page: isInt(r.page, 0, 100000) ? r.page : null,
    }
  })
}

/* --------------------------------------------------------------- route --- */

export async function POST(request: Request) {
  if (!(await hasVoterAccess())) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 })
  }
  if (!db()) {
    return NextResponse.json({ error: "ডেটাবেজের সংযোগ কনফিগার করা নেই।" }, { status: 503 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "অনুরোধ পড়া যায়নি।" }, { status: 400 })
  }

  try {
    switch (body.op) {
      /* Wipe a ward before its first batch, so a corrected list cannot leave
         rows behind whose serials no longer exist. */
      case "clear-ward": {
        if (!isInt(body.ward, 1, 99)) throw new Error("ওয়ার্ড নম্বর ভুল।")
        await send(`/voters?ward=eq.${body.ward}`, { method: "DELETE" })
        await send(`/voter_removals?ward=eq.${body.ward}`, { method: "DELETE" })
        clearVoterCache()
        return NextResponse.json({ ok: true })
      }

      case "voters": {
        const rows = cleanVoters(body.rows)
        if (rows.length > 0) {
          await send("/voters?on_conflict=ward,gender,serial", {
            method: "POST",
            body: JSON.stringify(rows),
            prefer: "resolution=merge-duplicates,return=minimal",
          })
        }
        clearVoterCache()
        return NextResponse.json({ ok: true, inserted: rows.length })
      }

      case "removals": {
        const raw = Array.isArray(body.rows) ? body.rows : []
        if (raw.length > MAX_ROWS_PER_CALL) throw new Error("ব্যাচ অনেক বড়।")
        const rows = raw.map((item) => {
          const r = item as Record<string, unknown>
          if (!isInt(r.ward, 1, 99) || !isInt(r.serial, 0, 1_000_000)) throw new Error("বাদ পড়া তালিকার সারি ভুল।")
          return {
            ward: r.ward,
            gender: typeof r.gender === "string" ? r.gender.slice(0, 50) : "",
            serial: r.serial,
            note: typeof r.note === "string" ? r.note.slice(0, 300) : "",
            page: isInt(r.page, 0, 100000) ? r.page : null,
          }
        })
        if (rows.length > 0) {
          await send("/voter_removals?on_conflict=ward,gender,serial", {
            method: "POST",
            body: JSON.stringify(rows),
            prefer: "resolution=merge-duplicates,return=minimal",
          })
        }
        clearVoterCache()
        return NextResponse.json({ ok: true, inserted: rows.length })
      }

      /* Merge this file's contribution into the single meta row: ward
         summaries by ward number, vocabularies by union. A ward upload must
         not wipe the other eight wards' metadata. */
      case "merge-meta": {
        const incoming = body.meta as
          | { wards?: unknown; occupations?: unknown; villages?: unknown }
          | undefined
        if (!incoming) throw new Error("মেটা ডেটা নেই।")

        const existing = await send("/voter_meta?id=eq.current&select=payload&limit=1", {
          method: "GET",
          prefer: "count=none",
        })
        const found = (await existing.json()) as { payload?: Record<string, unknown> }[]
        const current = found[0]?.payload ?? {}

        const wardMap = new Map<number, Record<string, unknown>>()
        for (const w of (current.wards as Record<string, unknown>[] | undefined) ?? []) {
          if (isInt(w.ward, 1, 99)) wardMap.set(w.ward as number, w)
        }
        for (const w of (incoming.wards as Record<string, unknown>[] | undefined) ?? []) {
          if (isInt(w.ward, 1, 99)) wardMap.set(w.ward as number, w)
        }
        const wards = [...wardMap.values()].sort((a, b) => (a.ward as number) - (b.ward as number))

        const mergeList = (a: unknown, b: unknown) => {
          const set = new Set<string>()
          for (const list of [a, b]) {
            if (Array.isArray(list)) for (const v of list) if (typeof v === "string" && v) set.add(v)
          }
          return [...set].sort((x, y) => x.localeCompare(y, "bn"))
        }

        // The explorer reads publishedAt to work out ages, and the heading
        // from the place names, so a first upload into an empty database has
        // to supply them. Anything already stored wins.
        const migrated = await send("/voter_removals?select=id&limit=1", {
          method: "GET",
          prefer: "count=exact",
        })
        const migratedCount = Number(migrated.headers.get("content-range")?.split("/")[1]) || 0

        const payload = {
          union: current.union ?? DESCRIPTION.union,
          upazila: current.upazila ?? DESCRIPTION.upazila,
          district: current.district ?? DESCRIPTION.district,
          listLabel: current.listLabel ?? DESCRIPTION.listLabel,
          publishedAt: current.publishedAt ?? DESCRIPTION.publishedAt,
          ...current,
          generatedAt: new Date().toISOString(),
          wards,
          occupations: mergeList(current.occupations, incoming.occupations),
          villages: mergeList(current.villages, incoming.villages),
          totals: {
            voters: wards.reduce((n, w) => n + (Number(w.total) || 0), 0),
            male: wards.reduce((n, w) => n + (Number(w.male) || 0), 0),
            female: wards.reduce((n, w) => n + (Number(w.female) || 0), 0),
            migrated: migratedCount,
          },
        }

        await send("/voter_meta?on_conflict=id", {
          method: "POST",
          body: JSON.stringify([{ id: "current", payload, updated_at: new Date().toISOString() }]),
          prefer: "resolution=merge-duplicates,return=minimal",
        })
        clearVoterCache()
        return NextResponse.json({ ok: true, wards: wards.length })
      }

      default:
        return NextResponse.json({ error: "অজানা অনুরোধ।" }, { status: 400 })
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "অজানা ত্রুটি।"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
