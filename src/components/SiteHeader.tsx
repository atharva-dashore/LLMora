import Link from "next/link";

/** The mark is the light falling: three columns, each lower than the last. */
export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
        <rect x="2" y="2" width="5.6" height="20" rx="2" fill="#c9f26b" />
        <rect x="9.2" y="8.5" width="5.6" height="13.5" rx="2" fill="#5fc873" />
        <rect x="16.4" y="15" width="5.6" height="7" rx="2" fill="#fff" />
      </svg>
      LLMora
    </span>
  );
}

const NAV = [
  { href: "/#how", label: "How it works" },
  { href: "/#prices", label: "Prices" },
  { href: "/#questions", label: "Questions" },
];

/** On the form page the button is left out, because the visitor is already there. */
export function SiteHeader({ action = true }: { action?: boolean }) {
  return (
    <header className="on-night pointer-events-none fixed inset-x-0 top-3 z-30 px-3 sm:top-4">
      <div className="pointer-events-auto mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 rounded-[1.15rem] bg-[#0a1f17]/92 pr-1.5 pl-4 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.13),0_16px_32px_-18px_rgb(0_20_12/0.7)] backdrop-blur-xl backdrop-saturate-150">
        <Link href="/" aria-label="LLMora home" className="inline-flex min-h-11 items-center rounded-lg">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className={action ? "hidden sm:flex" : "flex"}>
          {NAV.map(({ href, label }, index) => (
            <Link
              key={href}
              href={href}
              className={`min-h-11 items-center rounded-lg px-3.5 text-[0.95rem] font-medium text-[#d5e2da] transition-colors duration-150 hover:text-white ${action || index === 0 ? "inline-flex" : "hidden sm:inline-flex"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        {action && (
          <Link href="/check" className="button min-h-11 px-4 py-0">
            Check my bill
          </Link>
        )}
      </div>
    </header>
  );
}
