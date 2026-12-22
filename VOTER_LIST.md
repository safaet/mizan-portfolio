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

## 2. Set the password

The gate reads one environment variable. Without it the page refuses every
login rather than falling back to a default:

```bash
# .env.local for local work (.env* is gitignored)
VOTER_LIST_PASSWORD=choose-something-long
```

On Vercel, add the same variable under **Settings → Environment Variables**.

Optionally set `VOTER_LIST_SECRET` to a second random string. Without it the
cookie signing key is derived from the password, which means **changing the
password signs everyone out** — usually what you want anyway.

To change who has access, change the password. There is no user list and no
database, by design.

## 3. How the gate works

- The password is compared **on the server**, in constant time.
- On success the browser gets an `httpOnly` cookie holding
  `expiry.HMAC(expiry)`. It is not readable from JavaScript and cannot be forged
  without the signing key. Sessions last 12 hours.
- Ward data is served by `/api/voters/<n>`, which checks the cookie before
  reading anything. `data/` sits outside `public/`, so no file is reachable as a
  static asset.
- `/voters` is `noindex, nofollow` and rendered per request.

A password checked in the browser would have been meaningless here: the roll
would have had to ship to the page before the check, so anyone could read it
from the network tab. That is why this costs a server round trip.

## 4. What must never be committed

`.gitignore` excludes `/docs` and `/data`. **The GitHub repository is public.**
Committing either folder would publish the personal data of 25,766 people to
anyone on the internet, and a `git rm` afterwards would not remove it from the
history.

Before any commit that touches this feature:

```bash
git status --short | grep -E '^(A|M|\?\?) +(docs|data)/' && echo "STOP — do not commit this"
```

## 5. Deploying it

Because `data/` is gitignored and the repo is public, **a normal git push does
not carry the roll to production**, and the page will report that the list is
missing. Pick one:

1. **Make the repository private**, then drop `/data` from `.gitignore` and
   commit the JSON (~5.5 MB). Simplest, and the roll travels with each deploy.
2. **Keep the repository public** and use the page only where the files exist
   (a laptop, or a private host you upload the folder to yourself).

Option 1 is the usual choice. Nothing else in the codebase has to change.

## 6. Using it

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
