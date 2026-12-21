/**
 * lucide-react v1 removed its brand glyphs, so the Facebook mark is drawn here.
 * Stroked to match the weight of the lucide icons used alongside it.
 */
export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v4H8v7h4v-7h3l.8-4H12V7.8c0-.6.4-1.1 1-1.1H15V3z" />
    </svg>
  )
}
