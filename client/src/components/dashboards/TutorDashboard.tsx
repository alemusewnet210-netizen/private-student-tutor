import { useState, type FormEvent } from 'react';
import type { DashboardProps, Listing, ListingDraft } from '../../types';
import { Activity, CalendarDays, DollarSign, Plus, Star, Users, X } from 'lucide-react';
import { Badge, Button, Title } from '../ui/Primitives';
import { Rows, Stat, WeeklySchedule } from './DashboardWidgets';

function listingDraft(listing?: Listing): ListingDraft {
  return {
    title: listing?.title || '',
    subjects: listing?.subject || '',
    mode: listing?.mode === 'Online' ? 'online' : listing?.mode === 'In person' ? 'in-person' : 'hybrid',
    city: listing?.location || '',
    price: listing?.price ?? 0,
    seatsTotal: listing?.seatsTotal ?? 1,
  };
}

export function TutorDashboard({ p }: { p: DashboardProps }) {
  const { active } = p;
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [draft, setDraft] = useState<ListingDraft>(() => listingDraft());
  const [saving, setSaving] = useState(false);
  const openEditor = (listing?: Listing) => {
    setEditing(listing ?? null);
    setDraft(listingDraft(listing));
    setEditorOpen(true);
  };
  const saveListing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = editing
        ? await p.updateProviderListing(editing.id, draft)
        : await p.createProviderListing(draft);
      if (saved) setEditorOpen(false);
    } finally {
      setSaving(false);
    }
  };

  if (active === 'requests') {
    const requests = p.bookings.filter((booking) => booking.status === 'Pending');
    return <><Title eyebrow="New opportunities">Match requests</Title>{requests.length ? <div className="space-y-3">{requests.map((booking) => <div key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><b className="text-sm">{booking.provider}</b><p className="mt-1 text-xs text-slate-500">{booking.title} · ${booking.amount}</p></div><div className="flex items-center gap-2"><Badge tone="amber">Pending</Badge><Button outline onClick={() => void p.updateBooking(booking.id, 'Cancelled')}>Decline</Button><Button onClick={() => void p.updateBooking(booking.id, 'Accepted')}>Accept</Button></div></div>)}</div> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No pending match requests.</p>}</>;
  }

  if (active === 'schedule') return <><Title eyebrow="Plan your teaching week">Schedule & availability</Title><WeeklySchedule bookings={p.bookings} /></>;

  if (active === 'students') return <><Title eyebrow="Your teaching relationships">Active students</Title><Rows rows={p.bookings.filter((booking) => booking.status === 'Accepted').map((booking) => ({ name: booking.provider, detail: `${booking.title} · ${booking.date}`, status: 'Active' }))} /></>;

  if (active === 'subjects') return <>
    <Title eyebrow="Your teaching offer" action={<Button onClick={() => openEditor()}><Plus size={14} /> Add tutoring offer</Button>}>Subjects & rates</Title>
    {p.myListings.length ? <div className="grid gap-4 md:grid-cols-2">{p.myListings.map((listing) => <article key={listing.id} className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between"><b>{listing.title || listing.subject}</b><Badge tone={listing.verificationStatus === 'approved' ? 'green' : listing.verificationStatus === 'rejected' ? 'red' : 'amber'}>{listing.verificationStatus ?? 'pending'}</Badge></div>
      <p className="mt-2 text-sm text-slate-600">{listing.subject}</p><p className="mt-2 text-xs text-slate-500">{listing.location} · {listing.mode}</p><p className="mt-3 font-bold">${listing.price} <small className="font-normal text-slate-400">/ hour</small></p>
      <div className="mt-4 flex gap-2 border-t pt-3"><Button outline onClick={() => openEditor(listing)}>Edit offer</Button><Button className="bg-rose-700 hover:bg-rose-800" onClick={() => void p.deleteProviderListing(listing.id)}>Delete</Button></div>
    </article>)}</div> : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><p className="text-sm text-slate-500">Add a tutoring offer to appear in public searches.</p><Button className="mt-4" onClick={() => openEditor()}><Plus size={14} /> Add your first offer</Button></div>}
    {editorOpen && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/45 p-4"><form onSubmit={saveListing} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
      <div className="flex items-center justify-between"><h3 className="font-extrabold">{editing ? 'Edit tutoring offer' : 'Add a tutoring offer'}</h3><button type="button" onClick={() => setEditorOpen(false)} aria-label="Close dialog"><X size={18} /></button></div>
      <label className="mt-5 block text-xs font-bold">Offer title<input required maxLength={120} value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label>
      <label className="mt-4 block text-xs font-bold">Subjects<input required value={draft.subjects} onChange={(event) => setDraft((current) => ({ ...current, subjects: event.target.value }))} placeholder="Mathematics, Physics" className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold">City<input required value={draft.city} onChange={(event) => setDraft((current) => ({ ...current, city: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label><label className="text-xs font-bold">Learning format<select value={draft.mode} onChange={(event) => setDraft((current) => ({ ...current, mode: event.target.value as ListingDraft['mode'] }))} className="mt-1 h-11 w-full rounded-lg border bg-white px-3 text-sm font-normal"><option value="online">Online</option><option value="in-person">In person</option><option value="hybrid">Hybrid</option></select></label></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold">Hourly rate ($)<input required type="number" min="0" step="0.01" value={draft.price} onChange={(event) => setDraft((current) => ({ ...current, price: Number(event.target.value) }))} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label><label className="text-xs font-bold">Available places<input required type="number" min="1" step="1" value={draft.seatsTotal} onChange={(event) => setDraft((current) => ({ ...current, seatsTotal: Number(event.target.value) }))} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label></div>
      <div className="mt-6 flex justify-end gap-2"><Button outline onClick={() => setEditorOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create offer'}</Button></div>
    </form></div>}
  </>;

  if (active === 'earnings') {
    const completed = p.bookings.filter((booking) => booking.status === 'Completed');
    const total = completed.reduce((sum, booking) => sum + booking.amount, 0);
    return <><Title eyebrow="Booking-based totals">Earnings & payouts</Title>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Completed booking value" value={`$${total.toFixed(2)}`} note={`${completed.length} completed bookings`} icon={DollarSign} />
        <Stat label="Accepted bookings" value={String(p.bookings.filter((booking) => booking.status === 'Accepted').length)} note="Scheduled with learners" icon={CalendarDays} />
        <Stat label="Total learners" value={String(new Set(p.bookings.map((booking) => booking.provider)).size)} note="From your booking history" icon={Users} />
      </div>
      <div className="mt-5"><Rows rows={p.bookings.map((booking) => ({ name: booking.provider, detail: `${booking.title} · $${booking.amount}`, status: booking.status }))} /></div>
      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500"><Activity size={15} /> Payouts are not processed in this prototype.</div>
    </>;
  }

  if (active === 'reviews') {
    const average = p.reviews.length
      ? (p.reviews.reduce((total, review) => total + review.rating, 0) / p.reviews.length).toFixed(1)
      : '—';
    const distribution = [5, 4, 3, 2, 1].map((rating) => ({
      rating,
      count: p.reviews.filter((review) => review.rating === rating).length,
    }));

    return <>
      <Title eyebrow="Feedback from learners">Ratings & reviews · {average}</Title>
      {p.reviews.length ? <>
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label="Average rating" value={`${average} / 5`} note="Across verified learner reviews" icon={Star} />
          <Stat label="Verified reviews" value={String(p.reviews.length)} note="From completed bookings" icon={Users} />
        </div>
        <section className="mt-5 max-w-3xl rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-extrabold">Rating breakdown</h3>
          <div className="mt-4 space-y-3">
            {distribution.map(({ rating, count }) => <div key={rating} className="grid grid-cols-[2rem_1fr_2rem] items-center gap-3 text-xs">
              <span className="flex items-center gap-1 font-semibold">{rating}<Star size={12} className="fill-amber-400 text-amber-400" /></span>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-400" style={{ width: `${count / p.reviews.length * 100}%` }} /></div>
              <span className="text-right text-slate-500">{count}</span>
            </div>)}
          </div>
        </section>
        <div className="mt-5 max-w-3xl space-y-3">
          {p.reviews.map((review) => <article key={review.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div><b className="text-sm">{review.studentName}</b><p className="mt-1 text-xs text-slate-500">{review.listingTitle}</p></div>
              <span className="shrink-0 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{review.text}</p>
            <small className="mt-2 block text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</small>
          </article>)}
        </div>
      </> : <div className="max-w-2xl rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <Star className="mx-auto text-amber-400" />
        <p className="mt-3 text-sm text-slate-600">No learner reviews yet. Reviews appear after a student completes a booking.</p>
        <Button outline className="mt-4" onClick={() => p.setActive('students')}>View active students</Button>
      </div>}
    </>;
  }
  return null;
}
