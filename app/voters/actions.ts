"use server"

import { revalidatePath } from "next/cache"

import { grantVoterAccess, isGateConfigured, passwordMatches, revokeVoterAccess } from "@/lib/voter-auth"

export type LoginState = { error?: string }

/**
 * Deliberately slow and vague: a fixed delay blunts brute forcing over the
 * network, and one generic message avoids confirming anything to a guesser.
 */
export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isGateConfigured()) {
    return { error: "সার্ভারে পাসওয়ার্ড সেট করা নেই। প্রশাসকের সঙ্গে যোগাযোগ করুন।" }
  }

  const password = String(formData.get("password") ?? "")
  await new Promise((resolve) => setTimeout(resolve, 600))

  if (!passwordMatches(password)) {
    return { error: "পাসওয়ার্ড মেলেনি। আবার চেষ্টা করুন।" }
  }

  await grantVoterAccess()
  revalidatePath("/voters")
  return {}
}

export async function logout(): Promise<void> {
  await revokeVoterAccess()
  revalidatePath("/voters")
}
