import "server-only"

import { readFile } from "node:fs/promises"
import path from "node:path"

import type { VoterIndex, WardData } from "@/lib/voter-types"

/**
 * Reads the JSON produced by scripts/build-voter-data.mjs.
 *
 * Two sources, tried in order:
 *   1. the private `voter-roll` Supabase Storage bucket, which is how the data
 *      reaches a deployed build (data/ is gitignored and the repo is public)
 *   2. data/voters/ on disk, for local development
 *
 * Both sit outside public/, so nothing is ever served as a static asset —
 * every byte goes through a route that checks the session cookie first.
 */

const DATA_DIR = path.join(process.cwd(), "data", "voters")
const BUCKET = "voter-roll"

export type { VoterRow, WardSummary, VoterIndex, WardData } from "@/lib/voter-types"

// Cached per server process: the files are generated ahead of time and never
// change at runtime, so re-reading and re-parsing them per request is waste.
const cache = new Map<string, Promise<unknown>>()

function storageConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  if (!url || !key) return null
  return { url: url.replace(/\/+$/, ""), key }
}

async function fetchFromBucket(file: string): Promise<string | null> {
  const storage = storageConfig()
  if (!storage) return null
  try {
    const response = await fetch(`${storage.url}/storage/v1/object/${BUCKET}/${file}`, {
      headers: {
        Authorization: `Bearer ${storage.key}`,
        apikey: storage.key,
      },
      cache: "no-store",
    })
    if (!response.ok) return null
    return await response.text()
  } catch {
    return null
  }
}

async function readFromDisk(file: string): Promise<string | null> {
  try {
    return await readFile(path.join(DATA_DIR, file), "utf8")
  } catch {
    return null
  }
}

function readJson<T>(file: string): Promise<T | null> {
  const cached = cache.get(file)
  if (cached) return cached as Promise<T | null>

  const load = (async (): Promise<T | null> => {
    const raw = (await fetchFromBucket(file)) ?? (await readFromDisk(file))
    if (raw === null) return null
    try {
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  })()

  cache.set(file, load)
  // A miss is not kept, so data uploaded to the bucket later is picked up
  // without restarting the server.
  void load.then((value) => {
    if (value === null && cache.get(file) === load) cache.delete(file)
  })
  return load
}

export async function getVoterIndex(): Promise<VoterIndex | null> {
  return readJson<VoterIndex>("index.json")
}

export async function getWard(ward: number): Promise<WardData | null> {
  if (!Number.isInteger(ward) || ward < 1 || ward > 99) return null
  return readJson<WardData>(`ward-${ward}.json`)
}

export async function voterDataExists(): Promise<boolean> {
  return (await getVoterIndex()) !== null
}
