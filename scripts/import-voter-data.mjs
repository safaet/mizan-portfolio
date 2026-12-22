/**
 * Loads data/voters/*.json (built by scripts/build-voter-data.mjs) into the
 * Postgres tables created by supabase/migrations/20261222120000_voter_roll.sql.
 *
 *   node scripts/import-voter-data.mjs
 *
 * Reads SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY)
 * from the environment, falling back to .env.local / .env.development.local /
 * .env.
 *
 * The service key is required because the tables have RLS enabled with no
 * policies: nothing but service_role can read or write them. That is
 * deliberate — see the migration.
 *
 * Re-runnable: rows are upserted on (ward, gender, serial), and wards present
 * in the database but absent from this build are deleted, so a corrected roll
 * can be imported over the top of an old one.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const SOURCE_DIR = path.join(ROOT, "data", "voters")
const CHUNK = 1000

/* ------------------------------------------------------------------ env --- */

function loadEnv() {
  for (const file of [".env.local", ".env.development.local", ".env"]) {
    const full = path.join(ROOT, file)
    if (!existsSync(full)) continue
    for (const line of readFileSync(full, "utf8").split("\n")) {
      const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line)
      if (!match) continue
      const [, key, rawValue] = match
      if (process.env[key]) continue
      process.env[key] = rawValue.replace(/^["']|["']$/g, "")
    }
  }
}

function fail(message) {
  console.error(`\n${message}\n`)
  process.exit(1)
}

/* ------------------------------------------------------------------ api --- */

let BASE
let KEY

async function rest(pathname, init = {}) {
  const response = await fetch(`${BASE}/rest/v1${pathname}`, {
    ...init,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  })
  if (!response.ok) {
    const body = await response.text()
    fail(`${init.method ?? "GET"} ${pathname} -> ${response.status}\n${body}`)
  }
  return response
}

/* ----------------------------------------------------------------- main --- */

async function main() {
  loadEnv()
  BASE = process.env.SUPABASE_URL?.replace(/\/+$/, "")
  KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  if (!BASE || !KEY) {
    fail(
      "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) must be set.\n" +
        "Put them in .env.local, or run `npx vercel env pull .env.local`."
    )
  }

  if (!existsSync(path.join(SOURCE_DIR, "index.json"))) {
    fail("data/voters/index.json is missing. Run `node scripts/build-voter-data.mjs` first.")
  }

  const index = JSON.parse(readFileSync(path.join(SOURCE_DIR, "index.json"), "utf8"))
  const wardFiles = readdirSync(SOURCE_DIR)
    .filter((name) => /^ward-\d+\.json$/.test(name))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))

  if (wardFiles.length === 0) fail("No ward-*.json files in data/voters.")

  // Confirm the tables are there before shifting 25,000 rows at them.
  await rest("/voter_meta?select=id&limit=1").catch(() => {})

  let totalRows = 0
  let totalRemovals = 0
  const importedWards = []

  for (const file of wardFiles) {
    const ward = JSON.parse(readFileSync(path.join(SOURCE_DIR, file), "utf8"))
    importedWards.push(ward.ward)

    const rows = ward.rows.map((r) => ({
      ward: ward.ward,
      gender: r[9],
      serial: r[0],
      name: r[1],
      voter_no: r[2],
      father: r[3] || null,
      mother: r[4] || null,
      occupation: index.occupations[r[5]] ?? null,
      birth_date: r[6] || null,
      house: r[7] || null,
      village: index.villages[r[8]] ?? null,
      page: r[10] || null,
    }))

    for (let i = 0; i < rows.length; i += CHUNK) {
      await rest("/voters?on_conflict=ward,gender,serial", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify(rows.slice(i, i + CHUNK)),
      })
    }
    totalRows += rows.length

    const removals = (ward.migrated ?? []).map((m) => ({
      ward: ward.ward,
      gender: m.gender,
      serial: m.serial,
      note: m.note,
      page: m.page || null,
    }))
    if (removals.length > 0) {
      await rest("/voter_removals?on_conflict=ward,gender,serial", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify(removals),
      })
      totalRemovals += removals.length
    }

    console.log(`  ward ${ward.ward}: ${String(rows.length).padStart(5)} voters, ${removals.length} removals`)
  }

  // index.json minus the per-ward bulk: ward summaries, vocabularies, totals.
  await rest("/voter_meta?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ id: "current", payload: index, updated_at: new Date().toISOString() }]),
  })

  // Drop wards that no longer exist in the workbook.
  const wardList = `(${importedWards.join(",")})`
  await rest(`/voters?ward=not.in.${wardList}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  })
  await rest(`/voter_removals?ward=not.in.${wardList}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  })

  // Verify what actually landed rather than trusting the writes.
  const counted = await rest("/voters?select=id&limit=1", {
    headers: { Prefer: "count=exact", Range: "0-0" },
  })
  const serverCount = counted.headers.get("content-range")?.split("/")[1]

  console.log(`\nImported ${totalRows} voters and ${totalRemovals} removal notes.`)
  console.log(`Rows now in public.voters: ${serverCount ?? "unknown"}`)
  if (serverCount && Number(serverCount) !== totalRows) {
    console.warn(
      `\nWARNING: the table holds ${serverCount} rows but this build has ${totalRows}.\n` +
        "If an older import used different ward numbers, clear the table and run again."
    )
  }
}

main()
