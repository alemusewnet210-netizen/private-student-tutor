import type { ReactNode } from 'react';
export function Button({ children, onClick, outline = false, className = '', type = 'button', disabled = false }: { children: ReactNode; onClick?: () => void; outline?: boolean; className?: string; type?: 'button' | 'submit'; disabled?: boolean }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${outline ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'bg-emerald-800 text-white hover:bg-emerald-900'} ${className}`}>{children}</button>;
}

export function Badge({ children, tone = 'gray' }: { children: ReactNode; tone?: 'gray' | 'green' | 'amber' | 'red' | 'blue' }) {
  const colors = { gray: 'bg-slate-100 text-slate-600', green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-800', red: 'bg-rose-50 text-rose-700', blue: 'bg-sky-50 text-sky-700' };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${colors[tone]}`}>{children}</span>;
}

export function Title({ eyebrow, children, action }: { eyebrow?: string; children: ReactNode; action?: ReactNode }) {
  return <div className="mb-5 flex items-end justify-between gap-4"><div>{eyebrow && <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[.15em] text-emerald-700">{eyebrow}</p>}<h2 className="text-xl font-extrabold tracking-tight text-slate-900">{children}</h2></div>{action}</div>;
}
