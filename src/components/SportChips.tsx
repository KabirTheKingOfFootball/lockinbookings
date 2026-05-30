import { Dumbbell } from "lucide-react";
import Link from "next/link";
import { sports, type Sport } from "@/lib/data";
import { cn } from "@/lib/utils";

export function SportChips({ items = sports, selected }: { items?: Sport[]; selected?: string }) {
  const selectedSport = selected?.toLowerCase();

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
      {items.map((sport) => (
        <Link
          key={sport}
          href={`/search?sport=${encodeURIComponent(sport)}`}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-3 text-sm font-black shadow-sm transition hover:-translate-y-0.5",
            selectedSport === sport.toLowerCase()
              ? "border-slate-950 bg-slate-950 text-white"
              : "border-slate-200 bg-white text-slate-800 hover:border-lime-300 hover:bg-lime-50"
          )}
        >
          <Dumbbell size={15} className={selectedSport === sport.toLowerCase() ? "text-lime-300" : "text-blue-600"} />
          {sport}
        </Link>
      ))}
    </div>
  );
}
