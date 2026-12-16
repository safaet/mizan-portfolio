import type { Metadata } from "next"
import { getSiteConfig } from "@/lib/cms"
import { AdminPrototype } from "./admin-prototype"

export const metadata: Metadata = {
  title: "অ্যাডমিন প্রাক্‌দর্শন | ঘোপাল ইউনিয়ন",
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const siteConfig = await getSiteConfig()
  return <AdminPrototype categories={siteConfig.feedback.categories} />
}
