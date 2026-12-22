import { readFile } from "node:fs/promises"
import path from "node:path"

import type { VoterIndex, WardData } from "@/lib/voter-types"

/**
 * Reads the JSON produced by scripts/build-voter-data.mjs.
 *
 * The files live in data/, outside public/, so they are never served as static
 * assets — every byte goes through a route that checks the session cookie first.
 */

const DATA_DIR = path.join(process.cwd(), "data", "voters")

export type { VoterRow, WardSummary, VoterIndex, WardData } from "@/lib/voter-types"

// Cached per server process: the files are generated ahead of time and never
// change at runtime, so re-reading and re-parsing them per request is waste.
const cache = new Map<string, unknown>()

async function readJson<T>(file: string): Promise<T | null> {
  const cached = cache.get(file)
  if (cached !== undefined) return cached as T
  try {
    const raw = await readFile(path.join(DATA_DIR, file), "utf8")
    const parsed = JSON.parse(raw) as T
    cache.set(file, parsed)
    return parsed
  } catch {
    return null
  }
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
