/**
 * Reads an Election Commission voter workbook in the browser.
 *
 * Parsing happens client-side on purpose: the master workbook holds 25,766
 * rows, and doing the work in a serverless function would risk hitting the
 * duration limit part-way through an import. Here the browser does the parse
 * and the rows go up in batches, so progress is real and an import cannot die
 * half-finished.
 *
 * An .xlsx is a zip of XML. Both readers below are hand-rolled against
 * DecompressionStream and plain string scanning, so the page pulls in no
 * spreadsheet library.
 */

export type ParsedVoter = {
  ward: number
  gender: 0 | 1
  serial: number
  name: string
  voter_no: string
  father: string | null
  mother: string | null
  occupation: string | null
  birth_date: string | null
  house: string | null
  village: string | null
  page: number | null
}

export type ParsedRemoval = {
  ward: number
  gender: string
  serial: number
  note: string
  page: number | null
}

export type ParsedWardSummary = {
  ward: number
  areaNo: string
  area: string
  male: number
  female: number
  total: number
}

export type ParsedWorkbook = {
  kind: "master" | "ward"
  voters: ParsedVoter[]
  removals: ParsedRemoval[]
  wards: ParsedWardSummary[]
  occupations: string[]
  villages: string[]
}

export class WorkbookError extends Error {}

/* ------------------------------------------------------------------ zip --- */

async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

/** Returns the zip's entries as text, keyed by path. */
async function readZip(buffer: ArrayBuffer): Promise<Map<string, string>> {
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)

  // End of central directory: scan back from the tail.
  let eocd = -1
  for (let i = view.byteLength - 22; i >= 0 && i > view.byteLength - 66000; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd === -1) throw new WorkbookError("এটি এক্সেল (.xlsx) ফাইল নয়।")

  const count = view.getUint16(eocd + 10, true)
  let p = view.getUint32(eocd + 16, true)
  const decoder = new TextDecoder("utf-8")
  const out = new Map<string, string>()

  for (let i = 0; i < count; i++) {
    if (view.getUint32(p, true) !== 0x02014b50) throw new WorkbookError("ফাইলটি ক্ষতিগ্রস্ত।")
    const method = view.getUint16(p + 10, true)
    const compressedSize = view.getUint32(p + 20, true)
    const nameLen = view.getUint16(p + 28, true)
    const extraLen = view.getUint16(p + 30, true)
    const commentLen = view.getUint16(p + 32, true)
    const localOffset = view.getUint32(p + 42, true)
    const name = decoder.decode(bytes.subarray(p + 46, p + 46 + nameLen))

    // Only the parts we need; a workbook carries themes and styles too.
    if (name === "xl/workbook.xml" || name === "xl/_rels/workbook.xml.rels" || name.startsWith("xl/worksheets/") || name === "xl/sharedStrings.xml") {
      const lhNameLen = view.getUint16(localOffset + 26, true)
      const lhExtraLen = view.getUint16(localOffset + 28, true)
      const start = localOffset + 30 + lhNameLen + lhExtraLen
      const raw = bytes.subarray(start, start + compressedSize)
      out.set(name, decoder.decode(method === 0 ? raw : await inflateRaw(raw)))
    }
    p += 46 + nameLen + extraLen + commentLen
  }
  return out
}

/* ------------------------------------------------------------------ xml --- */

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }

function decodeXml(text: string): string {
  if (!text.includes("&")) return text
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-z]+);/g, (whole, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole
    }
    return ENTITIES[body] ?? whole
  })
}

function columnIndex(ref: string): number {
  const letters = /^[A-Z]+/.exec(ref)?.[0] ?? "A"
  let n = 0
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64)
  return n - 1
}

function sharedStrings(xml: string | undefined): string[] {
  if (!xml) return []
  return [...xml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    [...m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((t) => decodeXml(t[1])).join("")
  )
}

function sheetRows(xml: string, strings: string[]): string[][] {
  const rows: string[][] = []
  const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>/g
  const cellRe = /<c\b([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g
  let rowMatch: RegExpExecArray | null
  while ((rowMatch = rowRe.exec(xml)) !== null) {
    const cells: string[] = []
    let max = -1
    let cellMatch: RegExpExecArray | null
    cellRe.lastIndex = 0
    while ((cellMatch = cellRe.exec(rowMatch[1])) !== null) {
      const attrs = cellMatch[1] ?? ""
      const body = cellMatch[2] ?? ""
      const ref = /\sr="([A-Z]+\d+)"/.exec(attrs)?.[1]
      const idx = ref ? columnIndex(ref) : max + 1
      const type = /\st="([^"]+)"/.exec(attrs)?.[1]
      let value: string
      if (type === "inlineStr") {
        value = [...body.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")
      } else {
        value = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? ""
        if (type === "s" && value !== "") value = strings[Number(value)] ?? ""
      }
      cells[idx] = decodeXml(value).trim()
      if (idx > max) max = idx
    }
    for (let i = 0; i <= max; i++) if (cells[i] === undefined) cells[i] = ""
    rows.push(cells)
  }
  return rows
}

async function workbookSheets(buffer: ArrayBuffer): Promise<Map<string, string[][]>> {
  const files = await readZip(buffer)
  const workbook = files.get("xl/workbook.xml")
  const rels = files.get("xl/_rels/workbook.xml.rels")
  if (!workbook || !rels) throw new WorkbookError("এক্সেল ফাইলের গঠন বোঝা যায়নি।")

  const targets = new Map<string, string>()
  for (const m of rels.matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = /\bId="([^"]+)"/.exec(m[1])?.[1]
    const target = /\bTarget="([^"]+)"/.exec(m[1])?.[1]
    if (id && target) targets.set(id, target)
  }

  const strings = sharedStrings(files.get("xl/sharedStrings.xml"))
  const sheets = new Map<string, string[][]>()
  for (const m of workbook.matchAll(/<sheet\b([^>]*)\/>/g)) {
    const name = decodeXml(/\sname="([^"]*)"/.exec(m[1])?.[1] ?? "")
    const rid = /\sr:id="([^"]+)"/.exec(m[1])?.[1] ?? ""
    const target = targets.get(rid) ?? ""
    const path = target.startsWith("/") ? target.slice(1) : "xl/" + target.replace(/^\.\//, "")
    const xml = files.get(path)
    if (xml) sheets.set(name, sheetRows(xml, strings))
  }
  return sheets
}

/* ----------------------------------------------------------------- dates --- */

/** Excel serial -> ISO. Excel treats 1900 as a leap year, so the epoch is 1899-12-30. */
function excelSerialToISO(serial: string): string | null {
  const n = Number(serial)
  if (!Number.isFinite(n) || n <= 0) return null
  const d = new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 86400000)
  const year = d.getUTCFullYear()
  if (Number.isNaN(d.getTime()) || year < 1900 || year > 2030) return null
  return `${year}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`
}

function splitAddress(address: string): { house: string | null; village: string | null } {
  const parts = address.split(",").map((s) => s.trim()).filter(Boolean)
  return { house: parts[0] ?? null, village: parts[1] ?? null }
}

/* ------------------------------------------------------------- extraction --- */

export async function parseVoterWorkbook(buffer: ArrayBuffer): Promise<ParsedWorkbook> {
  const sheets = await workbookSheets(buffer)
  if (sheets.has("All Voters")) return parseMaster(sheets)

  const maleSheet = [...sheets.keys()].find((n) => n.startsWith("Male"))
  const femaleSheet = [...sheets.keys()].find((n) => n.startsWith("Female"))
  if (maleSheet || femaleSheet) return parseWardWorkbook(sheets, maleSheet, femaleSheet)

  throw new WorkbookError('এই ফাইলে "All Voters" বা ওয়ার্ডভিত্তিক শিট পাওয়া যায়নি।')
}

function collect(values: (string | null)[], into: Set<string>) {
  for (const value of values) if (value) into.add(value)
}

function parseMaster(sheets: Map<string, string[][]>): ParsedWorkbook {
  const summary = (sheets.get("Area Summary") ?? [])
    .slice(1)
    .filter((r) => /^\d{4}$/.test(r[0] ?? "") && r[2] !== "" && Number.isFinite(Number(r[2])))

  const wards: ParsedWardSummary[] = summary.map((r) => ({
    ward: Number(r[2]),
    areaNo: r[0],
    area: r[1],
    male: Number(r[3]) || 0,
    female: Number(r[4]) || 0,
    total: Number(r[5]) || 0,
  }))
  const areaNoToWard = new Map(wards.map((w) => [w.areaNo, w.ward]))

  const occupations = new Set<string>()
  const villages = new Set<string>()
  const voters: ParsedVoter[] = []

  for (const r of (sheets.get("All Voters") ?? []).slice(1)) {
    const ward = Number(r[2])
    if (!r[0] || !r[5] || !Number.isFinite(ward)) continue
    const { house, village } = splitAddress(r[11] ?? "")
    voters.push({
      ward,
      gender: r[3] === "মহিলা" ? 1 : 0,
      serial: Number(r[4]) || 0,
      name: r[5],
      voter_no: r[6] ?? "",
      father: r[7] || null,
      mother: r[8] || null,
      occupation: r[9] || null,
      birth_date: excelSerialToISO(r[10] ?? ""),
      house,
      village,
      page: Number(r[12]) || null,
    })
    collect([r[9] || null], occupations)
    collect([village], villages)
  }

  const removals: ParsedRemoval[] = (sheets.get("Migrated-Removed") ?? [])
    .slice(1)
    .filter((r) => r[0] && areaNoToWard.has(r[0]))
    .map((r) => ({
      ward: areaNoToWard.get(r[0])!,
      gender: r[2] ?? "",
      serial: Number(r[3]) || 0,
      note: r[4] ?? "",
      page: Number(r[5]) || null,
    }))

  if (voters.length === 0) throw new WorkbookError('"All Voters" শিটে কোনো ভোটার পাওয়া যায়নি।')

  return { kind: "master", voters, removals, wards, occupations: [...occupations], villages: [...villages] }
}

/** Ward files carry their ward in the title row, e.g. "ওয়ার্ড 1 — দূর্গাপুর… (ভোটার এলাকা 0001) — …" */
function wardFromTitle(title: string): { ward: number; area: string; areaNo: string } | null {
  const m = /ওয়ার্ড\s*(\d+)\s*—\s*(.+?)\s*\(ভোটার এলাকা\s*(\d+)\)/.exec(title)
  if (!m) return null
  return { ward: Number(m[1]), area: m[2].trim(), areaNo: m[3] }
}

function parseWardWorkbook(
  sheets: Map<string, string[][]>,
  maleSheet: string | undefined,
  femaleSheet: string | undefined
): ParsedWorkbook {
  const occupations = new Set<string>()
  const villages = new Set<string>()
  const voters: ParsedVoter[] = []
  let meta: { ward: number; area: string; areaNo: string } | null = null
  let male = 0
  let female = 0

  for (const [sheetName, gender] of [
    [maleSheet, 0],
    [femaleSheet, 1],
  ] as const) {
    if (!sheetName) continue
    const rows = sheets.get(sheetName) ?? []
    const title = rows[0]?.[0] ?? ""
    meta ??= wardFromTitle(title)
    if (!meta) throw new WorkbookError("শিটের শিরোনাম থেকে ওয়ার্ড নম্বর বোঝা যায়নি।")

    for (const r of rows.slice(3)) {
      if (!r[0] || !r[1]) continue
      const { house, village } = splitAddress(r[7] ?? "")
      voters.push({
        ward: meta.ward,
        gender,
        serial: Number(r[0]) || 0,
        name: r[1],
        voter_no: r[2] ?? "",
        father: r[3] || null,
        mother: r[4] || null,
        occupation: r[5] || null,
        birth_date: excelSerialToISO(r[6] ?? ""),
        house,
        village,
        page: Number(r[8]) || null,
      })
      collect([r[5] || null], occupations)
      collect([village], villages)
      if (gender === 0) male++
      else female++
    }
  }

  if (!meta || voters.length === 0) throw new WorkbookError("এই ফাইলে কোনো ভোটার পাওয়া যায়নি।")

  return {
    kind: "ward",
    voters,
    removals: [],
    wards: [{ ward: meta.ward, areaNo: meta.areaNo, area: meta.area, male, female, total: male + female }],
    occupations: [...occupations],
    villages: [...villages],
  }
}
