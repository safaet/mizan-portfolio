import "server-only"

import { readFile } from "node:fs/promises"
import path from "node:path"

import type { VoterIndex, VoterRow, WardData } from "@/lib/voter-types"

/**
 * Reads the voter roll from Postgres (Supabase), falling back to the JSON in
 * data/voters/ for local development.
 *
 * The tables have RLS enabled with no policies, so these queries only return
 * anything because they are made with the service key — which exists solely on
 * the server. Nothing here is reachable from the browser, and nothing lives in
 * public/, so the roll is only ever served through a route that has already
 * checked the session cookie.
 *
 * A ward is still returned whole rather than filtered in SQL: the explorer
 * filters 4,646 rows in memory so search stays instant, which matters more
 * than bytes for users on rural mobile data. Rows arrive in the same
 * positional shape the client already expects (see voter-types).
 */

const DATA_DIR = path.join(process.cwd(), "data", "voters")

export type { VoterRow, WardSummary, VoterIndex, WardData } from "@/lib/voter-types"

type DbConfig = { url: string; key: string }

function dbConfig(): DbConfig | null {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  if (!url || !key) return null
  return { url: url.replace(/\/+$/, ""), key }
}

async function rest<T>(pathname: string): Promise<T | null> {
  const config = dbConfig()
  if (!config) return null
  try {
    const response = await fetch(`${config.url}/rest/v1${pathname}`, {
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
      },
      cache: "no-store",
    })
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}

async function readDiskJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(path.join(DATA_DIR, file), "utf8")) as T
  } catch {
    return null
  }
}

// Cached per server process. A miss is dropped so data imported later is
// picked up without a redeploy.
const cache = new Map<string, Promise<unknown>>()

function memo<T>(key: string, load: () => Promise<T | null>): Promise<T | null> {
  const cached = cache.get(key)
  if (cached) return cached as Promise<T | null>
  const pending = load()
  cache.set(key, pending)
  void pending.then((value) => {
    if (value === null && cache.get(key) === pending) cache.delete(key)
  })
  return pending
}

/* ---------------------------------------------------------------- index --- */

export async function getVoterIndex(): Promise<VoterIndex | null> {
  return memo("index", async () => {
    const rows = await rest<{ payload: VoterIndex }[]>("/voter_meta?id=eq.current&select=payload&limit=1")
    if (rows && rows.length > 0) return rows[0].payload
    return readDiskJson<VoterIndex>("index.json")
  })
}

/* ----------------------------------------------------------------- ward --- */

type VoterRecord = {
  serial: number
  name: string
  voter_no: string
  father: string | null
  mother: string | null
  occupation: string | null
  birth_date: string | null
  house: string | null
  village: string | null
  gender: 0 | 1
  page: number | null
}

type RemovalRecord = { gender: string; serial: number; note: string; page: number | null }

/** Supabase caps a response at 1000 rows by default, so page through. */
async function fetchAllVoters(ward: number): Promise<VoterRecord[] | null> {
  const all: VoterRecord[] = []
  const pageSize = 1000
  for (let offset = 0; ; offset += pageSize) {
    const batch = await rest<VoterRecord[]>(
      `/voters?ward=eq.${ward}` +
        `&select=serial,name,voter_no,father,mother,occupation,birth_date,house,village,gender,page` +
        `&order=gender.asc,serial.asc&offset=${offset}&limit=${pageSize}`
    )
    if (batch === null) return offset === 0 ? null : all
    all.push(...batch)
    if (batch.length < pageSize) return all
  }
}

export async function getWard(ward: number): Promise<WardData | null> {
  if (!Number.isInteger(ward) || ward < 1 || ward > 99) return null

  return memo(`ward-${ward}`, async () => {
    const index = await getVoterIndex()
    const summary = index?.wards.find((w) => w.ward === ward)

    const records = await fetchAllVoters(ward)
    if (records === null || records.length === 0) {
      return readDiskJson<WardData>(`ward-${ward}.json`)
    }

    // Interning keeps the payload the client downloads close to what the old
    // prebuilt JSON was: repeated occupation and village strings become indexes.
    const occupations = index?.occupations ?? []
    const villages = index?.villages ?? []
    const occupationIndex = new Map(occupations.map((value, i) => [value, i]))
    const villageIndex = new Map(villages.map((value, i) => [value, i]))

    const rows: VoterRow[] = records.map((r) => [
      r.serial,
      r.name,
      r.voter_no,
      r.father ?? "",
      r.mother ?? "",
      r.occupation ? (occupationIndex.get(r.occupation) ?? -1) : -1,
      r.birth_date ?? "",
      r.house ?? "",
      r.village ? (villageIndex.get(r.village) ?? -1) : -1,
      r.gender,
      r.page ?? 0,
    ])

    const removals =
      (await rest<RemovalRecord[]>(
        `/voter_removals?ward=eq.${ward}&select=gender,serial,note,page&order=gender.asc,serial.asc`
      )) ?? []

    return {
      ward,
      areaNo: summary?.areaNo ?? "",
      area: summary?.area ?? "",
      counts: {
        male: summary?.male ?? rows.filter((r) => r[9] === 0).length,
        female: summary?.female ?? rows.filter((r) => r[9] === 1).length,
        total: summary?.total ?? rows.length,
      },
      migrated: removals.map((m) => ({
        gender: m.gender,
        serial: m.serial,
        note: m.note,
        page: m.page ?? 0,
      })),
      fields: [
        "serial",
        "name",
        "voterNo",
        "father",
        "mother",
        "occupation",
        "birthDate",
        "house",
        "village",
        "gender",
        "page",
      ],
      rows,
    } satisfies WardData
  })
}

export async function voterDataExists(): Promise<boolean> {
  return (await getVoterIndex()) !== null
}

/**
 * Forgets everything cached above. Called after an import, otherwise this
 * process would keep serving the roll it read before the upload.
 */
export function clearVoterCache(): void {
  cache.clear()
}
