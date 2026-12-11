import { useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, GraduationCap, Search, Send, ShieldCheck, Users } from 'lucide-react';
import type { ContactDraft, ContactInquiry, Page, Role } from '../../types';
import { Badge, Button } from '../ui/Primitives';
import { Footer } from '../layout/Footer';

const audiences = [
  { number: '01', title: 'Students', detail: 'Discover tutors and learning programs that fit your subject, goals, and preferred format.', icon: GraduationCap, page: 'tutors' as Page, action: 'Explore learning options' },
  { number: '02', title: 'Private tutors', detail: 'Present your subjects, qualifications, availability, and teaching options to potential learners.', icon: Users, page: 'auth' as Page, role: 'tutor' as Role, action: 'Register as a tutor' },
  { number: '03', title: 'Training centers', detail: 'Showcase programs and help learners find the right course, format, or cohort.', icon: BookOpen, page: 'centers' as Page, action: 'Explore centers' },
];

export function InfoPage({ setPage, setAuthMode, setRole }: { setPage: (page: Page) => void; setAuthMode: (mode: 'login' | 'register') => void; setRole: (role: Role) => void }) {
  return <>
    <main className="mx-auto max-w-[1320px] px-5 py-10 lg:px-8 lg:py-14">
      <section className="grid gap-8 overflow-hidden rounded-3xl bg-[#102e2a] p-6 text-white sm:p-10 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-200">About student-tutor training center</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">Learning is better when the right people connect.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/75">We bring students, independent tutors, and training centers together to make it easier to discover learning options, compare details, and choose a next step that fits.</p>
          <Button outline onClick={() => setPage('tutors')} className="mt-6">Explore learning options <ArrowRight size={15} /></Button>
        </div>
        <div className="rounded-2xl border border-white/15 bg-white/10 p-5 sm:p-6">
          <div className="grid size-11 place-items-center rounded-xl bg-emerald-300/15 text-emerald-200"><GraduationCap size={23} /></div>
          <h2 className="mt-4 text-lg font-extrabold">A shared space for learning</h2>
          <p className="mt-2 text-sm leading-6 text-white/70">Explore one-to-one tutoring and structured center programs in one place, with useful details to guide your search.</p>
          <div className="mt-5 space-y-3 border-t border-white/15 pt-4 text-sm text-white/85">
            <p className="flex items-center gap-2"><Search size={15} className="text-emerald-200" /> Search by subject, provider, or location</p>
            <p className="flex items-center gap-2"><ShieldCheck size={15} className="text-emerald-200" /> Review profile and verification details</p>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="max-w-2xl">
          <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-700">Made for the learning community</p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">One platform, different learning goals.</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">Whether you are looking for support or sharing your expertise, find a place to take your next step.</p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {audiences.map(({ number, title, detail, icon: Icon, page: targetPage, role: targetRole, action }) => <article key={number} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-6">
            <div className="flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Icon size={21} /></span>
              <span className="text-xs font-extrabold tracking-widest text-emerald-700">{number}</span>
            </div>
            <h3 className="mt-5 text-base font-extrabold text-slate-900">{title}</h3>
            <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{detail}</p>
            <button onClick={() => {
              if (targetRole) {
                setRole(targetRole);
                setAuthMode('register');
              }
              setPage(targetPage);
            }} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-800 hover:text-emerald-950">{action} <ArrowRight size={14} /></button>
          </article>)}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-700">What matters to us</p>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-900">A clearer way to find learning support.</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {[
            ['Useful choices', 'Browse tutoring and training options together, then compare the details that matter to you.'],
            ['Clear information', 'See subjects, learning formats, locations, and listed rates before deciding what to explore.'],
            ['Room to grow', 'Give students, tutors, and centers a shared place to make learning connections.'],
          ].map(([title, detail]) => <div key={title} className="border-t-2 border-emerald-700 pt-4">
            <h3 className="text-sm font-extrabold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p>
          </div>)}
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50 p-5 sm:p-6">
        <div>
          <h2 className="font-extrabold text-slate-900">Ready to explore your options?</h2>
          <p className="mt-1 text-sm text-slate-600">Browse tutors and training centers to find a learning path that suits you.</p>
        </div>
        <Button onClick={() => setPage('tutors')}>Find learning options <ArrowRight size={15} /></Button>
      </div>
    </main>
    <Footer setPage={setPage} />
  </>;
}

export function ContactPage({ setPage, setNotice, submitInquiry }: {
  setPage: (page: Page) => void;
  setNotice: (value: string) => void;
  submitInquiry: (draft: ContactDraft) => Promise<ContactInquiry>;
}) {
  const [draft, setDraft] = useState<ContactDraft>({ name: '', email: '', topic: 'finding_learning', message: '' });
  const [submittedInquiry, setSubmittedInquiry] = useState<ContactInquiry | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      setSubmittedInquiry(await submitInquiry(draft));
      setDraft((current) => ({ ...current, message: '' }));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not submit your inquiry.');
    } finally {
      setSubmitting(false);
    }
  };
  return <>
    <main className="mx-auto min-h-[70vh] max-w-[1320px] px-5 py-10 lg:px-8 lg:py-14">
      <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
        <section className="rounded-3xl bg-[#102e2a] p-6 text-white sm:p-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-200">Contact and support</p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">How can we help you move forward?</h1>
          <p className="mt-4 text-sm leading-6 text-white/75">Send us a note about finding a tutor, exploring a program, or setting up your provider profile. Choose a topic and include the details that will help us understand your question.</p>

          <div className="mt-8 space-y-3">
            <div className="rounded-xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-extrabold">Looking for a tutor?</p>
              <p className="mt-1 text-xs leading-5 text-white/70">Browse tutor profiles by subject and learning format.</p>
              <button onClick={() => setPage('tutors')} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-200 hover:text-white">Find tutors <ArrowRight size={13} /></button>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-extrabold">Exploring a training program?</p>
              <p className="mt-1 text-xs leading-5 text-white/70">Compare center programs, locations, and learning formats.</p>
              <button onClick={() => setPage('centers')} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-200 hover:text-white">Find training centers <ArrowRight size={13} /></button>
            </div>
          </div>
        </section>

        <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6">
            <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-700">Send an inquiry</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Tell us what you need.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Complete the form and include enough detail for us to understand your question.</p>
          </div>
          {submittedInquiry && <div role="status" className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"><Badge tone="green">Inquiry submitted</Badge><p className="mt-2">Reference: <b>{submittedInquiry.id}</b>. Our team can review it in the administrator inbox.</p></div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-slate-700">
              Your name
              <input required maxLength={120} value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} autoComplete="name" className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-emerald-700" />
            </label>
            <label className="block text-xs font-bold text-slate-700">
              Email address
              <input required maxLength={254} type="email" value={draft.email} onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))} autoComplete="email" className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-emerald-700" />
            </label>
          </div>
          <label className="mt-4 block text-xs font-bold text-slate-700">
            What can we help with?
            <select value={draft.topic} onChange={(event) => setDraft((current) => ({ ...current, topic: event.target.value as ContactDraft['topic'] }))} required className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-emerald-700">
              <option value="finding_learning">Finding a tutor or program</option>
              <option value="provider_profile">Creating a tutor or center profile</option>
              <option value="account_help">Account or sign-in help</option>
              <option value="other">Other question</option>
            </select>
          </label>
          <label className="mt-4 block text-xs font-bold text-slate-700">
            Message
            <textarea required maxLength={4000} value={draft.message} onChange={(event) => setDraft((current) => ({ ...current, message: event.target.value }))} rows={5} placeholder="Share a few details about your question..." className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal outline-none focus:border-emerald-700" />
          </label>
          <p className="mt-3 text-xs leading-5 text-slate-400">Please do not include passwords or other sensitive account information.</p>
          <Button type="submit" disabled={submitting} className="mt-5">{submitting ? 'Submitting…' : 'Send message'} <Send size={14} /></Button>
        </form>
      </div>
    </main>
    <Footer setPage={setPage} />
  </>;
}
