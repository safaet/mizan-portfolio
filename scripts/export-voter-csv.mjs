/**
 * Turns data/voters/*.json into CSV files you can import by hand in the
 * Supabase dashboard (Table Editor → Insert → Import data from CSV), for when
 * running scripts/import-voter-data.mjs is not convenient.
 *
 *   node scripts/export-voter-csv.mjs [outputDir]
 *
 * Default output is ../voter-import, deliberately OUTSIDE this repository:
 * the files hold the personal data of ~25,000 people and this repo is public,
 * so they must never sit anywhere git can pick them up.
 *
 * Writes:
 *   voters.csv         -> public.voters
 *   voter_removals.csv -> public.voter_removals
 *   voter_meta.sql     -> public.voter_meta  (one jsonb row; paste into SQL Editor)
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const SOURCE_DIR = path.join(ROOT, "data", "voters")
const OUT_DIR = path.resolve(process.argv[2] ?? path.join(ROOT, "..", "voter-import"))

/** RFC 4180: quote everything, double any embedded quote. Addresses contain commas. */
function csvCell(value) {
  if (value === null || value === undefined || value === "") return ""
  return `"${String(value).replace(/"/g, '""')}"`
}

function csv(header, rows) {
  const lines = [header.join(",")]
  for (const row of rows) lines.push(row.map(csvCell).join(","))
  // BOM so Excel and Numbers read the Bengali correctly if anyone opens these
  return "﻿" + lines.join("\r\n") + "\r\n"
}

function main() {
  if (!existsSync(path.join(SOURCE_DIR, "index.json"))) {
    console.error("data/voters/index.json is missing. Run `node scripts/build-voter-data.mjs` first.")
    process.exit(1)
  }

  if (OUT_DIR.startsWith(ROOT + path.sep)) {
    console.error(`Refusing to write inside the repository (${OUT_DIR}).`)
    console.error("These files hold personal data and this repository is public.")
    process.exit(1)
  }

  const index = JSON.parse(readFileSync(path.join(SOURCE_DIR, "index.json"), "utf8"))
  const wardFiles = readdirSync(SOURCE_DIR)
    .filter((name) => /^ward-\d+\.json$/.test(name))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))

  const voters = []
  const removals = []

  for (const file of wardFiles) {
    const ward = JSON.parse(readFileSync(path.join(SOURCE_DIR, file), "utf8"))
    for (const r of ward.rows) {
      voters.push([
        ward.ward,
        r[9],
        r[0],
        r[1],
        r[2],
        r[3],
        r[4],
        index.occupations[r[5]] ?? "",
        r[6],
        r[7],
        index.villages[r[8]] ?? "",
        r[10],
      ])
    }
    for (const m of ward.migrated ?? []) {
      removals.push([ward.ward, m.gender, m.serial, m.note, m.page])
    }
  }

  mkdirSync(OUT_DIR, { recursive: true })

  writeFileSync(
    path.join(OUT_DIR, "voters.csv"),
    csv(
      [
        "ward",
        "gender",
        "serial",
        "name",
        "voter_no",
        "father",
        "mother",
        "occupation",
        "birth_date",
        "house",
        "village",
        "page",
      ],
      voters
    )
  )

  writeFileSync(
    path.join(OUT_DIR, "voter_removals.csv"),
    csv(["ward", "gender", "serial", "note", "page"], removals)
  )

  // voter_meta is a single jsonb row, which CSV import handles badly — emit SQL.
  const payload = JSON.stringify(index).replace(/'/g, "''")
  writeFileSync(
    path.join(OUT_DIR, "voter_meta.sql"),
    `-- Paste into Supabase → SQL Editor and run.\n` +
      `insert into public.voter_meta (id, payload, updated_at)\n` +
      `values ('current', '${payload}'::jsonb, now())\n` +
      `on conflict (id) do update set payload = excluded.payload, updated_at = now();\n`
  )

  const kb = (name) => Math.round(readFileSync(path.join(OUT_DIR, name)).length / 1024)
  console.log(`Wrote to ${OUT_DIR}`)
  console.log(`  voters.csv          ${String(voters.length).padStart(6)} rows  ${kb("voters.csv")} KB`)
  console.log(`  voter_removals.csv  ${String(removals.length).padStart(6)} rows  ${kb("voter_removals.csv")} KB`)
  console.log(`  voter_meta.sql           1 row   ${kb("voter_meta.sql")} KB`)
  console.log(`\nThis folder is outside the repository on purpose. Delete it once imported.`)
}

main()
