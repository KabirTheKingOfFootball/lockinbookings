import { SearchX } from "lucide-react";
import Link from "next/link";

export function EmptyState({
  title,
  copy,
  href,
  action,
}: {
  title: string;
  copy: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
      <SearchX className="mx-auto text-blue-600" size={34} />
      <h2 className="mt-4 text-2xl font-black tracking-tight">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm font-semibold leading-6 text-slate-600">{copy}</p>
      {href && action && (
        <Link href={href} className="mt-5 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-black text-white">
          {action}
        </Link>
      )}
    </div>
  );
}
