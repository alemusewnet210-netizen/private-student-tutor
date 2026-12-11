import { X } from 'lucide-react';
import type { ContactDraft, ContactInquiry, Listing, Page, Role } from '../../types';
import { AuthPage } from '../auth/AuthPage';
import { PublicNavbar } from '../layout/PublicNavbar';
import { ContactPage, InfoPage } from './InfoPages';
import { DirectoryPage } from './DirectoryPage';
import { HomePage } from './HomePage';

type PublicExperienceProps = {
  page: Page;
  setPage: (page: Page) => void;
  authMode: 'login' | 'register';
  setAuthMode: (mode: 'login' | 'register') => void;
  role: Role;
  setRole: (role: Role) => void;
  login: (role: Role, name?: string, email?: string, password?: string, profile?: Record<string, unknown>) => void;
  listings: Listing[];
  saved: string[];
  setSaved: (ids: string[]) => void;
  onConnect: (listing: Listing) => void;
  submitContactInquiry: (draft: ContactDraft) => Promise<ContactInquiry>;
  query: string;
  setQuery: (value: string) => void;
  type: 'all' | 'tutor' | 'center';
  setType: (value: 'all' | 'tutor' | 'center') => void;
  mode: string;
  setMode: (value: string) => void;
  notice: string;
  setNotice: (value: string) => void;
};

export function PublicExperience({
  page,
  setPage,
  authMode,
  setAuthMode,
  role,
  setRole,
  login,
  listings,
  saved,
  setSaved,
  onConnect,
  submitContactInquiry,
  query,
  setQuery,
  type,
  setType,
  mode,
  setMode,
  notice,
  setNotice,
}: PublicExperienceProps) {
  const results = listings.filter((item) =>
    (!query || `${item.name} ${item.subject} ${item.location}`.toLowerCase().includes(query.toLowerCase()))
    && (page === 'tutors' ? item.role === 'tutor' : page === 'centers' ? item.role === 'center' : type === 'all' || item.role === type)
    && (mode === 'Any mode' || item.mode === mode || item.mode === 'Hybrid')
    && (page === 'tutors' ? item.role === 'tutor' : page === 'centers' ? item.role === 'center' : true)
  );

  return <div className="min-h-screen bg-[#f7f8f5] text-slate-900">
    <PublicNavbar page={page} setPage={setPage} setAuthMode={setAuthMode} listings={listings} />
    {notice && <div className="mx-auto mt-3 flex max-w-[1320px] items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
      <span>{notice}</span>
      <button aria-label="Dismiss" onClick={() => setNotice('')}><X size={15} /></button>
    </div>}
    {page === 'auth'
      ? <AuthPage mode={authMode} setMode={setAuthMode} role={role} setRole={setRole} login={login} />
      : page === 'home'
        ? <HomePage setPage={setPage} setRole={setRole} setAuthMode={setAuthMode} onConnect={onConnect} query={query} setQuery={setQuery} type={type} setType={setType} mode={mode} setMode={setMode} listings={listings} saved={saved} setSaved={setSaved} />
        : page === 'tutors' || page === 'centers'
          ? <DirectoryPage page={page} setPage={setPage} setAuthMode={setAuthMode} setRole={setRole} onConnect={onConnect} query={query} setQuery={setQuery} setType={setType} mode={mode} setMode={setMode} results={results} saved={saved} setSaved={setSaved} />
          : page === 'contact'
            ? <ContactPage setPage={setPage} setNotice={setNotice} submitInquiry={submitContactInquiry} />
                : <InfoPage setPage={setPage} setAuthMode={setAuthMode} setRole={setRole} />}
  </div>;
}
