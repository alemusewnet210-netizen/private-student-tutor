import { useEffect, useState } from 'react';
import { demoUsers, initialPeople, initialPrograms, initialRequests, listings as demoListings } from './data/matchingData';
import type { Booking, ContactDraft, ContactInquiry, Conversation, Listing, ListingDraft, Page, Person, Program, Request, ReviewRecord, Role } from './types';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { PublicExperience } from './components/public/PublicExperience';
import { readPrototypeSetting } from './data/prototypeSettings';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = localStorage.getItem('sb_token');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const result = await response.json() as T & { message?: string };
  if (!response.ok) throw new Error(result.message || 'The request could not be completed.');
  return result;
}

function mapBooking(item: Record<string, unknown>, role: Role): Booking {
  const rawStatus = String(item.status ?? 'pending').toLowerCase();
  const status = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1) as Booking['status'];
  const createdAt = typeof item.createdAt === 'string' ? new Date(item.createdAt).toLocaleDateString() : 'To be scheduled';
  return {
    id: String(item._id ?? item.id ?? ''),
    listingId: String(item.listingId ?? ''),
    provider: role === 'student' ? String(item.providerName ?? '') : String(item.studentName ?? ''),
    title: String(item.listingTitle ?? 'Learning request'),
    date: createdAt,
    status,
    escrowStatus: ['released', 'refunded', 'disputed'].includes(String(item.escrowStatus)) ? item.escrowStatus as Booking['escrowStatus'] : 'held',
    amount: Number(item.amount ?? 0),
  };
}

function mapContactInquiry(item: Record<string, unknown>): ContactInquiry {
  return {
    id: String(item.id ?? item._id ?? ''),
    name: String(item.name ?? ''),
    email: String(item.email ?? ''),
    topic: item.topic as ContactInquiry['topic'],
    message: String(item.message ?? ''),
    status: item.status === 'resolved' ? 'resolved' : 'open',
    createdAt: String(item.createdAt ?? ''),
  };
}

function mapConversation(item: Record<string, unknown>): Conversation {
  const messages = Array.isArray(item.messages)
    ? item.messages.filter((message): message is Record<string, unknown> => Boolean(message) && typeof message === 'object').map((message) => ({
      id: String(message.id ?? message._id ?? ''),
      senderName: String(message.senderName ?? ''),
      body: String(message.body ?? ''),
      createdAt: String(message.createdAt ?? ''),
      isMine: message.isMine === true,
    }))
    : [];
  return {
    id: String(item.id ?? item._id ?? ''),
    listingId: String(item.listingId ?? ''),
    listingTitle: String(item.listingTitle ?? ''),
    providerName: String(item.providerName ?? ''),
    providerRole: item.providerRole === 'center' ? 'center' : 'tutor',
    studentName: String(item.studentName ?? ''),
    messages,
  };
}

function mapReview(item: Record<string, unknown>): ReviewRecord {
  return {
    id: String(item.id ?? item._id ?? ''),
    bookingId: String(item.bookingId ?? ''),
    listingId: String(item.listingId ?? ''),
    providerName: String(item.providerName ?? ''),
    studentName: String(item.studentName ?? ''),
    listingTitle: String(item.listingTitle ?? ''),
    rating: Number(item.rating ?? 0),
    text: String(item.text ?? ''),
    createdAt: String(item.createdAt ?? ''),
  };
}

function mapListing(item: Record<string, unknown>): Listing {
  const providerRole = item.providerType === 'center' ? 'center' : 'tutor';
  const modeValue = item.mode === 'online' ? 'Online' : item.mode === 'in-person' ? 'In person' : 'Hybrid';
  const fallback = demoListings.find((listing) => listing.role === providerRole);
  const createdAt = typeof item.createdAt === 'string' ? item.createdAt : undefined;
  const createdAtTime = createdAt ? Date.parse(createdAt) : NaN;
  const verificationStatus = item.kycStatus === 'approved' || item.kycStatus === 'rejected' ? item.kycStatus : 'pending';
  const now = Date.now();
  return {
    id: String(item._id ?? item.id ?? ''),
    title: String(item.title ?? ''),
    name: String(item.providerName ?? ''),
    role: providerRole,
    subject: Array.isArray(item.subjects) ? item.subjects.join(', ') : String(item.title ?? ''),
    location: String(item.city ?? ''),
    mode: modeValue,
    price: Number(item.price ?? 0),
    rating: Number(item.rating ?? 0).toFixed(1),
    image: fallback?.image ?? '',
    verified: verificationStatus === 'approved',
    verificationStatus,
    seatsTotal: Number.isInteger(item.seatsTotal) ? Number(item.seatsTotal) : undefined,
    createdAt,
    isNew: Number.isFinite(createdAtTime) && createdAtTime <= now && now - createdAtTime <= 7 * 24 * 60 * 60 * 1000,
  };
}

export default function App() {
  const [user, setUser] = useState<{ name: string; email: string; role: Role } | null>(() => {
    if (!localStorage.getItem('sb_token')) return null;
    try { return JSON.parse(localStorage.getItem('sb_prototype_user') || 'null') as { name: string; email: string; role: Role } | null; } catch { return null; }
  });
  const [page, setPage] = useState<Page>('home');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<Role>('student');
  const [active, setActive] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | 'tutor' | 'center'>('all');
  const [mode, setMode] = useState('Any mode');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [requests, setRequests] = useState<Request[]>(initialRequests);
  const [programs, setPrograms] = useState<Program[]>(initialPrograms);
  const [people, setPeople] = useState<Person[]>(initialPeople);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const value = JSON.parse(localStorage.getItem('sb_saved_listings') || '[]') as unknown;
      return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : [];
    } catch {
      return [];
    }
  });
  const [enrolled, setEnrolled] = useState<string[]>(['p1']);
  const [catalogListings, setCatalogListings] = useState<Listing[]>(demoListings);
  const [providerListings, setProviderListings] = useState<Listing[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);

  useEffect(() => {
    localStorage.setItem('sb_saved_listings', JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    fetch(`${API_BASE}/listings`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load live tutors and training centers.');
        return response.json() as Promise<Record<string, unknown>[]>;
      })
      .then((items) => setCatalogListings(items.map(mapListing)))
      .catch((error: unknown) => {
        setNotice(error instanceof Error ? error.message : 'Could not load live tutors and training centers.');
      });
  }, []);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    Promise.all([
      apiRequest<Record<string, unknown>[]>('/actors'),
      apiRequest<Record<string, unknown>[]>('/listings/admin'),
      apiRequest<Record<string, unknown>[]>('/contact/inquiries'),
    ]).then(([actors, listings, contactInquiries]) => {
      if (!active) return;
      setPeople(actors.map((actor) => ({
        id: String(actor.id),
        name: String(actor.name ?? ''),
        email: String(actor.email ?? ''),
        role: actor.role as Role,
        status: actor.status === 'suspended' ? 'Suspended' : actor.status === 'pending' ? 'Pending' : 'Active',
      })));
      setCatalogListings(listings.map(mapListing));
      setInquiries(contactInquiries.map(mapContactInquiry));
    }).catch((error: unknown) => {
      if (active) setNotice(error instanceof Error ? error.message : 'Could not load administrator data.');
    });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiRequest<Record<string, unknown>[]>('/bookings')
      .then((items) => {
        if (active) setBookings(items.map((item) => mapBooking(item, user.role)));
      })
      .catch((error: unknown) => {
        if (active) setNotice(error instanceof Error ? error.message : 'Could not load your bookings.');
      });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user || (user.role !== 'tutor' && user.role !== 'center')) return;
    let active = true;
    apiRequest<Record<string, unknown>[]>('/listings/mine')
      .then((items) => {
        if (active) setProviderListings(items.map(mapListing));
      })
      .catch((error: unknown) => {
        if (active) setNotice(error instanceof Error ? error.message : 'Could not load your listings.');
      });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user || user.role === 'admin') return;
    let active = true;
    Promise.all([
      apiRequest<Record<string, unknown>[]>('/conversations'),
      apiRequest<Record<string, unknown>[]>('/reviews'),
    ])
      .then(([threads, userReviews]) => {
        if (active) {
          setConversations(threads.map(mapConversation));
          setReviews(userReviews.map(mapReview));
        }
      })
      .catch((error: unknown) => {
        if (active) setNotice(error instanceof Error ? error.message : 'Could not load your conversations and reviews.');
      });
    return () => { active = false; };
  }, [user]);

  const requestBooking = async (listing: Listing) => {
    try {
      const booking = await apiRequest<Record<string, unknown>>('/bookings', {
        method: 'POST',
        body: JSON.stringify({ listingId: listing.id }),
      });
      setBookings((current) => [mapBooking(booking, user?.role ?? 'student'), ...current]);
      setNotice(`Your request to ${listing.name} was sent.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not send your learning request.');
    }
  };

  const updateBooking = async (id: string, status: Booking['status']) => {
    try {
      const updated = await apiRequest<Record<string, unknown>>(`/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: status.toLowerCase() }),
      });
      if (user) {
        setBookings((current) => current.map((booking) => booking.id === id ? mapBooking(updated, user.role) : booking));
      }
      setNotice(`Booking status updated to ${status.toLowerCase()}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not update the booking.');
    }
  };

  const updateEscrowStatus = async (id: string, escrowStatus: Booking['escrowStatus']) => {
    try {
      const updated = await apiRequest<Record<string, unknown>>(`/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ escrowStatus }),
      });
      if (user) {
        setBookings((current) => current.map((booking) => booking.id === id ? mapBooking(updated, user.role) : booking));
      }
      setNotice(escrowStatus === 'disputed'
        ? 'The booking was reported for administrator review.'
        : escrowStatus === 'refunded'
          ? 'The disputed booking was marked refunded.'
          : 'The disputed booking was marked released.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not update the booking resolution.');
    }
  };

  const submitContactInquiry = async (draft: ContactDraft) => {
    const result = await apiRequest<Record<string, unknown>>('/contact', {
      method: 'POST',
      body: JSON.stringify(draft),
    });
    const inquiry = mapContactInquiry(result);
    setNotice(`Your inquiry was submitted. Reference: ${inquiry.id}.`);
    return inquiry;
  };

  const updateInquiryStatus = async (id: string, status: ContactInquiry['status']) => {
    try {
      const updated = await apiRequest<Record<string, unknown>>(`/contact/inquiries/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const inquiry = mapContactInquiry(updated);
      setInquiries((current) => current.map((item) => item.id === id ? inquiry : item));
      setNotice(`Inquiry marked ${status}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not update the inquiry.');
    }
  };

  const sendMessage = async (input: { listingId?: string; conversationId?: string; bookingId?: string; body: string }) => {
    try {
      const result = await apiRequest<Record<string, unknown>>('/conversations', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      const conversation = mapConversation(result);
      setConversations((current) => [conversation, ...current.filter((item) => item.id !== conversation.id)]);
      setNotice('Message sent.');
      return conversation;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not send your message.');
      return null;
    }
  };

  const refreshConversations = async () => {
    if (!user || user.role === 'admin') return;
    try {
      const items = await apiRequest<Record<string, unknown>[]>('/conversations');
      setConversations(items.map(mapConversation));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not refresh your conversations.');
    }
  };

  const submitReview = async (input: { bookingId: string; rating: number; text: string }) => {
    try {
      const result = await apiRequest<Record<string, unknown>>('/reviews', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      const review = mapReview(result);
      setReviews((current) => [review, ...current.filter((item) => item.id !== review.id)]);
      setNotice('Review submitted for your completed booking.');
      return review;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not submit your review.');
      return null;
    }
  };

  const createProviderListing = async (listing: ListingDraft) => {
    try {
      const created = await apiRequest<Record<string, unknown>>('/listings', {
        method: 'POST',
        body: JSON.stringify(listing),
      });
      const mapped = mapListing(created);
      setProviderListings((current) => [mapped, ...current]);
      if (mapped.verified) setCatalogListings((current) => [mapped, ...current]);
      setNotice('Your listing was created.');
      return true;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not create your listing.');
      return false;
    }
  };

  const updateProviderListing = async (id: string, listing: ListingDraft) => {
    try {
      const updated = await apiRequest<Record<string, unknown>>(`/listings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(listing),
      });
      const mapped = mapListing(updated);
      setProviderListings((current) => current.map((item) => item.id === id ? mapped : item));
      if (mapped.verified) setCatalogListings((current) => current.map((item) => item.id === id ? mapped : item));
      setNotice('Your listing was updated.');
      return true;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not update your listing.');
      return false;
    }
  };

  const deleteProviderListing = async (id: string) => {
    try {
      await apiRequest<{ message: string }>(`/listings/${id}`, { method: 'DELETE' });
      setProviderListings((current) => current.filter((item) => item.id !== id));
      setCatalogListings((current) => current.filter((item) => item.id !== id));
      setNotice('Your listing was deleted.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not delete your listing.');
    }
  };

  const updateListingStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const updated = await apiRequest<Record<string, unknown>>(`/listings/${id}/kyc`, {
        method: 'PATCH',
        body: JSON.stringify({ kycStatus: status }),
      });
      setCatalogListings((current) => current.map((listing) => listing.id === id ? mapListing(updated) : listing));
      setNotice(`Listing ${status}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not update listing approval.');
    }
  };

  const updatePersonStatus = async (person: Person, status: Person['status']) => {
    try {
      const updated = await apiRequest<Record<string, unknown>>(`/actors/${person.role}/${person.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: status.toLowerCase() }),
      });
      setPeople((current) => current.map((item) => item.id === person.id ? { ...item, status: updated.status === 'suspended' ? 'Suspended' : 'Active' } : item));
      setNotice(`Account ${status.toLowerCase()}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not update account status.');
    }
  };

  const updateProfile = async (profile: Record<string, unknown>) => {
    await apiRequest<Record<string, unknown>>('/actors/me', {
      method: 'PATCH',
      body: JSON.stringify(profile),
    });
    setNotice('Profile changes saved.');
  };

  const connectToListing = (listing: Listing) => {
    sessionStorage.setItem('sb_pending_listing_name', listing.title || listing.name);
    setRole('student');
    setAuthMode('login');
    setPage('auth');
    setNotice(`Sign in as a student to request a match with ${listing.name}.`);
  };

  const login = async (selected: Role, name?: string, email?: string, password?: string, profile?: Record<string, unknown>) => {
    const demoAccount = demoUsers[selected];
    const registering = Boolean(name);
    if (registering && (selected === 'tutor' || selected === 'center') && !readPrototypeSetting('New provider applications', true)) {
      setNotice('New tutor and training-center applications are currently paused.');
      return;
    }
    const payload = {
      role: selected,
      email: email || demoAccount.email,
      password: password || 'Password123!',
      ...(registering ? { name, ...profile } : {}),
    };
    try {
      const response = await fetch(`${API_BASE}/auth/${registering ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { message?: string; token?: string; user?: { name: string; email: string; role: Role } };
      if (!response.ok || !result.token || !result.user) {
        throw new Error(result.message || 'Sign in failed.');
      }
      const account = { name: result.user.name, email: result.user.email, role: result.user.role };
      const pendingListingName = sessionStorage.getItem('sb_pending_listing_name');
      const resumeMatch = Boolean(pendingListingName && result.user.role === 'student');
      const nextSection = resumeMatch
        ? 'matching'
        : registering && result.user.role === 'tutor'
          ? 'subjects'
          : registering && result.user.role === 'center'
            ? 'programs'
            : 'overview';
      setUser(account); setRole(result.user.role); setActive(nextSection); setPage('home'); setMobileOpen(false);
      setConversations([]);
      setReviews([]);
      if (resumeMatch && pendingListingName) setQuery(pendingListingName);
      sessionStorage.removeItem('sb_pending_listing_name');
      localStorage.setItem('sb_token', result.token);
      localStorage.setItem('sb_prototype_user', JSON.stringify(account));
      const firstName = account.name.replace(/^(?:(?:Dr|Mr|Mrs|Ms|Prof)\.?\s+)/i, '').trim().split(/\s+/)[0] || account.name;
      setNotice(resumeMatch
        ? `Welcome, ${firstName}. Choose Request match to continue with ${pendingListingName}.`
        : registering && (result.user.role === 'tutor' || result.user.role === 'center')
          ? `Welcome, ${firstName}. Complete setup by adding your first ${result.user.role === 'tutor' ? 'tutoring offer' : 'program'}.`
          : `Welcome, ${firstName}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Sign in failed.');
    }
  };
  const logout = () => { localStorage.removeItem('sb_token'); localStorage.removeItem('sb_prototype_user'); setConversations([]); setReviews([]); setUser(null); setPage('home'); setNotice('You have signed out.'); };

  if (user) return <DashboardLayout user={user} active={active} setActive={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} logout={logout} notice={notice} setNotice={setNotice} query={query} setQuery={setQuery} bookings={bookings} setBookings={setBookings} listings={catalogListings} myListings={providerListings} requestBooking={requestBooking} updateBooking={updateBooking} updateEscrowStatus={updateEscrowStatus} createProviderListing={createProviderListing} updateProviderListing={updateProviderListing} deleteProviderListing={deleteProviderListing} updateListingStatus={updateListingStatus} updatePersonStatus={updatePersonStatus} updateProfile={updateProfile} conversations={conversations} sendMessage={sendMessage} refreshConversations={refreshConversations} reviews={reviews} submitReview={submitReview} inquiries={inquiries} updateInquiryStatus={updateInquiryStatus} requests={requests} setRequests={setRequests} programs={programs} setPrograms={setPrograms} people={people} setPeople={setPeople} saved={saved} setSaved={setSaved} enrolled={enrolled} setEnrolled={setEnrolled} />;

  return <PublicExperience page={page} setPage={setPage} authMode={authMode} setAuthMode={setAuthMode} role={role} setRole={setRole} login={login} listings={catalogListings} saved={saved} setSaved={setSaved} onConnect={connectToListing} submitContactInquiry={submitContactInquiry} query={query} setQuery={setQuery} type={type} setType={setType} mode={mode} setMode={setMode} notice={notice} setNotice={setNotice} />;
}
