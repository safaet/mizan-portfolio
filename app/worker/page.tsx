import type { Metadata } from "next"
import { getSiteConfig } from "@/lib/cms"
import { WorkerPrototype } from "./worker-prototype"

export const metadata: Metadata = {
  title: "কর্মী রিপোর্ট প্রাক্‌দর্শন | ঘোপাল ইউনিয়ন",
  robots: { index: false, follow: false },
}

export default async function WorkerPage() {
  const siteConfig = await getSiteConfig()
  return <WorkerPrototype content={siteConfig.feedback} wards={siteConfig.wards} />
}
