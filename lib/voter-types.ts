/**
 * Shapes of the JSON in data/voters/, kept free of any Node import so client
 * components can type against them without pulling the file reader into the bundle.
 */

/** Positional row — see `fields` in each ward file, and scripts/build-voter-data.mjs. */
export type VoterRow = [
  serial: number,
  name: string,
  voterNo: string,
  father: string,
  mother: string,
  occupation: number,
  birthDate: string,
  house: string,
  village: number,
  gender: 0 | 1,
  page: number,
]

export type WardSummary = {
  ward: number
  areaNo: string
  area: string
  male: number
  female: number
  total: number
}

export type VoterIndex = {
  union: string
  upazila: string
  district: string
  listLabel: string
  publishedAt: string
  generatedAt: string
  totals: { voters: number; male: number; female: number; migrated: number }
  occupations: string[]
  villages: string[]
  wards: WardSummary[]
}

export type WardData = {
  ward: number
  areaNo: string
  area: string
  counts: { male: number; female: number; total: number }
  migrated: { gender: string; serial: number; note: string; page: number }[]
  fields: string[]
  rows: VoterRow[]
}
