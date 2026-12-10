import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden
      className={cn("size-9", className)}
      fill="none"
    >
      <circle cx="20" cy="20" r="20" fill="#2563EB" />
      <path
        d="M12 20.5l5.2 5.2L28 14.9"
        stroke="white"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  href = "/",
  className,
  showTagline = false,
}: {
  href?: string;
  className?: string;
  showTagline?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="¿CuántoMeCuesta?"
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-extrabold tracking-tight text-slate-900">
          ¿CuántoMeCuesta?
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium text-slate-500">
            Conecta. Compara. Contrata.
          </span>
        )}
      </span>
    </Link>
  );
}
