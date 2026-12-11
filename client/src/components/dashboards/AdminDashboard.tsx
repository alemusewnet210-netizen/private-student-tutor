import { useState } from 'react';
import { Check, Plus, Search, Send } from 'lucide-react';
import { roleNavigation as config, roles } from '../../config/roleNavigation';
import type { DashboardProps, Person } from '../../types';
import { defaultEnabledMatchingCategories, defaultMatchingCategories, readStoredStringList } from '../../data/matchingCategories';
import { readPrototypeSettings, writePrototypeSetting } from '../../data/prototypeSettings';
import { Badge, Button, Title } from '../ui/Primitives';
import { Rows } from './DashboardWidgets';


const inquiryTopics = {
  finding_learning: 'Finding a tutor or program',
  provider_profile: 'Provider profile',
  account_help: 'Account help',
  other: 'Other',
};

export function AdminDashboard({ p }: { p: DashboardProps }) {
  const { active, setNotice } = p;
  const heading = config.admin.nav.find((item) => item.id === active)?.label ?? 'Overview';
  const [userRole, setUserRole] = useState('all');
  const [announcement, setAnnouncement] = useState('');
  const [announcements, setAnnouncements] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sb_announcements') || '[]') as unknown;
      return Array.isArray(saved) && saved.every((item) => typeof item === 'string') ? saved : [];
    } catch {
      return [];
    }
  });
  const [categories, setCategories] = useState(() => readStoredStringList('sb_matching_categories', defaultMatchingCategories));
  const [newCategory, setNewCategory] = useState('');
  const [enabledCategories, setEnabledCategories] = useState(() => readStoredStringList('sb_enabled_categories', defaultEnabledMatchingCategories));
  const [settings, setSettings] = useState<Record<string, boolean>>(readPrototypeSettings);
  const saveCategoryConfiguration = (nextCategories: string[], nextEnabled: string[], message: string) => {
    setCategories(nextCategories);
    setEnabledCategories(nextEnabled);
    try {
      localStorage.setItem('sb_matching_categories', JSON.stringify(nextCategories));
      localStorage.setItem('sb_enabled_categories', JSON.stringify(nextEnabled));
      setNotice(message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not save category settings on this device.');
    }
  };

  if (active === 'transactions') return <><Title eyebrow="Platform activity">{heading}</Title><Rows rows={p.bookings.map((booking) => ({ name: booking.provider, detail: `${booking.title} · ${booking.date} · $${booking.amount}`, status: booking.status }))} /></>;

  if (active === 'users') {
    const filteredPeople = p.people.filter((person) =>
      (userRole === 'all' || person.role === userRole)
      && `${person.name} ${person.email}`.toLowerCase().includes(p.query.toLowerCase())
    );
    return <><Title eyebrow="Platform directory">User management</Title>
      <div className="mb-4 flex flex-wrap gap-2">
        <label className="flex h-10 min-w-48 flex-1 items-center gap-2 rounded-lg border bg-white px-3"><Search size={15} /><input value={p.query} onChange={(event) => p.setQuery(event.target.value)} placeholder="Search name or email" className="w-full text-sm outline-none" /></label>
        <select value={userRole} onChange={(event) => setUserRole(event.target.value)} className="rounded-lg border bg-white px-3 text-sm"><option value="all">All roles</option>{roles.map((role) => <option key={role} value={role}>{config[role].label}</option>)}</select>
      </div>
      {filteredPeople.length ? <div className="rounded-xl border bg-white">{filteredPeople.map((person) => {
        const nextStatus: Person['status'] = person.status === 'Suspended' ? 'Active' : 'Suspended';
        return <div key={person.id} className="flex flex-wrap items-center justify-between gap-3 border-b p-4 last:border-0">
          <span><b className="text-sm">{person.name}</b><small className="block text-xs text-slate-500">{person.email} · {config[person.role].label}</small></span>
          <span className="flex items-center gap-2"><Badge tone={person.status === 'Active' ? 'green' : person.status === 'Pending' ? 'amber' : 'red'}>{person.status}</Badge><Button outline disabled={person.role === 'admin'} onClick={() => void p.updatePersonStatus(person, nextStatus)}>{nextStatus === 'Active' ? 'Restore' : 'Suspend'}</Button></span>
        </div>;
      })}</div> : <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-500">No accounts match your search.</p>}
    </>;
  }

  if (active === 'inquiries') return <>
    <Title eyebrow="Public contact form submissions">Contact inquiries</Title>
    <p className="mb-4 text-sm text-slate-500">Review messages sent from the public contact page and update their status.</p>
    {p.inquiries.length ? <div className="space-y-3">{p.inquiries.map((inquiry) => <article key={inquiry.id} className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="font-bold">{inquiry.name} <span className="font-normal text-slate-500">· {inquiry.email}</span></h2><p className="mt-1 text-xs text-slate-500">{inquiryTopics[inquiry.topic]} · {new Date(inquiry.createdAt).toLocaleString()}</p></div>
        <div className="flex items-center gap-2"><Badge tone={inquiry.status === 'open' ? 'amber' : 'green'}>{inquiry.status}</Badge><Button outline onClick={() => void p.updateInquiryStatus(inquiry.id, inquiry.status === 'open' ? 'resolved' : 'open')}>{inquiry.status === 'open' ? 'Mark resolved' : 'Reopen'}</Button></div>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{inquiry.message}</p>
    </article>)}</div> : <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-500">No contact inquiries have been submitted.</p>}
  </>;

  if (active === 'approvals') return <><Title eyebrow="Trust & safety">Verification & approvals</Title>
    {p.listings.length ? <div className="space-y-3">{p.listings.map((listing) => {
      const status = listing.verificationStatus ?? (listing.verified ? 'approved' : 'pending');
      return <div key={listing.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-3"><img src={listing.image} alt="" className="size-11 rounded-lg object-cover" /><div><b className="text-sm">{listing.name}</b><p className="mt-1 text-xs text-slate-500">{listing.role === 'center' ? 'Training center' : 'Tutor'} · {listing.subject}</p></div></div>
        <div className="flex items-center gap-2"><Badge tone={status === 'approved' ? 'green' : status === 'pending' ? 'amber' : 'red'}>{status}</Badge>
          {status !== 'approved' && <Button onClick={() => void p.updateListingStatus(listing.id, 'approved')}>Approve <Check size={14} /></Button>}
          {status !== 'rejected' && <Button outline onClick={() => void p.updateListingStatus(listing.id, 'rejected')}>Reject</Button>}
        </div>
      </div>;
    })}</div> : <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-500">No listings are waiting for review.</p>}
  </>;

  if (active === 'categories') return <><Title eyebrow="Help people find the right fit">Matching categories & rules</Title>
    <p className="mb-4 text-sm text-slate-500">Enabled categories appear as quick-search options on the public homepage. Changes are saved on this device.</p>
    <div className="grid gap-3 md:grid-cols-2">{categories.map((category) => <label key={category} className="flex items-center justify-between rounded-xl border bg-white p-4"><span className="text-sm font-bold">{category}</span><input type="checkbox" checked={enabledCategories.includes(category)} onChange={(event) => {
      const updated = event.target.checked ? [...new Set([...enabledCategories, category])] : enabledCategories.filter((item) => item !== category);
      saveCategoryConfiguration(categories, updated, `Category "${category}" ${event.target.checked ? 'enabled' : 'disabled'}.`);
    }} className="accent-emerald-800" /></label>)}</div>
    <form onSubmit={(event) => { event.preventDefault(); const value = newCategory.trim(); if (!value) return; if (categories.some((category) => category.toLowerCase() === value.toLowerCase())) { setNotice(`Category "${value}" already exists.`); return; } saveCategoryConfiguration([...categories, value], [...enabledCategories, value], `Category "${value}" added and enabled.`); setNewCategory(''); }} className="mt-4 flex gap-2">
      <input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} required placeholder="Add a category" className="h-10 flex-1 rounded-lg border bg-white px-3 text-sm" />
      <Button type="submit"><Plus size={14} /> Add category</Button>
    </form>
  </>;

  if (active === 'disputes') {
    const disputedBookings = p.bookings.filter((booking) => booking.escrowStatus === 'disputed');
    return <><Title eyebrow="Resolution desk">Reports & disputes</Title>
      <p className="mb-4 text-sm text-slate-500">Review learner-reported booking issues and record a resolution.</p>
      {disputedBookings.length ? <div className="space-y-3">{disputedBookings.map((booking) => <article key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div><b className="text-sm">{booking.provider} · {booking.title}</b><p className="mt-1 text-xs text-slate-500">{booking.date} · ${booking.amount} · Booking {booking.id}</p></div>
        <div className="flex items-center gap-2"><Button outline onClick={() => void p.updateEscrowStatus(booking.id, 'refunded')}>Refund learner</Button><Button onClick={() => void p.updateEscrowStatus(booking.id, 'released')}>Release to provider</Button></div>
      </article>)}</div> : <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-500">No bookings are waiting for dispute review.</p>}
    </>;
  }

  if (active === 'announcements') return <><Title eyebrow="Platform communication">Announcements</Title>
    <form onSubmit={(event) => { event.preventDefault(); const value = announcement.trim(); if (!value) return; const updated = [value, ...announcements]; setAnnouncements(updated); localStorage.setItem('sb_announcements', JSON.stringify(updated)); setAnnouncement(''); setNotice('Announcement saved on this device.'); }} className="mb-4 flex gap-2 rounded-xl border bg-white p-4"><input value={announcement} onChange={(event) => setAnnouncement(event.target.value)} required placeholder="Write a platform announcement..." className="flex-1 text-sm outline-none" /><Button type="submit">Publish <Send size={14} /></Button></form>
    <Rows rows={announcements.map((item) => ({ name: item, detail: 'Platform announcement', status: 'Active' }))} />
  </>;

  if (active === 'settings') return <><Title eyebrow="Platform configuration">System settings</Title><p className="mb-4 text-sm text-slate-500">These prototype controls affect this browser only. Payments are not processed by this system.</p><div className="max-w-3xl space-y-3">{[
    { name: 'New provider applications', description: 'Allow new tutors and training centers to register.', defaultValue: true },
    { name: 'Automatic match suggestions', description: 'Show recommended learning options on student dashboards.', defaultValue: true },
    { name: 'Booking notifications', description: 'Show booking activity in the dashboard notification bell.', defaultValue: true },
  ].map(({ name: setting, description, defaultValue }) => {
    const enabled = settings[setting] ?? defaultValue;
    return <label key={setting} className="flex items-center justify-between rounded-xl border bg-white p-4"><span><b className="block text-sm">{setting}</b><small className="text-xs text-slate-500">{description}</small></span><input type="checkbox" checked={enabled} onChange={(event) => { const next = event.target.checked; try { const updated = writePrototypeSetting(setting, next); setSettings(updated); setNotice(`${setting} ${next ? 'enabled' : 'disabled'}.`); } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not save this prototype setting.'); } }} className="accent-emerald-800" /></label>;
  })}</div></>;

  return <><Title eyebrow="Workspace">{heading}</Title><p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-500">Select a section from the workspace navigation.</p></>;
}
