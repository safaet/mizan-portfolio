/**
 * Pushes data/voters/*.json (built by scripts/build-voter-data.mjs) into the
 * private `voter-roll` bucket in Supabase Storage.
 *
 *   node scripts/upload-voter-data.mjs
 *
 * The JSON cannot travel with the repository — it holds the names, parents,
 * dates of birth and addresses of ~25,000 people, and this repo is public — so
 * the deployed site reads it from this bucket instead (see lib/voters.ts).
 *
 * Reads SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY)
 * from the environment, falling back to .env.local / .env.development.local /
 * .env. The bucket is created on first run and is never public.
 */
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const SOURCE_DIR = path.join(ROOT, "data", "voters")
const BUCKET = "voter-roll"

function loadEnv() {
  for (const file of [".env.local", ".env.development.local", ".env"]) {
    let text
    try {
      text = readFileSync(path.join(ROOT, file), "utf8")
    } catch {
      continue
    }
    for (const line of text.split(/\r?\n/)) {
      const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line)
      if (!match) continue
      const [, key, raw] = match
      if (process.env[key] !== undefined) continue
      let value = raw.trim()
      if (value.startsWith('"') && value.endsWith('"')) {
        try {
          value = JSON.parse(value)
        } catch {
          value = value.slice(1, -1)
        }
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1)
      }
      process.env[key] = value
    }
  }
}

function fail(message) {
  console.error(message)
  process.exit(1)
}

async function main() {
  loadEnv()

  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "")
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  if (!url || !key) {
    fail("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) must be set.")
  }

  const api = async (pathname, init = {}) => {
    const response = await fetch(`${url}/storage/v1${pathname}`, {
      ...init,
      headers: { Authorization: `Bearer ${key}`, apikey: key, ...(init.headers ?? {}) },
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => "")
      throw new Error(`${init.method ?? "GET"} ${pathname} failed (${response.status}) ${detail.slice(0, 200)}`)
    }
    return response
  }

  // --- local files
  let names
  try {
    names = readdirSync(SOURCE_DIR).filter((name) => /^(index|ward-\d+)\.json$/.test(name))
  } catch {
    fail("data/voters/ does not exist. Run `node scripts/build-voter-data.mjs` first.")
  }
  if (!names.includes("index.json")) {
    fail("data/voters/index.json is missing. Run `node scripts/build-voter-data.mjs` first.")
  }

  const files = names.map((name) => {
    const body = readFileSync(path.join(SOURCE_DIR, name), "utf8")
    try {
      JSON.parse(body)
    } catch {
      fail(`data/voters/${name} is not valid JSON. Re-run \`node scripts/build-voter-data.mjs\`.`)
    }
    return { name, body }
  })
  // The index goes last, so the site never lists wards whose files are not there yet.
  files.sort((a, b) => Number(a.name === "index.json") - Number(b.name === "index.json"))

  // --- bucket
  const buckets = await (await api("/bucket")).json()
  const existing = Array.isArray(buckets) ? buckets.find((bucket) => bucket.id === BUCKET) : undefined
  if (existing?.public) {
    fail(`Bucket "${BUCKET}" is public. Refusing to upload personal data to a public bucket.`)
  }
  if (!existing) {
    await api("/bucket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }),
    })
    console.log(`Created private bucket ${BUCKET}`)
  }

  // --- upload
  let bytes = 0
  for (const file of files) {
    await api(`/object/${BUCKET}/${encodeURIComponent(file.name)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-upsert": "true" },
      body: file.body,
    })
    bytes += Buffer.byteLength(file.body)
    console.log(`  uploaded ${file.name} (${Math.round(Buffer.byteLength(file.body) / 1024)} KB)`)
  }

  // --- drop JSON files from an earlier upload that are not part of this build
  const stored = await (
    await api(`/object/list/${BUCKET}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prefix: "", limit: 1000, offset: 0 }),
    })
  ).json()
  const keep = new Set(names)
  const stale = (Array.isArray(stored) ? stored : [])
    .map((entry) => entry.name)
    .filter((name) => typeof name === "string" && name.endsWith(".json") && !keep.has(name))
  if (stale.length > 0) {
    await api(`/object/${BUCKET}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: stale }),
    })
    console.log(`  removed ${stale.length} stale file(s): ${stale.join(", ")}`)
  }

  console.log(`Synced ${files.length} files (${Math.round(bytes / 1024)} KB) to the private ${BUCKET} bucket.`)
}

main().catch((error) => fail(error.message))
