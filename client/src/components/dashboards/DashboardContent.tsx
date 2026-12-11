import { useState, type FormEvent } from 'react';
import { Activity, ArrowRight, BookOpen, Bookmark, CalendarDays, Check, Clock3, DollarSign, GraduationCap, Heart, MessageCircle, RefreshCw, Search, Send, ShieldCheck, Star, Users } from 'lucide-react';
import type { DashboardProps, Role } from '../../types';
import { roleNavigation as config } from '../../config/roleNavigation';
import { readPrototypeSetting } from '../../data/prototypeSettings';
import { Button, Title } from '../ui/Primitives';
import { Rows, Stat } from './DashboardWidgets';
import { StudentDashboard } from './StudentDashboard';
import { TutorDashboard } from './TutorDashboard';
import { TrainingCenterDashboard } from './TrainingCenterDashboard';
import { AdminDashboard } from './AdminDashboard';

type Metric = { label: string; value: string; note: string; icon: typeof Users };

function metricsFor(p: DashboardProps): Metric[] {
  const { user, bookings, saved, listings, people, myListings } = p;
  const role = user.role;
  if (role === 'student') return [
    { label: 'Confirmed bookings', value: String(bookings.filter((booking) => booking.status === 'Accepted').length), note: 'Your scheduled learning', icon: CalendarDays },
    { label: 'Booking requests', value: String(bookings.length), note: 'Your learning requests', icon: Heart },
    { label: 'Saved providers', value: String(saved.length), note: 'Your shortlist', icon: Bookmark },
    { label: 'Available options', value: String(listings.length), note: 'Approved public listings', icon: Search },
  ];
  if (role === 'tutor') return [
    { label: 'Active learners', value: String(bookings.filter((booking) => booking.status === 'Accepted').length), note: 'Accepted bookings', icon: Users },
    { label: 'Pending requests', value: String(bookings.filter((booking) => booking.status === 'Pending').length), note: 'Needs your response', icon: MessageCircle },
    { label: 'Completed value', value: `$${bookings.filter((booking) => booking.status === 'Completed').reduce((total, booking) => total + booking.amount, 0)}`, note: 'From completed bookings', icon: DollarSign },
    { label: 'Tutoring offers', value: String(myListings.length), note: 'Your published listings', icon: BookOpen },
  ];
  if (role === 'center') return [
    { label: 'Programs listed', value: String(myListings.length), note: 'Your course catalog', icon: BookOpen },
    { label: 'Pending enrollments', value: String(bookings.filter((booking) => booking.status === 'Pending').length), note: 'Needs your response', icon: Users },
    { label: 'Accepted learners', value: String(bookings.filter((booking) => booking.status === 'Accepted').length), note: 'Confirmed enrollments', icon: GraduationCap },
    { label: 'Completed value', value: `$${bookings.filter((booking) => booking.status === 'Completed').reduce((total, booking) => total + booking.amount, 0)}`, note: 'From completed bookings', icon: DollarSign },
  ];
  return [
    { label: 'Registered accounts', value: String(people.length), note: 'Across all roles', icon: Users },
    { label: 'Approved listings', value: String(listings.filter((listing) => listing.verified).length), note: 'Public provider offers', icon: ShieldCheck },
    { label: 'Pending reviews', value: String(listings.filter((listing) => listing.verificationStatus === 'pending').length), note: 'Provider approvals', icon: Clock3 },
    { label: 'Booking value', value: `$${bookings.reduce((total, booking) => total + booking.amount, 0)}`, note: `${bookings.length} recorded bookings`, icon: Activity },
  ];
}

export function DashboardContent(p: DashboardProps) {
  const { user, active, setActive, setNotice } = p;
  const role: Role = user.role;
  const firstName = user.name.replace(/^(?:(?:Dr|Mr|Mrs|Ms|Prof)\.?\s+)/i, '').trim().split(/\s+/)[0] || user.name;
  const [selectedConversationId, setSelectedConversationId] = useState('');
  const [selectedListingId, setSelectedListingId] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [conversationSearch, setConversationSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [reviewBookingId, setReviewBookingId] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileFields, setProfileFields] = useState<Record<string, string>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`sb_profile:${user.email}`) || '{}') as unknown;
      return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved as Record<string, string> : {};
    } catch {
      return {};
    }
  });
  const heading = config[role].nav.find((item) => item.id === active)?.label ?? 'Overview';

  if (active === 'overview') {
    const suggestionsEnabled = role !== 'student' || readPrototypeSetting('Automatic match suggestions', true);
    const suggestions = suggestionsEnabled ? p.listings.slice(0, 3) : [];
    const attentionRows = role === 'tutor' || role === 'center'
      ? p.bookings.filter((booking) => booking.status === 'Pending').map((booking) => ({ name: booking.provider, detail: `${booking.title} · ${booking.date}`, status: booking.status }))
      : role === 'admin'
        ? p.listings.filter((listing) => listing.verificationStatus === 'pending').slice(0, 3).map((listing) => ({ name: listing.name, detail: `${listing.role} · ${listing.subject}`, status: 'Pending' }))
        : p.bookings.map((booking) => ({ name: booking.provider, detail: `${booking.title} · ${booking.date}`, status: booking.status })).slice(0, 3);
    const destination = role === 'student' ? 'matching' : role === 'tutor' ? 'requests' : role === 'center' ? 'enrollments' : 'approvals';
    const upcoming = p.bookings.filter((booking) => booking.status === 'Accepted').slice(0, 4);
    return <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm text-slate-500">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p><h2 className="mt-1 text-2xl font-extrabold">Welcome, {firstName}.</h2><p className="mt-1 text-sm text-slate-500">{role === 'student' ? 'Your learning, in motion.' : role === 'tutor' ? 'Teach with purpose.' : role === 'center' ? 'Grow your learning community.' : 'Platform activity at a glance.'}</p></div>
        {role === 'student' && <Button onClick={() => setActive('matching')}><Search size={15} /> Find a match</Button>}
        {role === 'center' && <Button onClick={() => setActive('programs')}><BookOpen size={15} /> Manage programs</Button>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metricsFor(p).map(({ label, value, note, icon: Icon }) => <Stat key={label} label={label} value={value} note={note} icon={Icon} />)}</div>
      <div className="mt-5 grid gap-4 xl:grid-cols-[1.3fr_.7fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <Title eyebrow={role === 'student' ? 'A good place to start' : 'Needs your attention'} action={<button onClick={() => setActive(destination)} className="text-xs font-bold text-emerald-800">View all <ArrowRight size={14} className="inline" /></button>}>{role === 'student' ? 'Learning options' : role === 'tutor' ? 'Match requests' : role === 'center' ? 'Enrollment requests' : 'Provider approvals'}</Title>
          {role === 'student' ? <div className="space-y-2">{suggestions.map((listing) => <button key={listing.id} onClick={() => setActive('matching')} className="flex w-full items-center gap-3 rounded-lg border border-slate-100 p-3 text-left hover:bg-slate-50"><img src={listing.image} alt="" className="size-11 rounded-lg object-cover" /><span className="min-w-0 flex-1"><b className="block truncate text-sm">{listing.name}</b><small className="text-xs text-slate-500">{listing.subject}</small></span><b className="text-sm">${listing.price}</b></button>)}{!suggestions.length && <p className="text-sm text-slate-500">{suggestionsEnabled ? 'Approved listings will appear here.' : 'Automatic suggestions are disabled. Use Find tutors & centers to search manually.'}</p>}</div> : <Rows rows={attentionRows} />}
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <Title eyebrow="Confirmed activity">{role === 'student' ? 'Upcoming learning' : 'Upcoming bookings'}</Title>
          {upcoming.length ? upcoming.map((booking) => <div key={booking.id} className="border-l-2 border-emerald-600 py-2 pl-3"><small className="font-bold text-slate-400">{booking.date}</small><p className="text-sm font-bold">{booking.title}</p><small className="text-xs text-slate-500">{booking.provider}</small></div>) : <p className="text-sm text-slate-500">Accepted bookings will appear here.</p>}
          <button onClick={() => setActive(role === 'student' ? 'bookings' : role === 'tutor' ? 'students' : role === 'center' ? 'enrollments' : 'transactions')} className="mt-4 w-full border-t border-slate-100 pt-3 text-left text-xs font-bold text-emerald-800">View booking activity <ArrowRight size={14} className="inline" /></button>
        </section>
      </div>
    </>;
  }

  if (active === 'messages') {
    const selectedThread = p.conversations.find((thread) => thread.id === selectedConversationId)
      ?? p.conversations.find((thread) => thread.listingId === selectedListingId);
    const selectedBooking = p.bookings.find((booking) => booking.id === selectedBookingId);
    const selectedListing = role === 'student' ? p.listings.find((listing) => listing.id === selectedListingId) : undefined;
    const currentListingId = selectedThread?.listingId ?? selectedListing?.id ?? selectedBooking?.listingId ?? '';
    const currentMessages = selectedThread?.messages ?? [];
    const listingContacts = role === 'student'
      ? p.listings
        .filter((listing) => `${listing.name} ${listing.title ?? ''} ${listing.subject}`.toLowerCase().includes(conversationSearch.toLowerCase()))
        .map((listing) => ({
          id: listing.id,
          listingId: listing.id,
          bookingId: undefined as string | undefined,
          conversationId: p.conversations.find((thread) => thread.listingId === listing.id)?.id ?? '',
          name: listing.name,
          detail: listing.title || listing.subject,
        }))
      : [];
    const bookingContacts = role === 'student' ? [] : p.bookings
      .filter((booking) => Boolean(booking.listingId))
      .filter((booking) => `${booking.provider} ${booking.title}`.toLowerCase().includes(conversationSearch.toLowerCase()))
      .map((booking) => ({
        id: `booking:${booking.id}`,
        listingId: booking.listingId ?? '',
        bookingId: booking.id,
        conversationId: p.conversations.find((thread) => thread.listingId === booking.listingId)?.id ?? '',
        name: booking.provider,
        detail: `${booking.title} · ${booking.status}`,
      }));
    const primaryContacts = role === 'student' ? listingContacts : bookingContacts;
    const existingContacts = p.conversations
      .filter((thread) => !primaryContacts.some((contact) => contact.listingId === thread.listingId))
      .filter((thread) => `${thread.studentName} ${thread.listingTitle}`.toLowerCase().includes(conversationSearch.toLowerCase()))
      .map((thread) => ({
        id: thread.id,
        listingId: thread.listingId,
        bookingId: undefined as string | undefined,
        conversationId: thread.id,
        name: role === 'student' ? thread.providerName : thread.studentName,
        detail: thread.listingTitle,
      }));
    const contacts = [...primaryContacts, ...existingContacts];
    const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const body = draft.trim();
      if (!body || !currentListingId) return;
      const messageInput = selectedThread
        ? { conversationId: selectedThread.id, body }
        : role === 'student'
          ? { listingId: currentListingId, body }
          : selectedBooking
            ? { bookingId: selectedBooking.id, body }
            : undefined;
      if (!messageInput) return;
      const result = await p.sendMessage(messageInput);
      if (result) {
        setSelectedConversationId(result.id);
        setSelectedListingId(result.listingId);
        setDraft('');
      }
    };
    return <>
      <Title eyebrow="Messages between students and providers" action={<Button outline onClick={() => void p.refreshConversations()}><RefreshCw size={14} /> Refresh</Button>}>Messages</Title>
      <div className="grid min-h-[430px] overflow-hidden rounded-xl border border-slate-200 bg-white md:grid-cols-[250px_1fr]">
        <aside className="border-b border-slate-100 p-3 md:border-b-0 md:border-r">
          <label className="flex h-9 items-center gap-2 rounded-lg bg-slate-50 px-2"><Search size={14} /><input value={conversationSearch} onChange={(event) => setConversationSearch(event.target.value)} placeholder={role === 'student' ? 'Search providers' : 'Search learners'} className="w-full bg-transparent text-xs outline-none" /></label>
          {contacts.map((contact) => <button key={contact.id} onClick={() => { setSelectedListingId(contact.listingId); setSelectedBookingId(contact.bookingId ?? ''); setSelectedConversationId(contact.conversationId); }} className={`mt-2 block w-full rounded-lg p-3 text-left text-xs font-bold ${currentListingId === contact.listingId ? 'bg-emerald-50 text-emerald-900' : 'hover:bg-slate-50'}`}>{contact.name}<small className="mt-1 block truncate font-normal text-slate-400">{contact.detail}</small></button>)}
          {!contacts.length && <div className="p-3"><p className="text-xs text-slate-500">{role === 'student' ? 'No providers match your search.' : 'Learners with an active booking will appear here.'}</p>{role !== 'student' && <Button outline className="mt-3 w-full px-2 text-xs" onClick={() => setActive(role === 'tutor' ? 'requests' : 'enrollments')}>View {role === 'tutor' ? 'match requests' : 'enrollments'}</Button>}</div>}
        </aside>
        <section className="flex min-h-[360px] flex-col">
          <div className="border-b border-slate-100 p-4 text-sm font-bold">{selectedThread ? role === 'student' ? selectedThread.providerName : selectedThread.studentName : selectedListing?.name ?? selectedBooking?.provider ?? 'Select a conversation'}<small className="ml-2 text-xs font-normal text-slate-400">{selectedThread?.listingTitle ?? selectedListing?.title ?? selectedListing?.subject ?? selectedBooking?.title ?? ''}</small></div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">{currentMessages.map((message) => <div key={message.id} className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${message.isMine ? 'ml-auto bg-emerald-800 text-white' : 'bg-slate-100 text-slate-800'}`}><b className="mb-1 block">{message.senderName}</b><p className="whitespace-pre-wrap">{message.body}</p><small className="mt-1 block opacity-70">{new Date(message.createdAt).toLocaleString()}</small></div>)}
            {selectedListing && !selectedThread && <p className="text-sm text-slate-500">Start a conversation with {selectedListing.name} about {selectedListing.title || selectedListing.subject}.</p>}
            {selectedBooking && !selectedThread && <p className="text-sm text-slate-500">Start a conversation with {selectedBooking.provider} about {selectedBooking.title}.</p>}
          </div>
          <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-100 p-3"><input value={draft} onChange={(event) => setDraft(event.target.value)} disabled={!currentListingId} maxLength={2000} placeholder={currentListingId ? 'Write a message...' : 'Select a provider or conversation first'} className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm disabled:bg-slate-50" /><Button type="submit" disabled={!currentListingId || !draft.trim()} className="size-10 min-h-10 px-0"><Send size={15} /></Button></form>
        </section>
      </div>
    </>;
  }

  if (active === 'reviews') {
    const reviewedBookingIds = new Set(p.reviews.map((item) => item.bookingId));
    const reviewableBookings = p.bookings.filter((booking) => booking.status === 'Completed' && !reviewedBookingIds.has(booking.id));
    const submitReview = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!reviewBookingId || !rating) {
        setNotice('Select a completed booking and choose a star rating.');
        return;
      }
      const saved = await p.submitReview({ bookingId: reviewBookingId, rating, text: review.trim() });
      if (saved) {
        setReviewBookingId('');
        setReview('');
        setRating(0);
      }
    };
    if (role === 'student') return <>
      <Title eyebrow="Feedback after a completed booking">My reviews</Title>
      {reviewableBookings.length ? <form onSubmit={submitReview} className="max-w-2xl rounded-xl border border-slate-200 bg-white p-5">
        <b>Review a completed learning session</b>
        <label className="mt-4 block text-xs font-bold">Completed booking<select required value={reviewBookingId} onChange={(event) => setReviewBookingId(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"><option value="">Choose a booking</option>{reviewableBookings.map((booking) => <option key={booking.id} value={booking.id}>{booking.provider} · {booking.title}</option>)}</select></label>
        <div className="my-4 flex gap-1 text-amber-400">{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} aria-label={`${value} stars`} aria-pressed={rating === value} onClick={() => setRating(value)}><Star size={22} fill={rating >= value ? 'currentColor' : 'none'} /></button>)}</div>
        <textarea value={review} onChange={(event) => setReview(event.target.value)} required maxLength={1500} rows={3} placeholder="Share what went well..." className="w-full rounded-lg border border-slate-200 p-3 text-sm" />
        <Button type="submit" disabled={!reviewBookingId || !rating} className="mt-3">Submit review</Button>
      </form> : <div className="max-w-2xl rounded-xl border border-dashed border-slate-300 bg-white p-6"><p className="text-sm text-slate-600">{p.bookings.some((booking) => booking.status === 'Completed') ? 'You have reviewed all completed bookings.' : 'Reviews are available after a booking is completed.'}</p>{!p.bookings.some((booking) => booking.status === 'Completed') && <Button outline className="mt-3" onClick={() => setActive('bookings')}>View my bookings</Button>}</div>}
      {p.reviews.length > 0 && <section className="mt-5 max-w-2xl space-y-3"><h3 className="text-sm font-extrabold">Submitted reviews</h3>{p.reviews.map((item) => <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4"><b className="text-sm">{item.providerName} · {item.listingTitle}</b><p className="mt-2 text-amber-400">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</p><p className="mt-2 text-sm text-slate-700">{item.text}</p><small className="mt-2 block text-xs text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</small></article>)}</section>}
    </>;
    const average = p.reviews.length ? (p.reviews.reduce((total, item) => total + item.rating, 0) / p.reviews.length).toFixed(1) : '—';
    return <>
      <Title eyebrow="Feedback from learners">Ratings & reviews · {average}</Title>
      {p.reviews.length ? <div className="max-w-3xl space-y-3">{p.reviews.map((item) => <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-start justify-between gap-3"><div><b className="text-sm">{item.studentName}</b><p className="mt-1 text-xs text-slate-500">{item.listingTitle}</p></div><span className="text-amber-400">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</span></div><p className="mt-3 text-sm text-slate-700">{item.text}</p><small className="mt-2 block text-xs text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</small></article>)}</div> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Completed students can leave verified reviews here.</p>}
    </>;
  }

  if (active === 'profile') {
    if (role === 'admin') return <>
      <Title eyebrow="Platform account">Administrator profile</Title>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm font-bold">{user.name}</p><p className="mt-1 text-sm text-slate-500">{user.email}</p><p className="mt-4 text-xs text-slate-500">Administrator access is managed by the platform and cannot be changed here.</p></div>
    </>;
    const fields = role === 'student'
      ? [['gradeLevel', 'Grade or level'], ['city', 'City'], ['subjectsInterested', 'Subjects of interest'], ['learningGoals', 'Learning goals'], ['learningMode', 'Learning mode']]
      : role === 'tutor'
        ? [['city', 'City'], ['subjects', 'Subjects'], ['qualifications', 'Qualifications'], ['experienceYears', 'Years teaching'], ['hourlyRate', 'Hourly rate']]
        : [['city', 'City'], ['address', 'Address'], ['description', 'Description'], ['accreditation', 'Accreditation']];
    const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      try {
        await p.updateProfile(profileFields);
        localStorage.setItem(`sb_profile:${user.email}`, JSON.stringify(profileFields));
        setProfileSaved(true);
      } catch (error) {
        setNotice(error instanceof Error ? error.message : 'Could not save profile changes.');
      }
    };
    return <>
      <Title eyebrow="Your details and preferences">{role === 'student' ? 'Learning profile' : role === 'center' ? 'Profile & accreditation' : role === 'tutor' ? 'Profile & verification' : 'Administrator profile'}</Title>
      <form onSubmit={saveProfile} className="grid max-w-3xl gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
        <label className="text-xs font-bold">Full name<input readOnly value={user.name} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-normal" /></label>
        <label className="text-xs font-bold">Email<input readOnly value={user.email} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-normal" /></label>
        {fields.map(([key, label]) => <label key={key} className="text-xs font-bold">{label}
          {key === 'learningMode' ? <select value={profileFields[key] || 'hybrid'} onChange={(event) => setProfileFields((current) => ({ ...current, [key]: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"><option value="online">Online</option><option value="in-person">In person</option><option value="hybrid">Hybrid</option></select>
            : <input type={key === 'experienceYears' || key === 'hourlyRate' ? 'number' : 'text'} min={key === 'experienceYears' || key === 'hourlyRate' ? '0' : undefined} value={profileFields[key] ?? ''} onChange={(event) => setProfileFields((current) => ({ ...current, [key]: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" />}
        </label>)}
        <div className="sm:col-span-2"><Button type="submit">{profileSaved ? 'Saved' : 'Save preferences'} <Check size={14} /></Button><p className="mt-2 text-xs text-slate-400">Preferences are saved in this browser prototype.</p></div>
      </form>
    </>;
  }

  if (role === 'student') return <StudentDashboard p={p} />;
  if (role === 'tutor') return <TutorDashboard p={p} />;
  if (role === 'center') return <TrainingCenterDashboard p={p} />;
  if (role === 'admin') return <AdminDashboard p={p} />;

  return <><Title eyebrow="Workspace">{heading}</Title><div className="rounded-xl border border-slate-200 bg-white p-7"><p className="text-sm text-slate-600">Select a workspace section from the navigation.</p><Button className="mt-4" onClick={() => setActive('overview')}>Back to overview <ArrowRight size={14} /></Button></div></>;
}
