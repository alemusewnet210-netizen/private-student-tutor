import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Laptop,
  Languages,
  Search,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { Listing, Page, Role } from '../../types';
import { defaultEnabledMatchingCategories, defaultMatchingCategories, readStoredStringList } from '../../data/matchingCategories';
import { Button, Title } from '../ui/Primitives';
import { ListingCard } from './ListingCard';
import { Footer } from '../layout/Footer';

type HomePageProps = {
  setPage: (page: Page) => void;
  setRole: (role: Role) => void;
  setAuthMode: (mode: 'login' | 'register') => void;
  onConnect: (listing: Listing) => void;
  query: string;
  setQuery: (value: string) => void;
  type: 'all' | 'tutor' | 'center';
  setType: (value: 'all' | 'tutor' | 'center') => void;
  mode: string;
  setMode: (value: string) => void;
  listings: Listing[];
  saved: string[];
  setSaved: (ids: string[]) => void;
};

type HomeCategory = { title: string; detail: string; query: string; icon: LucideIcon };

const categoryPresentation: Record<string, HomeCategory> = {
  Mathematics: { title: 'Math & sciences', detail: 'Build confidence in core subjects.', query: 'Mathematics', icon: BookOpen },
  Languages: { title: 'Languages & exams', detail: 'Prepare for language tests and exams.', query: 'English', icon: Languages },
  Technology: { title: 'Technology & coding', detail: 'Learn practical digital skills.', query: 'Computer science', icon: Laptop },
  'Test preparation': { title: 'Test preparation', detail: 'Get focused support for your next exam.', query: 'exam', icon: ShieldCheck },
  'Arts & design': { title: 'Arts & design', detail: 'Explore creative subjects and design skills.', query: 'design', icon: Sparkles },
  'Professional skills': { title: 'Professional skills', detail: 'Build practical skills for your next step.', query: 'professional', icon: GraduationCap },
};

function loadHomeCategories(): HomeCategory[] {
  const categories = readStoredStringList('sb_matching_categories', defaultMatchingCategories);
  const enabled = new Set(readStoredStringList('sb_enabled_categories', defaultEnabledMatchingCategories));
  return categories.filter((category) => enabled.has(category)).map((category) => categoryPresentation[category] ?? {
    title: category,
    detail: `Explore tutors and programs for ${category.toLowerCase()}.`,
    query: category,
    icon: BookOpen,
  });
}

export function HomePage({
  setPage,
  setRole,
  setAuthMode,
  onConnect,
  query,
  setQuery,
  type,
  setType,
  mode,
  setMode,
  listings,
  saved,
  setSaved,
}: HomePageProps) {
  const [categories] = useState(loadHomeCategories);
  const tutorCount = listings.filter((listing) => listing.role === 'tutor').length;
  const centerCount = listings.filter((listing) => listing.role === 'center').length;

  const openRegistration = (role: Role) => {
    setRole(role);
    setAuthMode('register');
    setPage('auth');
  };

  const openCategory = (category: HomeCategory) => {
    setQuery(category.query);
    setType('all');
    setMode('Any mode');
    setPage('tutors');
  };

  return <>
    <main>
      <section className="relative isolate overflow-hidden bg-[#102e2a] text-white">
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=2200&q=85"
          alt="Learners working together"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,31,29,.96),rgba(8,31,29,.84)_52%,rgba(8,31,29,.5))]" />
        <div className="mx-auto grid min-h-[620px] max-w-[1320px] items-center gap-10 px-5 py-16 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-emerald-100">
              <Sparkles size={14} /> A learning marketplace for every next step
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Find the right support for what you want to learn.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Explore private tutors and training centers, compare learning options, and choose a path that fits your goals, schedule, and budget.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={() => setPage('tutors')} className="bg-[#f3c969] text-slate-950 hover:bg-[#ffda7c]">
                Explore learning options <ArrowRight size={15} />
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-white/75">
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-300" /> Compare options clearly</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-300" /> Online and in-person learning</span>
            </div>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setPage(type === 'center' ? 'centers' : 'tutors');
            }}
            className="rounded-2xl border border-white/60 bg-white p-5 text-slate-900 shadow-2xl sm:p-7"
          >
            <p className="text-xs font-extrabold uppercase tracking-[.15em] text-emerald-800">Start your search</p>
            <h2 className="mt-2 text-2xl font-extrabold">What would you like to learn?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Search tutors and training programs by subject, provider type, or learning format.</p>
            <label className="mt-5 block text-xs font-bold text-slate-700">
              Subject, skill, or location
              <span className="mt-1.5 flex h-12 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-emerald-700">
                <Search size={17} className="shrink-0 text-emerald-800" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try Mathematics or Addis Ababa"
                  className="w-full bg-transparent text-sm font-normal outline-none"
                />
              </span>
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-700">
                Provider
                <select value={type} onChange={(event) => setType(event.target.value as HomePageProps['type'])} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                  <option value="all">Tutors and centers</option>
                  <option value="tutor">Private tutors</option>
                  <option value="center">Training centers</option>
                </select>
              </label>
              <label className="text-xs font-bold text-slate-700">
                Learning format
                <select value={mode} onChange={(event) => setMode(event.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                  <option>Any mode</option>
                  <option>Online</option>
                  <option>In person</option>
                  <option>Hybrid</option>
                </select>
              </label>
            </div>
            <Button type="submit" className="mt-4 w-full justify-center">
              Find learning options <ArrowRight size={15} />
            </Button>
            <p className="mt-4 text-xs text-slate-500">
              {listings.length} current options · {tutorCount} tutors · {centerCount} centers
            </p>
          </form>
        </div>
        <div className="mx-auto flex max-w-[1320px] flex-col gap-3 border-t border-white/20 px-5 pb-7 pt-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p className="text-sm text-white/75">Ready to begin your learning journey?</p>
          <Button onClick={() => openRegistration('student')}>
            Get started <ArrowRight size={15} />
          </Button>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1320px] gap-5 px-5 py-7 sm:grid-cols-3 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><ShieldCheck size={21} /></span>
            <div><p className="text-sm font-extrabold">Clear provider profiles</p><p className="mt-1 text-xs text-slate-500">Review details before you decide.</p></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Laptop size={21} /></span>
            <div><p className="text-sm font-extrabold">Flexible learning formats</p><p className="mt-1 text-xs text-slate-500">Choose online, in-person, or hybrid.</p></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><BookOpen size={21} /></span>
            <div><p className="text-sm font-extrabold">Tutors and programs together</p><p className="mt-1 text-xs text-slate-500">Explore one-to-one and group learning.</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-16 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[.15em] text-emerald-700">Explore by interest</p>
            <h2 className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl">A useful place to begin your search.</h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-slate-500">Choose a subject area to see relevant tutors and training options.</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return <button
              key={category.title}
              onClick={() => openCategory(category)}
              className="group rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-800 transition group-hover:bg-emerald-800 group-hover:text-white"><Icon size={20} /></span>
              <h3 className="mt-5 font-extrabold">{category.title}</h3>
              <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">{category.detail}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-800">Explore <ArrowRight size={14} /></span>
            </button>;
          })}
          {!categories.length && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 sm:col-span-2 lg:col-span-4">No quick-search categories are enabled right now. Browse all options using the search above.</p>}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-16 lg:px-8 lg:py-20">
        <Title
          eyebrow="Browse current listings"
          action={<button onClick={() => setPage('tutors')} className="text-sm font-bold text-emerald-800">View all options <ArrowRight size={15} className="inline" /></button>}
        >
          Learning options to explore
        </Title>
        {listings.length > 0
          ? <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{listings.slice(0, 3).map((listing) => <ListingCard key={listing.id} listing={listing} saved={saved.includes(listing.id)} onToggleSave={(id) => setSaved(saved.includes(id) ? saved.filter((savedId) => savedId !== id) : [...saved, id])} action={onConnect} />)}</div>
          : <div className="mt-7 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="font-bold text-slate-800">No provider listings are available yet.</p>
            <p className="mt-2 text-sm text-slate-500">Check back soon, or create an account to join as a tutor or training center.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button onClick={() => openRegistration('tutor')}>Join as a tutor <ArrowRight size={15} /></Button>
              <Button outline onClick={() => openRegistration('center')}>List your center <ArrowRight size={15} /></Button>
            </div>
          </div>}
      </section>

      <section className="bg-[#102e2a] text-white">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8 lg:py-16">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-200">For learners and educators</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">Make your next learning connection count.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">Students can find support. Tutors and centers can introduce their learning services to the community.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => openRegistration('student')} className="bg-[#f3c969] text-slate-950 hover:bg-[#ffda7c]">Join as a student <ArrowRight size={15} /></Button>
            <Button outline onClick={() => openRegistration('tutor')} className="border-white/30 text-white hover:bg-white/10">Join as a tutor</Button>
            <Button outline onClick={() => openRegistration('center')} className="border-white/30 text-white hover:bg-white/10">List your center</Button>
          </div>
        </div>
      </section>
    </main>
    <Footer setPage={setPage} />
  </>;
}
