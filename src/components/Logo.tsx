export function Logo() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c6cff" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#lg)" />
      <rect x="14" y="18" width="36" height="32" rx="7" fill="none" stroke="#fff" strokeWidth="4" />
      <path d="M14 29h36" stroke="#fff" strokeWidth="4" />
      <path d="M23 12v10M41 12v10" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M24 40l6 6 11-11"
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
