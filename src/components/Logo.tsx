interface LogoProps {
  size?: number;
  /** Show the "Meritly" wordmark next to the mark. */
  withName?: boolean;
}

export function Logo({ size = 32, withName = false }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        role={withName ? undefined : "img"}
        aria-hidden={withName || undefined}
        aria-label={withName ? undefined : "Meritly"}
      >
        <rect width="64" height="64" rx="15" fill="#26215C" />
        <path d="M11 22 Q21 18 32 26 Q43 18 53 22 V47 Q43 43 32 50 Q21 43 11 47 Z" fill="#EEEDFE" />
        <path
          d="M19 42 V30 L26 36 L32 30"
          fill="none"
          stroke="#534AB7"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36 39 L40 43 L47 33"
          fill="none"
          stroke="#EF9F27"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withName && <span className="text-lg font-semibold text-primary">Meritly</span>}
    </span>
  );
}
