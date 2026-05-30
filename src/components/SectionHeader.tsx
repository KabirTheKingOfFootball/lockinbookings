export function SectionHeader({ eyebrow, title, copy }: { eyebrow?: string; title: string; copy?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">{eyebrow}</p>}
        <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{title}</h2>
        {copy && <p className="mt-1 max-w-2xl text-sm font-medium leading-6 text-slate-600">{copy}</p>}
      </div>
    </div>
  );
}
