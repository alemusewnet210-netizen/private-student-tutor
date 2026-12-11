import { useState } from 'react';
import { ArrowRight, Bookmark, ShieldCheck, Star, X } from 'lucide-react';
import type { Listing } from '../../types';
import { Button } from '../ui/Primitives';

export function ListingCard({ listing, action, saved, onToggleSave }: { listing: Listing; action: (listing: Listing) => void; saved: boolean; onToggleSave: (id: string) => void }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const initials = listing.name.split(' ').map((word) => word[0]).slice(0, 2).join('');
  return <>
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-40 bg-slate-100">
        <img src={listing.image} alt={listing.name} className="size-full object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase text-emerald-800">{listing.role === 'tutor' ? 'Private tutor' : 'Training center'}</span>
        {listing.verified && <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-emerald-800 px-2.5 py-1 text-[10px] font-bold text-white"><ShieldCheck size={12} />Verified</span>}
        <button onClick={() => onToggleSave(listing.id)} aria-label={saved ? 'Remove saved listing' : 'Save listing'} aria-pressed={saved} className={`absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white ${saved ? 'text-rose-600' : 'text-slate-500'}`}><Bookmark size={15} fill={saved ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">{initials}</span><div><h3 className="text-sm font-extrabold">{listing.name}</h3><p className="text-[10px] text-slate-500">{listing.location}</p></div></div><span className="flex items-center gap-1 text-xs font-bold"><Star size={13} className="fill-amber-400 text-amber-400" />{listing.rating}</span></div>
        <p className="mt-4 min-h-10 text-sm font-bold">{listing.subject}</p>
        <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-xs"><span className="text-slate-500">{listing.mode}</span><b>${listing.price}<span className="font-normal text-slate-400"> / {listing.role === 'tutor' ? 'hour' : 'course'}</span></b></div>
        <Button outline onClick={() => setProfileOpen(true)} className="mt-3 w-full">View profile <ArrowRight size={14} /></Button>
      </div>
    </article>
    {profileOpen && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProfileOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby={`listing-title-${listing.id}`} className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="relative h-48 bg-slate-100"><img src={listing.image} alt="" className="size-full object-cover" /><button onClick={() => setProfileOpen(false)} aria-label="Close profile" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white text-slate-700"><X size={18} /></button></div>
        <div className="p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">{listing.role === 'tutor' ? 'Private tutor' : 'Training center'}{listing.verified ? ' · Verified' : ''}</p><h2 id={`listing-title-${listing.id}`} className="mt-1 text-xl font-extrabold">{listing.name}</h2></div><span className="flex items-center gap-1 text-sm font-bold"><Star size={15} className="fill-amber-400 text-amber-400" />{listing.rating}</span></div>
          <p className="mt-4 text-sm leading-6 text-slate-600">{listing.subject}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm"><div><small className="block text-xs text-slate-500">Location</small><b>{listing.location}</b></div><div><small className="block text-xs text-slate-500">Learning format</small><b>{listing.mode}</b></div><div className="col-span-2"><small className="block text-xs text-slate-500">Rate</small><b>${listing.price} / {listing.role === 'tutor' ? 'hour' : 'course'}</b></div></div>
          <Button onClick={() => { setProfileOpen(false); action(listing); }} className="mt-5 w-full justify-center">Sign in to connect <ArrowRight size={15} /></Button>
        </div>
      </section>
    </div>}
  </>;
}
