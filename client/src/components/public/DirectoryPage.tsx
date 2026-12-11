import { ArrowRight, BookOpen, CheckCircle2, Laptop, Search, ShieldCheck } from 'lucide-react';
import type { Page, Role, Listing } from '../../types';
import { Button } from '../ui/Primitives';
import { ListingCard } from './ListingCard';
import { Footer } from '../layout/Footer';

export function DirectoryPage({ page, setPage, setAuthMode, setRole, onConnect, query, setQuery, setType, mode, setMode, results, saved, setSaved }: {
  page: Page; setPage: (page: Page) => void; setAuthMode: (mode: 'login' | 'register') => void; setRole: (role: Role) => void;
  onConnect: (listing: Listing) => void;
  query: string; setQuery: (value: string) => void; setType: (value: 'all' | 'tutor' | 'center') => void;
  mode: string; setMode: (value: string) => void; results: Listing[]; saved: string[]; setSaved: (ids: string[]) => void;
}) {
  const isTutorPage = page === 'tutors';
  const providerName = isTutorPage ? 'tutor' : 'training center';
  const verifiedCount = results.filter((listing) => listing.verified).length;
  const learningModes = new Set(results.map((listing) => listing.mode)).size;
  const gettingStartedSteps = isTutorPage
    ? [
      ['01', 'Compare profiles', 'Review subjects, formats, locations, and rates.'],
      ['02', 'Find the right fit', 'Use search and filters to narrow your options.'],
      ['03', 'Connect and get started', 'Sign in to contact a tutor.'],
    ]
    : [
      ['01', 'Explore center programs', 'Compare courses and subject areas offered by each center.'],
      ['02', 'Check formats and fees', 'Review locations, learning formats, and listed program fees.'],
      ['03', 'Ask about enrollment', 'Sign in to contact a center about joining a program.'],
    ];
  const resetFilters = () => {
    setQuery('');
    setMode('Any mode');
    setType('all');
  };

  return <>
    <main className="mx-auto max-w-[1320px] px-5 py-8 lg:px-8 lg:py-12">
      <section className="relative overflow-hidden rounded-3xl bg-[#102e2a] px-6 py-8 text-white sm:px-10 sm:py-10">
        <div className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-emerald-500/10 blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-200">
              {isTutorPage ? 'Tutor directory' : 'Training center directory'}
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
              {isTutorPage ? 'Find a tutor for your next learning goal' : 'Find a learning center that fits your goals'}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              {isTutorPage
                ? 'Explore tutor subjects, learning formats, and rates to find support that works for you.'
                : 'Compare programs, learning formats, and fees from local training centers.'}
            </p>
          </div>
          <Button
            outline
            onClick={() => { setRole(isTutorPage ? 'tutor' : 'center'); setPage('auth'); setAuthMode('register'); }}
          >
            {isTutorPage ? 'Join as a tutor' : 'List your center'} <ArrowRight size={15} />
          </Button>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-3" aria-label="Directory summary">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800"><BookOpen size={19} /></span>
          <div><p className="text-lg font-extrabold">{results.length}</p><p className="text-xs text-slate-500">{providerName}{results.length === 1 ? '' : 's'} matching your search</p></div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800"><ShieldCheck size={19} /></span>
          <div><p className="text-lg font-extrabold">{verifiedCount}</p><p className="text-xs text-slate-500">Verified {providerName}{verifiedCount === 1 ? '' : 's'}</p></div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800"><Laptop size={19} /></span>
          <div><p className="text-lg font-extrabold">{learningModes}</p><p className="text-xs text-slate-500">Learning formats available</p></div>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5" aria-label={`Search ${providerName}s`}>
        <div className="mb-3">
          <h2 className="text-base font-extrabold text-slate-900">Search {providerName} profiles</h2>
          <p className="mt-1 text-xs text-slate-500">Filter by subject, provider, location, or learning format.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <label className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-emerald-700">
            <Search size={16} className="text-emerald-800" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={isTutorPage ? 'Search subjects, tutor names, or city' : 'Search programs, center names, or city'}
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>
          <label className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600">
            Learning format
            <select value={mode} onChange={(event) => setMode(event.target.value)} className="min-h-10 bg-white text-sm text-slate-900 outline-none">
              <option>Any mode</option>
              <option>Online</option>
              <option>In person</option>
              <option>Hybrid</option>
            </select>
          </label>
        </div>
      </section>

      <section className="mt-9">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Available {isTutorPage ? 'tutors' : 'training centers'}</h2>
            <p className="mt-1 text-sm text-slate-500">{results.length} {results.length === 1 ? 'profile' : 'profiles'} found</p>
          </div>
          {(query || mode !== 'Any mode') && <button onClick={resetFilters} className="text-sm font-bold text-emerald-800 hover:text-emerald-950">Clear filters</button>}
        </div>
        {results.length > 0
          ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{results.map((item) => <ListingCard key={item.id} listing={item} saved={saved.includes(item.id)} onToggleSave={(id) => setSaved(saved.includes(id) ? saved.filter((savedId) => savedId !== id) : [...saved, id])} action={onConnect} />)}</div>
          : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-800"><Search size={20} /></span>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">No {isTutorPage ? 'tutors' : 'training centers'} match those filters</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Try a different subject or learning format, or clear your filters to see all available profiles.</p>
            <Button onClick={resetFilters} className="mt-5">Clear filters</Button>
          </div>}
      </section>

      <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-700">A simple way to get started</p>
        <h2 className="mt-2 text-xl font-extrabold text-slate-900">{isTutorPage ? 'Choose learning support with confidence' : 'Choose a training program with confidence'}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {gettingStartedSteps.map(([step, title, detail]) => <div key={step} className="flex gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-xs font-extrabold text-emerald-800">{step}</span>
            <div><h3 className="text-sm font-extrabold text-slate-900">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p></div>
          </div>)}
        </div>
        <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <CheckCircle2 size={15} className="shrink-0 text-emerald-700" />
          {isTutorPage
            ? 'Review tutor details and verification status before you connect.'
            : 'Review center details, program information, and verification status before you enroll.'}
        </div>
      </section>
    </main>
    <Footer setPage={setPage} />
  </>;
}
