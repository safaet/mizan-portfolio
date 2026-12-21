import {
  BriefcaseBusiness,
  Church,
  ClipboardCheck,
  GraduationCap,
  HandCoins,
  HeartHandshake,
  HeartPulse,
  House,
  Route,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Tractor,
  type LucideIcon,
} from "lucide-react"

const icons: Record<string, LucideIcon> = {
  ShieldCheck,
  Route,
  ShieldAlert,
  Scale,
  HandCoins,
  BriefcaseBusiness,
  HeartPulse,
  HeartHandshake,
  Church,
  GraduationCap,
  House,
  ClipboardCheck,
  Tractor,
}

export function PromiseIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? ShieldCheck
  return <Icon aria-hidden="true" className={className} strokeWidth={1.7} />
}
