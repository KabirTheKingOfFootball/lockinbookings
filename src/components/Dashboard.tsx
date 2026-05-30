import { ArrowUpRight, CalendarDays, IndianRupee, Percent, Users } from "lucide-react";

export function StatCard({ label, value, tone = "lime" }: { label: string; value: string; tone?: "lime" | "blue" | "orange" | "slate" }) {
  const tones = {
    lime: "from-lime-300 to-emerald-300 text-slate-950",
    blue: "from-cyan-300 to-blue-500 text-slate-950",
    orange: "from-amber-300 to-orange-400 text-slate-950",
    slate: "from-slate-900 to-slate-700 text-white",
  };
  return (
    <div className={`rounded-[1.5rem] bg-gradient-to-br ${tones[tone]} p-4 shadow-lg shadow-slate-900/8`}>
      <ArrowUpRight size={18} />
      <p className="mt-5 text-3xl font-black tracking-tight">{value}</p>
      <p className="mt-1 text-sm font-black opacity-75">{label}</p>
    </div>
  );
}

export const ownerStats = [
  { label: "Today's bookings", value: "18", icon: CalendarDays },
  { label: "Monthly bookings", value: "412", icon: Users },
  { label: "Revenue estimate", value: "₹4.8L", icon: IndianRupee },
  { label: "Fill rate", value: "76%", icon: Percent },
];
