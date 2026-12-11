import type { DashboardProps } from '../../types';
import { BookOpen, Heart, Search } from 'lucide-react';
import { Badge, Button, Title } from '../ui/Primitives';
import { Rows } from './DashboardWidgets';

export function StudentDashboard({ p }: { p: DashboardProps }) {
  const { active, setActive } = p;

  if (active === 'bookings') return <>
    <Title eyebrow="Your learning calendar">Matches & bookings</Title>
    {p.bookings.length ? <div className="space-y-3">{p.bookings.map((booking) => <article key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div><b className="text-sm">{booking.provider}</b><p className="mt-1 text-xs text-slate-500">{booking.title} · {booking.date} · ${booking.amount}</p></div>
      <div className="flex items-center gap-2"><Badge tone={booking.status === 'Accepted' || booking.status === 'Completed' ? 'green' : booking.status === 'Pending' ? 'amber' : 'gray'}>{booking.status}</Badge>{booking.escrowStatus === 'disputed' ? <Badge tone="amber">Under review</Badge> : booking.escrowStatus !== 'held' ? <Badge tone="gray">{booking.escrowStatus}</Badge> : (booking.status === 'Accepted' || booking.status === 'Completed') && <Button outline onClick={() => void p.updateEscrowStatus(booking.id, 'disputed')}>Report issue</Button>}</div>
    </article>)}</div> : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><p className="text-sm text-slate-500">You have not sent a learning request yet.</p><Button outline className="mt-4" onClick={() => setActive('matching')}>Find a tutor or center</Button></div>}
  </>;

  if (active === 'matching') {
    const matches = p.listings.filter((listing) => `${listing.name} ${listing.title ?? ''} ${listing.subject} ${listing.location}`.toLowerCase().includes(p.query.toLowerCase()));
    return <>
      <Title eyebrow="Discover your next step">Find your learning match</Title>
      <label className="mb-5 flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3">
        <Search size={16} className="text-slate-400" />
        <input value={p.query} onChange={(event) => p.setQuery(event.target.value)} placeholder="Search subject, tutor, or location" className="flex-1 text-sm outline-none" />
      </label>
      {matches.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{matches.map((listing) => {
        const requestSent = p.bookings.some((booking) => booking.listingId === listing.id && booking.status === 'Pending');
        return <article key={listing.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <img src={listing.image} alt={listing.name} className="h-36 w-full object-cover" />
          <div className="p-4">
            <div className="flex justify-between gap-2"><b>{listing.name}</b><Badge tone={listing.verified ? 'green' : 'blue'}>{listing.verified ? 'Verified' : 'New'}</Badge></div>
            <p className="mt-1 text-xs text-slate-500">{listing.subject} · {listing.location}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><b>${listing.price} <small className="font-normal text-slate-400">/{listing.role === 'tutor' ? 'hour' : 'course'}</small></b><Button disabled={requestSent} onClick={() => void p.requestBooking(listing)}>{requestSent ? 'Request sent' : 'Request match'}</Button></div>
          </div>
        </article>;
      })}</div> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">{p.listings.length ? 'No listings match your search. Try another subject or location.' : 'No approved tutor or training-center listings are available yet.'}</p>}
    </>;
  }

  if (active === 'programs') {
    const centers = p.listings.filter((listing) => listing.role === 'center');
    return <>
      <Title eyebrow="Explore structured learning">Training-center programs</Title>
      {centers.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{centers.map((center) => {
        const requestSent = p.bookings.some((booking) => booking.listingId === center.id && booking.status === 'Pending');
        return <article key={center.id} className="rounded-xl border border-slate-200 bg-white p-5">
          <BookOpen className="text-emerald-800" />
          <h3 className="mt-3 font-extrabold">{center.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{center.subject} · {center.location}</p>
          <p className="mt-2 text-xs text-slate-500">{center.mode} learning</p>
          <div className="mt-4 flex items-center justify-between gap-2"><b>${center.price} <small className="font-normal text-slate-400">/ course</small></b><Button disabled={requestSent} onClick={() => void p.requestBooking(center)}>{requestSent ? 'Request sent' : 'Request enrollment'}</Button></div>
        </article>;
      })}</div> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No approved training-center programs are available yet.</p>}
      {p.bookings.length > 0 && <div className="mt-8"><Title eyebrow="Your requests">Enrollment and booking activity</Title><Rows rows={p.bookings.map((booking) => ({ name: booking.provider, detail: `${booking.title} · ${booking.date}`, status: booking.status }))} /></div>}
    </>;
  }

  if (active === 'favorites') {
    const favorites = p.listings.filter((listing) => p.saved.includes(listing.id));
    return <>
      <Title eyebrow="Your shortlist">Saved favorites</Title>
      {favorites.length ? <div className="grid gap-3 md:grid-cols-2">{favorites.map((listing) => <div key={listing.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <img src={listing.image} alt="" className="size-14 rounded-lg object-cover" />
        <span className="min-w-0 flex-1"><b className="block truncate text-sm">{listing.name}</b><small className="block truncate text-xs text-slate-500">{listing.subject}</small></span>
        <button onClick={() => p.setSaved(p.saved.filter((id) => id !== listing.id))} aria-label={`Remove ${listing.name} from favorites`} className="text-rose-600"><Heart size={17} className="fill-current" /></button>
      </div>)}</div> : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><p className="text-sm text-slate-500">You have not saved any providers yet.</p><Button outline className="mt-4" onClick={() => setActive('matching')}>Find providers</Button></div>}
    </>;
  }
  return null;
}
