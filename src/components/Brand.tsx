import Image from "next/image";
import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-3.5" aria-label="Lock-in Bookings home">
      <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[1.15rem] bg-white p-1.5 shadow-lg shadow-slate-900/10 ring-1 ring-slate-200 sm:size-16">
        <Image src="/lockin-logo.png" alt="" width={58} height={58} className="h-full w-full object-contain" priority />
      </span>
      {!compact && (
        <span className="min-w-0 leading-none">
          <span className="block text-lg font-black tracking-tight text-slate-950 sm:text-xl">Lock-in</span>
          <span className="block text-[11px] font-extrabold uppercase tracking-[0.2em] text-emerald-600 sm:text-xs">Bookings</span>
        </span>
      )}
    </Link>
  );
}
