/**
 * Converts the Election Commission voter workbook in docs/ into the compact
 * JSON the voter explorer reads at runtime.
 *
 *   node scripts/build-voter-data.mjs
 *
 * Input  : docs/Ghopal Voter List 2026.xlsx   (sheets: Area Summary, All Voters, Migrated-Removed)
 * Output : data/voters/index.json  +  data/voters/ward-<n>.json
 *
 * Both directories are gitignored on purpose: this is personal data for ~25,000
 * private individuals and the repository is public. Nothing here may be committed.
 *
 * An .xlsx is a zip of XML parts, so the zip and XML readers below are hand
 * rolled to keep the project's dependency list unchanged.
 */
import { inflateRawSync } from "node:zlib"
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const SOURCE = path.join(ROOT, "docs", "Ghopal Voter List 2026.xlsx")
const OUT_DIR = path.join(ROOT, "data", "voters")

/* ---------------------------------------------------------------- zip ---- */

function readZip(buffer) {
  // Locate the End Of Central Directory record by scanning back from the tail.
  let eocd = -1
  for (let i = buffer.length - 22; i >= 0 && i > buffer.length - 66000; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd === -1) throw new Error("Not a zip file: no end-of-central-directory record")

  const entryCount = buffer.readUInt16LE(eocd + 10)
  let p = buffer.readUInt32LE(eocd + 16)
  if (p === 0xffffffff) throw new Error("ZIP64 archives are not supported by this reader")

  const files = new Map()
  for (let i = 0; i < entryCount; i++) {
    if (buffer.readUInt32LE(p) !== 0x02014b50) throw new Error("Corrupt central directory")
    const method = buffer.readUInt16LE(p + 10)
    const compressedSize = buffer.readUInt32LE(p + 20)
    const nameLen = buffer.readUInt16LE(p + 28)
    const extraLen = buffer.readUInt16LE(p + 30)
    const commentLen = buffer.readUInt16LE(p + 32)
    const localOffset = buffer.readUInt32LE(p + 42)
    const name = buffer.toString("utf8", p + 46, p + 46 + nameLen)

    // The local header repeats the name and carries its own extra field length.
    const lhNameLen = buffer.readUInt16LE(localOffset + 26)
    const lhExtraLen = buffer.readUInt16LE(localOffset + 28)
    const start = localOffset + 30 + lhNameLen + lhExtraLen
    const raw = buffer.subarray(start, start + compressedSize)

    files.set(name, method === 0 ? raw : inflateRawSync(raw))
    p += 46 + nameLen + extraLen + commentLen
  }
  return files
}

/* ---------------------------------------------------------------- xml ---- */

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }

function decodeXml(text) {
  if (!text.includes("&")) return text
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-z]+);/g, (whole, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole
    }
    return ENTITIES[body] ?? whole
  })
}

function columnIndex(ref) {
  const letters = /^[A-Z]+/.exec(ref)?.[0] ?? "A"
  let n = 0
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64)
  return n - 1
}

/** Yields each <row> as a dense array of cell strings. */
function* sheetRows(xml) {
  const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>|<row\b[^>]*\/>/g
  const cellRe = /<c\b([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g
  let rowMatch
  while ((rowMatch = rowRe.exec(xml)) !== null) {
    const inner = rowMatch[1]
    if (!inner) {
      yield []
      continue
    }
    const cells = []
    let max = -1
    let cellMatch
    while ((cellMatch = cellRe.exec(inner)) !== null) {
      const attrs = cellMatch[1] ?? ""
      const body = cellMatch[2] ?? ""
      const ref = /\sr="([A-Z]+\d+)"/.exec(attrs)?.[1] ?? ""
      const idx = ref ? columnIndex(ref) : max + 1
      const isInline = /\st="inlineStr"/.test(attrs)
      let value = ""
      if (isInline) {
        // text may be split across runs
        value = [...body.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join("")
      } else {
        value = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? ""
      }
      cells[idx] = decodeXml(value).trim()
      if (idx > max) max = idx
    }
    for (let i = 0; i <= max; i++) if (cells[i] === undefined) cells[i] = ""
    yield cells
  }
}

function sheetPaths(files) {
  const workbook = files.get("xl/workbook.xml").toString("utf8")
  const rels = files.get("xl/_rels/workbook.xml.rels").toString("utf8")
  // Attribute order is not guaranteed (this workbook writes Target before Id),
  // so pull each attribute out of the tag independently.
  const relTargets = new Map()
  for (const m of rels.matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = /\bId="([^"]+)"/.exec(m[1])?.[1]
    const target = /\bTarget="([^"]+)"/.exec(m[1])?.[1]
    if (id && target) relTargets.set(id, target)
  }
  const out = new Map()
  for (const m of workbook.matchAll(/<sheet\b([^>]*)\/>/g)) {
    const attrs = m[1]
    const name = decodeXml(/\sname="([^"]*)"/.exec(attrs)?.[1] ?? "")
    const rid = /\sr:id="([^"]+)"/.exec(attrs)?.[1] ?? ""
    const target = relTargets.get(rid) ?? ""
    out.set(name, target.startsWith("/") ? target.slice(1) : "xl/" + target.replace(/^\.\//, ""))
  }
  return out
}

/* --------------------------------------------------------------- dates --- */

/**
 * Excel serial -> ISO date. Excel wrongly treats 1900 as a leap year, so the
 * epoch that makes every real date line up is 1899-12-30.
 */
function excelSerialToISO(serial) {
  const n = Number(serial)
  if (!Number.isFinite(n) || n <= 0) return ""
  const ms = Date.UTC(1899, 11, 30) + Math.round(n) * 86400000
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) return ""
  const year = d.getUTCFullYear()
  if (year < 1900 || year > 2030) return ""
  return `${year}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`
}

/* ---------------------------------------------------------------- main --- */

function main() {
  let buffer
  try {
    buffer = readFileSync(SOURCE)
  } catch {
    console.error(`Cannot read ${path.relative(ROOT, SOURCE)}.`)
    console.error("Put the Election Commission workbook in docs/ and run this again.")
    process.exit(1)
  }

  const files = readZip(buffer)
  const paths = sheetPaths(files)
  const read = (sheet) => {
    const part = paths.get(sheet)
    if (!part || !files.has(part)) throw new Error(`Sheet "${sheet}" missing from workbook`)
    return [...sheetRows(files.get(part).toString("utf8"))]
  }

  // --- Area Summary -> ward metadata
  // The sheet ends with a "Total" row and a free-text footnote; keep only rows
  // whose Area No is a real 4-digit code and whose Ward is numeric.
  const summary = read("Area Summary")
    .slice(1)
    .filter((r) => /^\d{4}$/.test(r[0] ?? "") && Number.isFinite(Number(r[2])) && r[2] !== "")
  const wards = summary.map((r) => ({
    ward: Number(r[2]),
    areaNo: r[0],
    area: r[1],
    male: Number(r[3]) || 0,
    female: Number(r[4]) || 0,
    total: Number(r[5]) || 0,
    migrated: Number(r[10]) || 0,
  }))

  // --- Migrated / removed notes, grouped by ward via areaNo
  const areaNoToWard = new Map(wards.map((w) => [w.areaNo, w.ward]))
  const migrated = read("Migrated-Removed").slice(1).filter((r) => r[0])

  // --- All Voters
  const voterRows = read("All Voters").slice(1).filter((r) => r[0] && r[5])

  const occupations = []
  const occupationIndex = new Map()
  const villages = []
  const villageIndex = new Map()
  const intern = (list, map, value) => {
    if (!value) return -1
    let i = map.get(value)
    if (i === undefined) {
      i = list.length
      list.push(value)
      map.set(value, i)
    }
    return i
  }

  const byWard = new Map()
  for (const r of voterRows) {
    const ward = Number(r[2])
    if (!Number.isFinite(ward)) continue
    const address = r[11] ?? ""
    const parts = address.split(",").map((s) => s.trim()).filter(Boolean)
    const house = parts[0] ?? ""
    const village = parts[1] ?? ""
    const row = [
      Number(r[4]) || 0, // serial within ward+gender
      r[5], // name
      r[6], // voter no
      r[7], // father
      r[8], // mother
      intern(occupations, occupationIndex, r[9]),
      excelSerialToISO(r[10]),
      house,
      intern(villages, villageIndex, village),
      r[3] === "মহিলা" ? 1 : 0, // gender: 0 male, 1 female
      Number(r[12]) || 0, // pdf page
    ]
    if (!byWard.has(ward)) byWard.set(ward, [])
    byWard.get(ward).push(row)
  }

  mkdirSync(OUT_DIR, { recursive: true })

  // Drop ward files from an earlier run: if the workbook's wards change, a
  // stale ward-N.json would otherwise linger and confuse anyone reading the
  // folder.
  const keep = new Set(["index.json", ...wards.map((w) => `ward-${w.ward}.json`)])
  for (const file of readdirSync(OUT_DIR)) {
    if (file.endsWith(".json") && !keep.has(file)) {
      unlinkSync(path.join(OUT_DIR, file))
      console.log(`  removed stale ${file}`)
    }
  }

  let written = 0
  const wardFiles = []
  for (const meta of wards) {
    const rows = byWard.get(meta.ward) ?? []
    rows.sort((a, b) => a[9] - b[9] || a[0] - b[0])
    const payload = {
      ward: meta.ward,
      areaNo: meta.areaNo,
      area: meta.area,
      counts: { male: meta.male, female: meta.female, total: meta.total },
      migrated: migrated
        .filter((r) => areaNoToWard.get(r[0]) === meta.ward)
        .map((r) => ({ gender: r[2], serial: Number(r[3]) || 0, note: r[4], page: Number(r[5]) || 0 })),
      fields: ["serial", "name", "voterNo", "father", "mother", "occupation", "birthDate", "house", "village", "gender", "page"],
      rows,
    }
    const file = path.join(OUT_DIR, `ward-${meta.ward}.json`)
    writeFileSync(file, JSON.stringify(payload))
    const bytes = readFileSync(file).length
    wardFiles.push({ ward: meta.ward, rows: rows.length, kb: Math.round(bytes / 1024) })
    written += rows.length
  }

  const index = {
    union: "১০ নং ঘোপাল ইউনিয়ন",
    upazila: "ছাগলনাইয়া",
    district: "ফেনী",
    listLabel: "চূড়ান্ত ভোটার তালিকা",
    publishedAt: "2026-12-09",
    generatedAt: new Date().toISOString(),
    totals: {
      voters: written,
      male: wards.reduce((n, w) => n + w.male, 0),
      female: wards.reduce((n, w) => n + w.female, 0),
      migrated: migrated.length,
    },
    occupations,
    villages,
    wards: wards.map((w) => ({ ward: w.ward, areaNo: w.areaNo, area: w.area, male: w.male, female: w.female, total: w.total })),
  }
  writeFileSync(path.join(OUT_DIR, "index.json"), JSON.stringify(index))

  console.log(`Wrote ${written} voters to ${path.relative(ROOT, OUT_DIR)}`)
  console.log(`  occupations: ${occupations.length}   villages: ${villages.length}   migrated notes: ${migrated.length}`)
  for (const f of wardFiles) console.log(`  ward ${f.ward}: ${String(f.rows).padStart(5)} rows  ${String(f.kb).padStart(4)} KB`)

  const expected = wards.reduce((n, w) => n + w.total, 0)
  if (written !== expected) {
    console.warn(`\nWARNING: extracted ${written} rows but the Area Summary totals ${expected}.`)
  } else {
    console.log(`\nRow count matches the workbook's own Area Summary total (${expected}).`)
  }
}

main()
