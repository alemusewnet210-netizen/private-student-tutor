import { useState, type FormEvent } from 'react';
import type { DashboardProps, Listing, ListingDraft } from '../../types';
import { Activity, BookOpen, Check, Plus, Star, Users, X } from 'lucide-react';
import { Badge, Button, Title } from '../ui/Primitives';
import { Rows, Stat, WeeklySchedule } from './DashboardWidgets';

function formValues(listing?: Listing): ListingDraft {
  const mode = listing?.mode === 'Online' ? 'online' : listing?.mode === 'In person' ? 'in-person' : 'hybrid';
  return {
    title: listing?.title || listing?.subject || '',
    subjects: listing?.subject || '',
    mode,
    city: listing?.location || '',
    price: listing?.price ?? 0,
    seatsTotal: listing?.seatsTotal ?? 20,
  };
}

export function TrainingCenterDashboard({ p }: { p: DashboardProps }) {
  const { active, setNotice } = p;
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [draft, setDraft] = useState<ListingDraft>(() => formValues());
  const [saving, setSaving] = useState(false);
  const [instructorFormOpen, setInstructorFormOpen] = useState(false);
  const [instructorName, setInstructorName] = useState('');
  const [instructorEmail, setInstructorEmail] = useState('');
  const [instructors, setInstructors] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sb_center_instructors') || '[]') as unknown;
      return Array.isArray(saved) && saved.every((item) => typeof item === 'string') ? saved : [];
    } catch {
      return [];
    }
  });

  const openEditor = (listing?: Listing) => {
    setEditing(listing ?? null);
    setDraft(formValues(listing));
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

  if (active === 'programs') return <>
    <Title eyebrow="Build your course catalog" action={<Button onClick={() => openEditor()}><Plus size={14} /> Add program</Button>}>Programs & courses</Title>
    {p.myListings.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{p.myListings.map((listing) => <article key={listing.id} className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between"><BookOpen className="text-emerald-800" /><Badge tone={listing.verificationStatus === 'approved' ? 'green' : listing.verificationStatus === 'rejected' ? 'red' : 'amber'}>{listing.verificationStatus ?? 'pending'}</Badge></div>
      <h3 className="mt-4 font-extrabold">{listing.title || listing.subject}</h3>
      <p className="mt-1 text-xs text-slate-500">{listing.location} · {listing.mode}</p>
      <p className="mt-3 text-sm font-bold">${listing.price} <small className="font-normal text-slate-400">/ course</small></p>
      <p className="mt-1 text-xs text-slate-500">{listing.seatsTotal ?? '—'} places</p>
      <div className="mt-4 flex gap-2 border-t pt-3"><Button outline className="flex-1" onClick={() => openEditor(listing)}>Edit</Button><Button className="bg-rose-700 hover:bg-rose-800" onClick={() => void p.deleteProviderListing(listing.id)}>Delete</Button></div>
    </article>)}</div> : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><p className="text-sm text-slate-500">You have not added any programs yet.</p><Button className="mt-4" onClick={() => openEditor()}><Plus size={14} /> Add your first program</Button></div>}
    {editorOpen && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/45 p-4"><form onSubmit={saveListing} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
      <div className="flex items-center justify-between"><h3 className="font-extrabold">{editing ? 'Edit program listing' : 'Add a training program'}</h3><button type="button" onClick={() => setEditorOpen(false)} aria-label="Close dialog"><X size={18} /></button></div>
      <label className="mt-5 block text-xs font-bold">Program title<input required maxLength={120} value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value, subjects: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label>
      <label className="mt-4 block text-xs font-bold">Subjects or skills<input required value={draft.subjects} onChange={(event) => setDraft((current) => ({ ...current, subjects: event.target.value }))} placeholder="Computer science, Python" className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold">City<input required value={draft.city} onChange={(event) => setDraft((current) => ({ ...current, city: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label><label className="text-xs font-bold">Learning format<select value={draft.mode} onChange={(event) => setDraft((current) => ({ ...current, mode: event.target.value as ListingDraft['mode'] }))} className="mt-1 h-11 w-full rounded-lg border bg-white px-3 text-sm font-normal"><option value="online">Online</option><option value="in-person">In person</option><option value="hybrid">Hybrid</option></select></label></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold">Course fee ($)<input required type="number" min="0" step="0.01" value={draft.price} onChange={(event) => setDraft((current) => ({ ...current, price: Number(event.target.value) }))} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label><label className="text-xs font-bold">Capacity<input required type="number" min="1" step="1" value={draft.seatsTotal} onChange={(event) => setDraft((current) => ({ ...current, seatsTotal: Number(event.target.value) }))} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label></div>
      <div className="mt-6 flex justify-end gap-2"><Button outline onClick={() => setEditorOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create program'}</Button></div>
    </form></div>}
  </>;

  if (active === 'enrollments') {
    const enrollments = p.bookings.filter((booking) => booking.status === 'Pending');
    return <><Title eyebrow="New learners">Enrollment requests</Title>{enrollments.length ? <div className="space-y-3">{enrollments.map((booking) => <div key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><b className="text-sm">{booking.provider}</b><p className="mt-1 text-xs text-slate-500">{booking.title} · ${booking.amount}</p></div><div className="flex items-center gap-2"><Badge tone="amber">Pending</Badge><Button outline onClick={() => void p.updateBooking(booking.id, 'Cancelled')}>Decline</Button><Button onClick={() => void p.updateBooking(booking.id, 'Accepted')}>Approve <Check size={14} /></Button></div></div>)}</div> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No pending enrollment requests.</p>}</>;
  }

  if (active === 'schedule') return <><Title eyebrow="Plan your center week">Class schedules</Title><WeeklySchedule bookings={p.bookings} /></>;

  if (active === 'instructors') return <>
    <Title eyebrow="Your teaching team" action={<Button onClick={() => setInstructorFormOpen(true)}><Plus size={14} /> Invite instructor</Button>}>Assigned tutors</Title>
    {instructors.length ? <Rows rows={instructors.map((item) => { const [name, email] = item.split('|'); return { name, detail: email, status: 'Invited' }; })} /> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No instructor invitations have been added.</p>}
    {instructorFormOpen && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/45 p-4"><form onSubmit={(event) => { event.preventDefault(); const updated = [`${instructorName.trim()}|${instructorEmail.trim()}`, ...instructors]; setInstructors(updated); localStorage.setItem('sb_center_instructors', JSON.stringify(updated)); setInstructorName(''); setInstructorEmail(''); setInstructorFormOpen(false); setNotice('Instructor invitation saved on this device.'); }} className="w-full max-w-md rounded-2xl bg-white p-6">
      <div className="flex items-center justify-between"><h3 className="font-extrabold">Invite an instructor</h3><button type="button" onClick={() => setInstructorFormOpen(false)} aria-label="Close dialog"><X size={18} /></button></div>
      <p className="mt-2 text-sm text-slate-500">Add an instructor to your prototype team list.</p>
      <label className="mt-5 block text-xs font-bold">Name<input required value={instructorName} onChange={(event) => setInstructorName(event.target.value)} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label>
      <label className="mt-4 block text-xs font-bold">Email<input required type="email" value={instructorEmail} onChange={(event) => setInstructorEmail(event.target.value)} className="mt-1 h-11 w-full rounded-lg border px-3 text-sm font-normal" /></label>
      <div className="mt-6 flex justify-end gap-2"><Button outline onClick={() => setInstructorFormOpen(false)}>Cancel</Button><Button type="submit">Save invitation</Button></div>
    </form></div>}
  </>;

  if (active === 'analytics') {
    const averageRating = p.reviews.length ? (p.reviews.reduce((total, review) => total + review.rating, 0) / p.reviews.length).toFixed(1) : '—';
    return <><Title eyebrow="Based on your activity">Center analytics</Title>
    <div className="grid gap-3 sm:grid-cols-2"><Stat label="Programs listed" value={String(p.myListings.length)} note="Your active catalog" icon={BookOpen} /><Stat label="Pending enrollments" value={String(p.bookings.filter((booking) => booking.status === 'Pending').length)} note="Waiting for your response" icon={Users} /><Stat label="Accepted enrollments" value={String(p.bookings.filter((booking) => booking.status === 'Accepted').length)} note="Confirmed learners" icon={Activity} /><Stat label="Learner ratings" value={averageRating} note={`${p.reviews.length} verified reviews`} icon={Star} /></div>
    <div className="mt-5"><Rows rows={p.bookings.map((booking) => ({ name: booking.provider, detail: `${booking.title} · ${booking.date}`, status: booking.status }))} /></div>
  </>;
  }
  return null;
}
