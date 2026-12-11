import { useState, type FormEvent } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { Role } from '../../types';
import { roleNavigation as config, roles } from '../../config/roleNavigation';
import { Badge, Button } from '../ui/Primitives';

type ActorProfile = Record<string, unknown>;

type AuthPageProps = {
  mode: 'login' | 'register';
  setMode: (mode: 'login' | 'register') => void;
  role: Role;
  setRole: (role: Role) => void;
  login: (role: Role, name?: string, email?: string, password?: string, profile?: ActorProfile) => void;
};

export function AuthPage({ mode, setMode, role, setRole, login }: AuthPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profile, setProfile] = useState<Record<string, string>>({});
  const selectableRoles = mode === 'register' ? roles.filter((item) => item !== 'admin') : roles;
  const setField = (field: string, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const details: ActorProfile = { ...profile };
    if (role === 'tutor') {
      if (profile.experienceYears) details.experienceYears = Number(profile.experienceYears);
      if (profile.hourlyRate) details.hourlyRate = Number(profile.hourlyRate);
    }
    if (role === 'center' && profile.programTitle?.trim() && profile.programSubject?.trim()) {
      details.programs = [{
        title: profile.programTitle.trim(),
        subject: profile.programSubject.trim(),
        fee: Number(profile.programFee || 0),
        capacity: Number(profile.programCapacity || 20),
      }];
      delete details.programTitle;
      delete details.programSubject;
      delete details.programFee;
      delete details.programCapacity;
    }
    login(role, mode === 'register' ? name : undefined, email, password, mode === 'register' ? details : undefined);
  };

  const profileFields = mode === 'register' && (
    <div className="space-y-3 rounded-lg bg-slate-50 p-3">
      <label className="block text-xs font-bold">
        Phone number
        <input value={profile.phone ?? ''} onChange={(e) => setField('phone', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" />
      </label>
      {role === 'student' && <>
        <label className="block text-xs font-bold">
          Grade or level
          <input value={profile.gradeLevel ?? ''} onChange={(e) => setField('gradeLevel', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Grade 11" />
        </label>
        <label className="block text-xs font-bold">
          Subjects of interest
          <input value={profile.subjectsInterested ?? ''} onChange={(e) => setField('subjectsInterested', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Mathematics, Physics" />
        </label>
        <label className="block text-xs font-bold">
          City
          <input value={profile.city ?? ''} onChange={(e) => setField('city', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Addis Ababa" />
        </label>
        <label className="block text-xs font-bold">
          Learning mode
          <select value={profile.learningMode ?? 'hybrid'} onChange={(e) => setField('learningMode', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal">
            <option value="hybrid">Hybrid</option><option value="online">Online</option><option value="in-person">In person</option>
          </select>
        </label>
        <label className="block text-xs font-bold">
          Learning goals
          <textarea value={profile.learningGoals ?? ''} onChange={(e) => setField('learningGoals', e.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" placeholder="Prepare for university entrance exams" />
        </label>
      </>}
      {role === 'tutor' && <>
        <label className="block text-xs font-bold">
          Subjects
          <input value={profile.subjects ?? ''} onChange={(e) => setField('subjects', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Mathematics, Physics" />
        </label>
        <label className="block text-xs font-bold">
          Qualifications
          <input value={profile.qualifications ?? ''} onChange={(e) => setField('qualifications', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="MSc Applied Mathematics" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-bold">Years teaching<input type="number" min="0" value={profile.experienceYears ?? ''} onChange={(e) => setField('experienceYears', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" /></label>
          <label className="text-xs font-bold">Hourly rate<input type="number" min="0" value={profile.hourlyRate ?? ''} onChange={(e) => setField('hourlyRate', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" /></label>
        </div>
        <label className="block text-xs font-bold">
          City
          <input value={profile.city ?? ''} onChange={(e) => setField('city', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Addis Ababa" />
        </label>
      </>}
      {role === 'center' && <>
        <label className="block text-xs font-bold">
          City
          <input value={profile.city ?? ''} onChange={(e) => setField('city', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Addis Ababa" />
        </label>
        <label className="block text-xs font-bold">
          Address
          <input value={profile.address ?? ''} onChange={(e) => setField('address', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Bole, Addis Ababa" />
        </label>
        <label className="block text-xs font-bold">
          Accreditation
          <input value={profile.accreditation ?? ''} onChange={(e) => setField('accreditation', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Accreditation details" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-bold">First program<input value={profile.programTitle ?? ''} onChange={(e) => setField('programTitle', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Python Bootcamp" /></label>
          <label className="text-xs font-bold">Program subject<input value={profile.programSubject ?? ''} onChange={(e) => setField('programSubject', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" placeholder="Computer Science" /></label>
        </div>
        <label className="block text-xs font-bold">
          Program fee
          <input type="number" min="0" value={profile.programFee ?? ''} onChange={(e) => setField('programFee', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" />
        </label>
      </>}
    </div>
  );

  return <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-[1250px] items-center gap-12 px-5 py-10 lg:grid-cols-[1fr_.85fr] lg:px-8">
    <div className="hidden lg:block">
      <Badge tone="green"><ShieldCheck size={14} className="mr-1 inline" /> A trusted place to grow</Badge>
      <h1 className="mt-6 max-w-xl text-5xl font-extrabold leading-tight">Make your next learning move count.</h1>
      <p className="mt-5 max-w-lg text-lg leading-8 text-slate-500">Meet educators, discover programs, and keep your goals close.</p>
      <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">
        {roles.map((item) => {
          const Icon = config[item].icon;
          return <button key={item} onClick={() => login(item)} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-emerald-400">
            <span className="grid size-10 place-items-center rounded-lg bg-[#edf2ed] text-emerald-800"><Icon size={18} /></span>
            <span className="text-sm font-bold">{config[item].label}<small className="mt-1 block text-xs font-normal text-slate-500">Enter demo dashboard</small></span>
          </button>;
        })}
      </div>
    </div>
    <div className="mx-auto w-full max-w-[480px] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
      <div className="mb-6 flex rounded-lg bg-slate-100 p-1">
        {(['login', 'register'] as const).map((item) => <button key={item} onClick={() => {
          setMode(item);
          if (item === 'register' && role === 'admin') setRole('student');
        }} className={`flex-1 rounded-md py-2 text-sm font-bold capitalize ${mode === item ? 'bg-white shadow-sm' : 'text-slate-500'}`}>
          {item === 'login' ? 'Log in' : 'Create account'}
        </button>)}
      </div>
      <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700">{mode === 'login' ? 'Welcome back' : 'Start learning'}</p>
      <h2 className="mt-1 text-2xl font-extrabold">{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2>
      <p className="mt-2 text-sm text-slate-500">Choose the role to explore in this prototype.</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        {selectableRoles.map((item) => {
          const Icon = config[item].icon;
          return <button key={item} onClick={() => setRole(item)} className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-left text-xs font-bold ${role === item ? 'border-emerald-800 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'}`}>
            <Icon size={15} />{config[item].label}
          </button>;
        })}
      </div>
      <form onSubmit={submit} className="mt-5 space-y-4">
        {mode === 'register' && <label className="block text-xs font-bold">Full name<input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" placeholder="Your name" /></label>}
        <label className="block text-xs font-bold">Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" placeholder="you@example.com" /></label>
        <label className="block text-xs font-bold">Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" placeholder="At least 8 characters" /></label>
        {profileFields}
        <Button type="submit" className="w-full">{mode === 'login' ? 'Continue to dashboard' : 'Create account'} <ArrowRight size={15} /></Button>
      </form>
      <div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200" /><span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">quick demo access</span><span className="h-px flex-1 bg-slate-200" /></div>
      <p className="mb-2 text-center text-xs text-slate-500">Demo password: <code>Password123!</code></p>
      <div className="grid grid-cols-2 gap-2">
        {roles.map((item) => <button key={item} onClick={() => login(item)} className="rounded-lg border border-slate-200 px-2 py-2.5 text-xs font-bold text-slate-600 hover:bg-emerald-50">{config[item].label} demo</button>)}
      </div>
    </div>
  </main>;
}
