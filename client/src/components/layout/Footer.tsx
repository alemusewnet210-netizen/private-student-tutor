import { GraduationCap } from 'lucide-react';
import type { Page } from '../../types';

const links: [Page, string][] = [
  ['tutors', 'Find tutors'],
  ['centers', 'Training centers'],
];

export function Footer({ setPage }: { setPage: (page: Page) => void }) {
  return <footer className="bg-[#132b28] text-white">
    <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-11 md:grid-cols-3 lg:px-8">
      <div>
        <p className="flex items-center gap-2 font-extrabold"><GraduationCap size={20} />student-tutor training center</p>
        <p className="mt-3 max-w-sm text-sm leading-6 text-white/60">A better fit for every learner. Find people and programs that help you move forward.</p>
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Explore</p>
        <div className="mt-4 grid gap-2 text-sm text-white/80">
          {links.map(([id, label]) => <button key={id} onClick={() => setPage(id)} className="text-left">{label}</button>)}
        </div>
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Your next step</p>
        <p className="mt-4 text-sm text-white/70">Explore options that fit the way you learn.</p>
      </div>
    </div>
    <div className="border-t border-white/10 py-4 text-center text-xs text-white/45">© 2026 student-tutor training center · Learning starts with the right connection.</div>
  </footer>;
}
