export function LogoMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M2 4 L17 12" />
        <path d="M2 9 L17 12" />
        <path d="M2 15 L17 12" />
        <path d="M2 20 L17 12" />
      </g>
      <circle cx="19" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const text = size === "lg" ? "text-4xl" : "text-[19px]";
  return (
    <span className="inline-flex items-center gap-2 text-foreground">
      <LogoMark className={size === "lg" ? "h-9 w-9 text-primary" : "h-5 w-5 text-primary"} />
      <span className={`${text} leading-none tracking-tight`}>
        <span className="font-serif font-medium">Center</span>
        <span className="font-sans font-semibold">Pay</span>
      </span>
    </span>
  );
}
