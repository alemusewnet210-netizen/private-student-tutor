import { useEffect, useState } from 'react';
import { Bell, GraduationCap, Menu, X } from 'lucide-react';
import type { Listing, Page } from '../../types';
import { Button } from '../ui/Primitives';

type PublicNavbarProps = {
  page: Page;
  setPage: (page: Page) => void;
  setAuthMode: (mode: 'login' | 'register') => void;
  listings: Listing[];
};

const links: [Page, string][] = [
  ['home', 'Home'],
  ['tutors', 'Find tutors'],
  ['centers', 'Training centers'],
  ['about', 'About'],
  ['contact', 'Contact'],
];

function storedAnnouncements() {
  try {
    const saved = JSON.parse(localStorage.getItem('sb_announcements') || '[]') as unknown;
    return Array.isArray(saved) && saved.every((item) => typeof item === 'string') ? saved : [];
  } catch {
    return [];
  }
}

export function PublicNavbar({ page, setPage, setAuthMode, listings }: PublicNavbarProps) {
  const [menu, setMenu] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [announcements, setAnnouncements] = useState<string[]>(storedAnnouncements);
  const [readNotifications, setReadNotifications] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sb_public_read_notifications') || '[]') as unknown;
      return Array.isArray(saved) && saved.every((item) => typeof item === 'string') ? saved : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'sb_announcements') setAnnouncements(storedAnnouncements());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);
  const listingNotifications = listings.flatMap((listing) => {
    if (!listing.isNew || !listing.createdAt) return [];
    const createdAt = new Date(listing.createdAt);
    if (!Number.isFinite(createdAt.getTime())) return [];
    return [{
      id: `listing:${listing.id}`,
      listing,
      date: createdAt.toLocaleDateString(),
      message: `New ${listing.role === 'tutor' ? 'tutor' : 'training center'} added`,
    }];
  });
  const announcementNotifications = announcements.map((message, index) => ({
    id: `announcement:${index}:${message}`,
    listing: null,
    date: '',
    message,
    detail: 'Platform announcement',
  }));
  const notifications = [
    ...listingNotifications.map((item) => ({ ...item, detail: `${item.listing.name} · ${item.listing.subject}` })),
    ...announcementNotifications,
  ];
  const unreadCount = notifications.filter((item) => !readNotifications.includes(item.id)).length;

  const toggleNotifications = () => {
    if (notificationsOpen) {
      setNotificationsOpen(false);
      return;
    }
    const read = [...new Set([...readNotifications, ...notifications.map((item) => item.id)])];
    localStorage.setItem('sb_public_read_notifications', JSON.stringify(read));
    setReadNotifications(read);
    setNotificationsOpen(true);
  };

  const openLogin = () => {
    setAuthMode('login');
    setPage('auth');
    setMenu(false);
    setNotificationsOpen(false);
  };

  return <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
    <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 lg:px-8">
      <button onClick={() => setPage('home')} className="flex items-center gap-2.5 text-left">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-800 text-white"><GraduationCap size={22} /></span>
        <span className="text-sm font-extrabold leading-tight tracking-tight">
          student-tutor <span className="block text-emerald-700">training center</span>
        </span>
      </button>
      <nav className="hidden items-center gap-12 lg:ml-auto lg:mr-16 lg:flex">
        {links.map(([id, label]) => <button
          key={id}
          onClick={() => setPage(id)}
          className={`text-sm font-bold ${page === id ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-900'}`}
        >{label}</button>)}
      </nav>
      <div className="ml-auto flex items-center gap-2 lg:ml-0">
        <div className="relative">
          <button
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} new` : ''}`}
            aria-expanded={notificationsOpen}
            onClick={toggleNotifications}
            className="relative grid size-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Bell size={19} />
            {unreadCount > 0 && <span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">{unreadCount}</span>}
          </button>
          {notificationsOpen && <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <b className="text-sm">Notifications</b>
              <span className="text-xs text-slate-400">Recent updates</span>
            </div>
            {notifications.length ? <div className="max-h-80 overflow-y-auto">
              {notifications.map(({ id, listing, date, message, detail }) => <button
                key={id}
                onClick={() => { if (listing) setPage(listing.role === 'tutor' ? 'tutors' : 'centers'); else setPage('home'); setNotificationsOpen(false); }}
                className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-slate-50"
              >
                <span className="block text-sm font-semibold text-slate-800">{message}</span>
                <span className="mt-1 block truncate text-xs text-slate-500">{detail}</span>
                {date && <span className="mt-1 block text-[11px] text-slate-400">Added {date}</span>}
              </button>)}
            </div> : <p className="px-4 py-5 text-sm text-slate-500">No new notifications.</p>}
          </div>}
        </div>
        <Button outline onClick={openLogin} className="px-3 py-2 text-xs sm:text-sm">Log in</Button>
        <button
          onClick={() => setMenu(!menu)}
          className="grid size-10 place-items-center rounded-lg border border-slate-200 lg:hidden"
          aria-label={menu ? 'Close navigation' : 'Open navigation'}
        >
          {menu ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
    </div>
    {menu && <div className="border-t border-slate-200 bg-white p-4 lg:hidden">
      <nav className="grid">
        {links.map(([id, label]) => <button
          key={id}
          onClick={() => { setPage(id); setMenu(false); }}
          className="rounded-lg p-3 text-left text-sm font-bold"
        >{label}</button>)}
      </nav>
    </div>}
  </header>;
}
