export function FlameMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id="fl" x1="0" y1="1" x2="0.6" y2="0">
          <stop offset="0" stopColor="#e5432a" />
          <stop offset=".55" stopColor="#f2702b" />
          <stop offset="1" stopColor="#f6b52e" />
        </linearGradient>
      </defs>
      <path d="M25.5 3c1.6 6.4-1.2 9.8-4.6 13.6-3.6 4-7.9 8.7-7.9 15.4C13 39.7 18.4 45 25 45s12-5.1 12-12.4c0-5.6-2.9-9.4-5.6-12.6.3 3-.6 5.6-2.7 7.1.8-6.5-.8-15.9-3.2-24.1Z" fill="url(#fl)" />
      <path d="M24.6 25.5c-2.9 2.9-5 5.4-5 9 0 3.4 2.5 6 5.6 6s5.6-2.5 5.6-5.9c0-2.4-1.1-4.2-2.6-6-.3 1.6-1 2.8-2.3 3.4.2-2.4-.2-4.5-1.3-6.5Z" fill="#fff" opacity=".9" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-mark.png" alt="" className="h-10 w-auto" />
      <span className="leading-none">
        <span className={`display block text-[1.2rem] font-semibold ${light ? "text-white" : "text-night"}`}>Radiant Youth</span>
        <span className={`block text-[.6rem] font-semibold tracking-[.34em] ${light ? "text-white/60" : "text-mute"}`}>INTERNATIONAL</span>
      </span>
    </span>
  );
}
