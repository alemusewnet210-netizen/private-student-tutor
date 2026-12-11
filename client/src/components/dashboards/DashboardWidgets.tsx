import { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { Badge } from '../ui/Primitives';

export function Stat({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: LucideIcon }) {
  return <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><div className="flex justify-between"><div><p className="text-xs font-bold text-slate-500">{label}</p><p className="mt-2 text-2xl font-extrabold">{value}</p></div><span className="grid size-9 place-items-center rounded-lg bg-[#edf2ed] text-emerald-800"><Icon size={18} /></span></div><p className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-700"><ArrowUpRight size={13} />{note}</p></article>;
}

export function Rows({ rows }: { rows: { name: string; detail: string; status: string }[] }) {
  return <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">{rows.length ? rows.map((row, i) => <div key={`${row.name}-${i}`} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 last:border-0 sm:px-5"><div><b className="text-sm">{row.name}</b><p className="mt-1 text-xs text-slate-500">{row.detail}</p></div><Badge tone={['Accepted', 'Active', 'Completed', 'Approved'].includes(row.status) ? 'green' : row.status === 'Pending' ? 'amber' : 'gray'}>{row.status}</Badge></div>) : <p className="p-8 text-center text-sm text-slate-500">No activity yet.</p>}</div>;
}

function mondayOf(date: Date) {
  const monday = new Date(date);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export function WeeklySchedule({ bookings }: { bookings: { title: string; date: string; status: string }[] }) {
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [today] = useState(() => new Date().toDateString());
  const [availability, setAvailability] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sb_weekly_availability') || '[]') as unknown;
      return Array.isArray(saved) && saved.every((item) => typeof item === 'string') ? saved : ['Monday', 'Tuesday', 'Wednesday', 'Friday'];
    } catch {
      return ['Monday', 'Tuesday', 'Wednesday', 'Friday'];
    }
  });
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });
  const label = `${weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${days[13].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const confirmedBookings = bookings.filter((booking) => booking.status === 'Accepted');

  return <div className="grid gap-4 xl:grid-cols-[1.4fr_.6fr]">
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <b>{label}</b>
        <span className="flex gap-2">
          <button aria-label="Previous week" onClick={() => setWeekStart((current) => { const next = new Date(current); next.setDate(current.getDate() - 7); return next; })} className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"><ChevronLeft size={16} /></button>
          <button aria-label="Next week" onClick={() => setWeekStart((current) => { const next = new Date(current); next.setDate(current.getDate() + 7); return next; })} className="grid size-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"><ChevronRight size={16} /></button>
        </span>
      </div>
      <div className="grid grid-cols-7 border-b pb-2 text-center text-[10px] font-bold text-slate-400">{weekdays.map((day) => <span key={day}>{day.slice(0, 3)}</span>)}</div>
      <div className="grid grid-cols-7">{days.map((date, index) => <div key={date.toISOString()} className="min-h-16 border-b border-r border-slate-100 p-2 text-xs"><span className={date.toDateString() === today ? 'grid size-6 place-items-center rounded-full bg-emerald-800 font-bold text-white' : ''}>{date.getDate()}</span>{confirmedBookings[index] && <small className="mt-2 block truncate rounded bg-emerald-100 p-1 text-[9px]">{confirmedBookings[index].title}</small>}</div>)}</div>
      {!confirmedBookings.length && <p className="mt-3 text-xs text-slate-500">Confirmed bookings will appear on your schedule.</p>}
    </section>
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <b>Weekly availability</b>
      <p className="mt-1 text-xs text-slate-500">Choose the days you are available. Changes are saved on this device.</p>
      {weekdays.map((day) => <label key={day} className="mt-3 flex justify-between rounded-lg border p-3 text-xs">{day}<input type="checkbox" checked={availability.includes(day)} onChange={(event) => {
        const updated = event.target.checked ? [...availability, day] : availability.filter((item) => item !== day);
        setAvailability(updated);
        localStorage.setItem('sb_weekly_availability', JSON.stringify(updated));
      }} className="accent-emerald-800" /></label>)}
    </section>
  </div>;
}