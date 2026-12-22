/**
 * Moves the campaign's media assets out of public/ and into Supabase.
 *
 *   node scripts/sync-campaign-media.mjs
 *
 * - Creates the public.campaign_media table (public read, server-only writes)
 * - Creates the public "campaign-media" Storage bucket
 * - Uploads public/candidate.jpg once if it is still present
 *
 * Safe to re-run: every step is idempotent. Reads credentials from the
 * environment (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
 * POSTGRES_URL_NON_POOLING / POSTGRES_URL).
 */
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import pg from "pg"
import { createClient } from "@supabase/supabase-js"

const ROOT = path.resolve(import.meta.dirname, "..")
const BUCKET = "campaign-media"
const LEGACY_FILES = {
  candidate_photo: {
    source: path.join(ROOT, "public", "candidate.jpg"),
    storagePath: "candidate-photo.jpg",
    contentType: "image/jpeg",
    alt: "মোঃ মিজানুর রহমান",
    width: 920,
    height: 1150,
  },
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY
const DATABASE_URL =
  process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL ?? process.env.POSTGRES_PRISMA_URL

if (!SUPABASE_URL || !SERVICE_KEY || !DATABASE_URL) {
  throw new Error(
    "Missing Supabase credentials: need NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and POSTGRES_URL_NON_POOLING/POSTGRES_URL",
  )
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })

/* ---------------------------------------------------------------- schema ---- */

const databaseUrl = new URL(DATABASE_URL)
databaseUrl.searchParams.delete("sslmode")
const client = new pg.Client({
  connectionString: databaseUrl.toString(),
  ssl: { rejectUnauthorized: false },
})
await client.connect()
try {
  await client.query("begin")
  await client.query(`
    create table if not exists public.campaign_media (
      slot text primary key,
      storage_path text not null,
      alt text not null default '',
      content_type text not null,
      width integer,
      height integer,
      updated_at timestamptz not null default now()
    )
  `)
  await client.query("alter table public.campaign_media enable row level security")
  await client.query("revoke all on public.campaign_media from anon, authenticated")
  await client.query("grant select on public.campaign_media to anon, authenticated")
  await client.query("drop policy if exists campaign_media_public_read on public.campaign_media")
  await client.query(`
    create policy campaign_media_public_read on public.campaign_media
      for select to anon, authenticated using (true)
  `)
  await client.query("commit")
} catch (error) {
  await client.query("rollback")
  throw error
}

/* --------------------------------------------------------------- storage ---- */

const { data: buckets, error: bucketListError } = await admin.storage.listBuckets()
if (bucketListError) throw bucketListError

if (!buckets.some((bucket) => bucket.name === BUCKET)) {
  const { error } = await admin.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: "5MB",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
  })
  if (error) throw error
  console.log(`created bucket ${BUCKET}`)
}

for (const [slot, asset] of Object.entries(LEGACY_FILES)) {
  let body
  if (existsSync(asset.source)) {
    body = readFileSync(asset.source)
  } else {
    // Already migrated: confirm the object is still in Storage before recording it.
    const { data: existing, error: existsError } = await admin.storage
      .from(BUCKET)
      .download(asset.storagePath)
    if (existsError || !existing) {
      throw new Error(`Neither ${asset.source} nor Storage object ${asset.storagePath} exists`)
    }
    console.log(`${slot}: already uploaded, skipping upload`)
  }

  if (body) {
    const { error } = await admin.storage.from(BUCKET).upload(asset.storagePath, body, {
      contentType: asset.contentType,
      upsert: true,
      cacheControl: "31536000",
    })
    if (error) throw error
    console.log(`${slot}: uploaded ${asset.storagePath}`)
  }

  await client.query(
    `insert into public.campaign_media (slot, storage_path, alt, content_type, width, height)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (slot) do update set
       storage_path = excluded.storage_path,
       alt = excluded.alt,
       content_type = excluded.content_type,
       width = excluded.width,
       height = excluded.height,
       updated_at = now()`,
    [slot, asset.storagePath, asset.alt, asset.contentType, asset.width, asset.height],
  )

  const { data } = admin.storage.from(BUCKET).getPublicUrl(asset.storagePath)
  console.log(`${slot}: ${data.publicUrl}`)
}

await client.end()
