import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"

/**
 * Password gate for the voter roll.
 *
 * No database: the password is a single environment variable. What the browser
 * gets is not the password but a cookie holding `expiry.signature`, signed with
 * an HMAC the server never sends out, so the cookie cannot be forged.
 *
 * The check runs on the server on purpose. A password compared in the browser
 * would mean shipping 25,000 people's names, parents' names, dates of birth and
 * addresses to anyone who loaded the page and opened the network tab.
 */

const COOKIE_NAME = "voter_access"
const SESSION_HOURS = 12

export const VOTER_PASSWORD_ENV = "VOTER_LIST_PASSWORD"

function configuredPassword(): string | null {
  const value = process.env[VOTER_PASSWORD_ENV]
  return value && value.length > 0 ? value : null
}

/** The gate is unusable until a password is configured — it fails closed. */
export function isGateConfigured(): boolean {
  return configuredPassword() !== null
}

function signingKey(password: string): string {
  // A dedicated secret is better, but deriving one from the password keeps the
  // deployment to a single variable. Rotating the password invalidates sessions.
  return process.env.VOTER_LIST_SECRET || `voter-roll:${password}`
}

function sign(payload: string, password: string): string {
  return createHmac("sha256", signingKey(password)).update(payload).digest("hex")
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

/** Constant-time password comparison, so timing does not leak the value. */
export function passwordMatches(candidate: string): boolean {
  const expected = configuredPassword()
  if (!expected) return false
  return safeEqual(candidate, expected)
}

export function createSessionValue(): string {
  const password = configuredPassword()
  if (!password) throw new Error("Voter list password is not configured")
  const expiry = String(Date.now() + SESSION_HOURS * 60 * 60 * 1000)
  return `${expiry}.${sign(expiry, password)}`
}

function sessionValueIsValid(value: string | undefined): boolean {
  if (!value) return false
  const password = configuredPassword()
  if (!password) return false
  const [expiry, signature] = value.split(".")
  if (!expiry || !signature) return false
  if (!safeEqual(signature, sign(expiry, password))) return false
  const expiresAt = Number(expiry)
  return Number.isFinite(expiresAt) && expiresAt > Date.now()
}

export async function hasVoterAccess(): Promise<boolean> {
  const store = await cookies()
  return sessionValueIsValid(store.get(COOKIE_NAME)?.value)
}

type CookieSecurity = {
  secure: boolean
  sameSite: "none" | "lax"
  partitioned?: boolean
}

/**
 * The v0 preview renders the app in an iframe on a different site, and browsers
 * only send a cookie from that context when it is SameSite=None; Secure. So the
 * attributes follow the request's protocol rather than NODE_ENV: HTTPS (the
 * preview, preview deployments, production) gets None + Secure + Partitioned,
 * plain-http localhost keeps Lax.
 */
async function cookieSecurity(): Promise<CookieSecurity> {
  const requestHeaders = await headers()
  const forwardedProto = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim()
  const https = forwardedProto === "https" || process.env.NODE_ENV === "production"
  return https ? { secure: true, sameSite: "none", partitioned: true } : { secure: false, sameSite: "lax" }
}

export async function grantVoterAccess(): Promise<void> {
  const store = await cookies()
  store.set(COOKIE_NAME, createSessionValue(), {
    httpOnly: true,
    ...(await cookieSecurity()),
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  })
}

export async function revokeVoterAccess(): Promise<void> {
  const store = await cookies()
  store.delete(COOKIE_NAME)
}
