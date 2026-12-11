import { useState } from 'react';
import { Bell, ChevronDown, GraduationCap, LogOut, Menu, Search, X } from 'lucide-react';
import { DashboardContent } from '../dashboards/DashboardContent';
import { roleNavigation as config } from '../../config/roleNavigation';
import { readPrototypeSetting } from '../../data/prototypeSettings';
import type { DashboardProps } from '../../types';

export function DashboardLayout(props: DashboardProps) {
  const { user, active, setActive, mobileOpen, setMobileOpen, logout, notice, setNotice } = props;
  const role = user.role; const details = config[role]; const current = details.nav.find((item) => item.id === active) ?? details.nav[0]; const Icon = details.icon;
  const pendingRequests = props.bookings.filter((booking) => booking.status === 'Pending').length;
  const [profileMenu, setProfileMenu] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationStorageKey = `sb_read_notifications:${user.email}`;
  const [readNotifications, setReadNotifications] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(notificationStorageKey) || '[]') as unknown;
      return Array.isArray(saved) && saved.every((item) => typeof item === 'string') ? saved : [];
    } catch {
      return [];
    }
  });
  const notifications = (readPrototypeSetting('Booking notifications', true) ? props.bookings : []).map((booking) => {
    const status = booking.status.toLowerCase();
    const message = role === 'student'
      ? status === 'pending' ? `Your request to ${booking.provider} was sent.` : `${booking.provider} ${status} your ${booking.title} booking.`
      : role === 'admin'
        ? `Booking ${status}: ${booking.title}.`
        : status === 'pending' ? `New booking request for ${booking.title}.` : `Booking ${booking.title} was ${status}.`;
    return { id: `${booking.id}:${booking.status}`, message, detail: `${booking.provider} · ${booking.date}` };
  });
  const unreadCount = notifications.filter((item) => !readNotifications.includes(item.id)).length;
  const openNotifications = () => {
    if (notificationsOpen) {
      setNotificationsOpen(false);
      return;
    }
    const read = [...new Set([...readNotifications, ...notifications.map((item) => item.id)])];
    localStorage.setItem(notificationStorageKey, JSON.stringify(read));
    setReadNotifications(read);
    setNotificationsOpen(true);
  };
  const openNotificationDestination = () => {
    setActive(role === 'student' ? 'bookings' : role === 'tutor' ? 'requests' : role === 'center' ? 'enrollments' : 'transactions');
    setNotificationsOpen(false);
  };
  return <div className="min-h-screen bg-[#f5f7f5] text-slate-900">{mobileOpen && <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" />}<aside className={`fixed inset-y-0 left-0 z-50 flex w-[278px] flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}><div className="flex h-[72px] items-center justify-between border-b border-slate-100 px-5"><div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-emerald-800 text-white"><GraduationCap size={20} /></span><span className="whitespace-nowrap text-xs font-extrabold tracking-tight">student-tutor training center<small className="block text-[9px] uppercase tracking-widest text-slate-400">Workspace</small></span></div><button onClick={() => setMobileOpen(false)} className="lg:hidden" aria-label="Close menu"><X size={18} /></button></div><div className="mx-4 mt-5 flex items-center gap-3 rounded-xl bg-[#edf2ed] p-3"><span className="grid size-10 place-items-center rounded-lg bg-white text-emerald-800"><Icon size={19} /></span><span className="min-w-0"><b className="block truncate text-sm">{user.name}</b><small className="text-xs text-slate-500">{details.label}</small></span><ChevronDown size={14} className="ml-auto" /></div><p className="px-6 pb-2 pt-7 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Workspace</p><nav className="flex-1 space-y-1 overflow-y-auto px-3">{details.nav.map((item) => { const ItemIcon = item.icon; return <button key={item.id} onClick={() => { setActive(item.id); setMobileOpen(false); setNotice(''); }} className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-[13px] font-bold ${active === item.id ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}><ItemIcon size={17} />{item.label}{item.id === 'requests' && pendingRequests > 0 && <span className="ml-auto rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">{pendingRequests}</span>}</button>; })}</nav><div className="border-t border-slate-100 p-3"><button onClick={logout} className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-bold text-rose-700 hover:bg-rose-50"><LogOut size={17} />Sign out</button></div></aside>
    <div className="min-h-screen lg:pl-[278px]"><header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7"><div className="flex min-w-0 items-center gap-3"><button onClick={() => setMobileOpen(true)} className="grid size-9 place-items-center rounded-lg border border-slate-200 lg:hidden"><Menu size={18} /></button><div className="min-w-0"><p className="hidden text-xs text-slate-400 sm:block">{details.label} / Workspace</p><h1 className="truncate text-sm font-extrabold sm:mt-0.5 sm:text-base">{current.label}</h1></div></div><div className="flex items-center gap-2 sm:gap-4"><label className="hidden h-10 w-56 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 md:flex"><Search size={15} className="text-slate-400" /><input value={props.query} onChange={(e) => props.setQuery(e.target.value)} placeholder="Search workspace" className="w-full bg-transparent text-xs outline-none" /></label><div className="relative"><button aria-label={`Notifications${unreadCount ? `, ${unreadCount} new` : ''}`} aria-expanded={notificationsOpen} onClick={openNotifications} className="relative grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><Bell size={18} />{unreadCount > 0 && <span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">{unreadCount}</span>}</button>{notificationsOpen && <div className="absolute right-0 top-11 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"><div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><b className="text-sm">Notifications</b><span className="text-xs text-slate-400">Latest activity</span></div>{notifications.length ? <div className="max-h-80 overflow-y-auto">{notifications.slice(0, 6).map((item) => <button key={item.id} onClick={openNotificationDestination} className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-slate-50"><span className="block text-sm font-semibold text-slate-800">{item.message}</span><span className="mt-1 block truncate text-xs text-slate-500">{item.detail}</span></button>)}</div> : <p className="px-4 py-5 text-sm text-slate-500">You are all caught up.</p>}</div>}</div><div className="relative"><button onClick={() => setProfileMenu(!profileMenu)} className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-50"><span className="grid size-8 place-items-center rounded-full bg-[#f4d7bf] text-xs font-bold text-[#70401d]">{user.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span><span className="hidden text-left sm:block"><b className="block max-w-28 truncate text-xs">{user.name}</b><small className="text-[10px] text-slate-400">{details.label}</small></span><ChevronDown size={13} className="hidden sm:block" /></button>{profileMenu && <div className="absolute right-0 top-12 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl"><p className="truncate px-3 py-2 text-xs text-slate-500">{user.email}</p><button onClick={() => { setActive('profile'); setProfileMenu(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50">Profile settings</button><button onClick={logout} className="w-full rounded-lg px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50">Sign out</button></div>}</div></div></header><main className="mx-auto max-w-[1480px] p-4 sm:p-7 xl:p-9">{notice && <div className="mb-5 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15} /></button></div>}<DashboardContent {...props} /></main></div></div>;
}
