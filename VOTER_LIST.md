# ভোটার তালিকা — the password-gated voter roll at `/voters`

This page lets the candidate and the campaign team search the Election Commission
voter roll for ১০ নং ঘোপাল ইউনিয়ন: 25,766 voters across 9 wards.

It holds the names, parents' names, dates of birth, occupations and addresses of
25,766 private individuals. Treat it accordingly — the notes about what must not
be committed are not boilerplate.

---

## 1. Generate the data

Put the Election Commission workbooks in `docs/` (they are not in git), then:

```bash
node scripts/build-voter-data.mjs
```

It reads `docs/Ghopal Voter List 2026.xlsx` and writes `data/voters/`:

| File | Contents |
| --- | --- |
| `index.json` | ward list, totals, the 65 occupations, the 353 village names |
| `ward-1.json` … `ward-9.json` | one file per ward, ~370–985 KB each |

The script checks its own output against the `Area Summary` sheet in the
workbook and prints a warning if the row count disagrees. The reader is written
against the zip and XML directly, so no extra npm dependency is needed, and it
re-runs safely whenever the Commission publishes a correction.

## 2. Load the data into Supabase

`data/` is gitignored and this repository is public, so the deployed site
reads the roll from Postgres instead.

Apply the migration once — Supabase → SQL Editor, or the Supabase MCP:

```
supabase/migrations/20261222120000_voter_roll.sql
```

It creates three tables and, importantly, enables **row-level security with no
policies** on all of them. This project has a public anon key; without RLS a
`voters` table would be readable by anyone through the REST endpoint. Only
`service_role`, which bypasses RLS, can read these.

| table | holds |
| --- | --- |
| `voters` | one row per voter, unique on `(ward, gender, serial)` |
| `voter_removals` | the মাইগ্রেট / বাদ পড়া notes |
| `voter_meta` | ward summaries, occupation and village vocabularies, totals (one jsonb row) |

Then import:

```bash
node scripts/import-voter-data.mjs   # or: pnpm voters:import
```

It upserts on `(ward, gender, serial)`, deletes wards no longer in the build,
and prints the server's own row count so a partial import is visible. Re-run it
whenever the workbook changes — it is idempotent.

At runtime `lib/voters.ts` queries the tables with the service key, paging past
PostgREST's 1000-row cap, and falls back to `data/voters/` when `SUPABASE_URL`
is unset, which is what makes local development work with no database at all.

A ward is still fetched whole rather than filtered in SQL: the explorer filters
4,646 rows in memory so search stays instant, which matters more than bytes for
users on rural mobile data. The trigram indexes are there for the day that
changes.

## 2b. Or upload from the browser

Once the tables exist, the roll can be replaced without a terminal. Sign in at
`/voters` and use the **আপলোড** button in the header, or go straight to
`/voters/upload`.

Drop in one or more `.xlsx` files — the master workbook (all nine wards) or the
per-ward files, in any mix. Each file shows its own progress bar and finishes
with a row count; a file that fails says why and leaves the others alone.

The page is behind the same password as the roll itself, and
`/api/voters/import` rejects any request without that session cookie.

### Why the browser does the parsing

The workbook is parsed in the page, not on the server, and rows are posted in
batches of 500. A serverless function parsing 25,766 rows and writing them in
one request would risk its duration limit, and a timeout half-way through is
the one failure that leaves a partly-written table. Batching also means the
progress bar reflects real work instead of guessing.

Re-uploading a ward **replaces** it: the ward's rows are deleted before the new
ones land, so a corrected list cannot leave behind serials that no longer
exist. Uploading one ward never touches the other eight.

## 3. Set the password

The gate reads one environment variable. Without it the page refuses every
login rather than falling back to a default:

```bash
# .env.local for local work (.env* is gitignored)
VOTER_LIST_PASSWORD=choose-something-long
```

On Vercel, the variable must exist in **every environment you open `/voters`
on** — Production, Preview and Development. A variable added only to Production
leaves the v0 preview and preview deployments showing "password not configured".

Optionally set `VOTER_LIST_SECRET` to a second random string. Without it the
cookie signing key is derived from the password, which means **changing the
password signs everyone out** — usually what you want anyway.

To change who has access, change the password. There is no user list and no
database, by design.

## 4. How the gate works

- The password is compared **on the server**, in constant time.
- On success the browser gets an `httpOnly` cookie holding
  `expiry.HMAC(expiry)`. It is not readable from JavaScript and cannot be forged
  without the signing key. Sessions last 12 hours.
- Cookie attributes follow the request protocol: `SameSite=None; Secure;
  Partitioned` over HTTPS (production, preview deployments, and the v0 preview
  iframe, which is cross-site) and `SameSite=Lax` on plain-http `localhost`.
- Ward data is served by `/api/voters/<n>`, which checks the cookie before
  reading anything. The rows sit in RLS-protected tables and in `data/`, both
  outside `public/`, so no file is reachable as a static asset.
- `/voters` is `noindex, nofollow` and rendered per request.

A password checked in the browser would have been meaningless here: the roll
would have had to ship to the page before the check, so anyone could read it
from the network tab. That is why this costs a server round trip.

## 5. What must never be committed

`.gitignore` excludes `/docs` and `/data`. **The GitHub repository is public.**
Committing either folder would publish the personal data of 25,766 people to
anyone on the internet, and a `git rm` afterwards would not remove it from the
history.

Before any commit that touches this feature:

```bash
git status --short | grep -E '^(A|M|\?\?) +(docs|data)/' && echo "STOP — do not commit this"
```

## 6. Deploying it

The repository can stay public: the JSON is not part of the deployment at all.
A normal push/deploy ships the code, and the running app reads the roll from the
Supabase tables (section 2). After deploying:

1. Confirm `VOTER_LIST_PASSWORD` is set for the environment being opened.
2. Confirm `node scripts/import-voter-data.mjs` has been run since the last
   workbook change.
3. Open `/voters`, sign in, and make sure ward 1 loads.

If the page says `তালিকা পাওয়া যায়নি` after signing in, the request reached the
server but neither the database nor `data/voters/` had the roll.

## 7. Using it

Open `/voters` directly — it is deliberately not linked from the public site.

- **Search** matches name, voter number, father, mother and homestead. Voter
  numbers can be typed in Bengali or English digits.
- **Filters**: gender, occupation (with per-ward counts), age range, and
  homestead (`বাড়ি`) with one-tap chips for the ten largest in the ward.
- **CSV** exports exactly what is on screen after filtering, with a UTF-8 BOM so
  Excel opens the Bengali correctly. Useful for printing a polling agent's list.
- Tapping a voter shows the full record, including `তালিকার পৃষ্ঠা` — the page
  number in the Commission's printed PDF, for cross-checking on election day.

Wards load one at a time (~110 KB gzipped each), so the page stays usable on a
phone over mobile data.
