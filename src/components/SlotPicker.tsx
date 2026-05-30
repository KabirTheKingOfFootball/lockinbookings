"use client";

import { CheckCircle2, Clock3 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { courts as seedCourts, formatRupees, type Court, type Slot } from "@/lib/data";
import { cn } from "@/lib/utils";

export function SlotPicker({ slots, courts = seedCourts }: { slots: Slot[]; courts?: Court[] }) {
  const dates = Array.from(new Set(slots.map((slot) => slot.label)));
  const [date, setDate] = useState(dates[0] ?? "Today");
  const [selected, setSelected] = useState(slots.find((slot) => slot.status === "available")?.id);
  const visible = useMemo(() => slots.filter((slot) => slot.label === date), [date, slots]);
  const selectedSlot = slots.find((slot) => slot.id === selected);

  return (
    <section className="rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Live Slots</p>
          <h2 className="text-2xl font-black tracking-tight">Pick your time</h2>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">Owner-managed slots</span>
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {dates.map((item) => (
          <button
            key={item}
            onClick={() => setDate(item)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-black transition",
              date === item ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            )}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {visible.map((slot) => {
          const court = courts.find((item) => item.id === slot.courtId);
          const available = slot.status === "available";
          return (
            <button
              key={slot.id}
              disabled={!available}
              onClick={() => setSelected(slot.id)}
              className={cn(
                "min-h-28 rounded-3xl border p-3 text-left transition",
                selected === slot.id
                  ? "border-lime-300 bg-slate-950 text-white shadow-xl shadow-slate-900/20"
                  : available
                    ? "border-slate-200 bg-white text-slate-950 hover:-translate-y-0.5 hover:border-blue-300"
                    : "border-slate-100 bg-slate-100 text-slate-400"
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-sm font-black">
                  <Clock3 size={15} /> {slot.startTime}
                </span>
                {slot.peak && <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-black text-orange-700">Peak</span>}
              </span>
              <span className="mt-3 block text-lg font-black">{formatRupees(slot.price)}</span>
              <span className="mt-1 block text-xs font-bold opacity-75">{court?.name} · {court?.sport}</span>
              <span className="mt-2 block text-xs font-black capitalize">{available ? "Available" : slot.status}</span>
            </button>
          );
        })}
      </div>
      <div className="sticky bottom-20 mt-5 rounded-[1.5rem] border border-slate-200 bg-white/95 p-3 shadow-2xl shadow-slate-900/15 backdrop-blur md:bottom-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-slate-500">Selected slot</p>
            <p className="font-black">{selectedSlot ? `${selectedSlot.date}, ${selectedSlot.startTime}` : "Choose a slot"}</p>
          </div>
          <Link
            href={selectedSlot ? `/checkout/${selectedSlot.id}` : "#"}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-black shadow-lg transition",
              selectedSlot ? "bg-lime-300 text-slate-950 hover:-translate-y-0.5" : "pointer-events-none bg-slate-200 text-slate-400"
            )}
          >
            <CheckCircle2 size={18} /> Request
          </Link>
        </div>
      </div>
    </section>
  );
}
