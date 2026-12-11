import {
  Activity,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  GraduationCap,
  Heart,
  LayoutDashboard,
  Mail,
  MessageCircle,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users,
} from 'lucide-react';
import type { NavItem, Role } from '../types';

export const roleNavigation: Record<Role, { label: string; icon: typeof GraduationCap; nav: NavItem[] }> = {
  student: {
    label: 'Student',
    icon: GraduationCap,
    nav: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'matching', label: 'Find tutors & centers', icon: Search },
      { id: 'bookings', label: 'Matches & bookings', icon: CalendarDays },
      { id: 'programs', label: 'Enrolled programs', icon: BookOpen },
      { id: 'messages', label: 'Messages', icon: MessageCircle },
      { id: 'favorites', label: 'Saved favorites', icon: Heart },
      { id: 'reviews', label: 'My reviews', icon: Star },
      { id: 'profile', label: 'Profile settings', icon: Settings2 },
    ],
  },
  tutor: {
    label: 'Private tutor',
    icon: BookOpen,
    nav: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'requests', label: 'Match requests', icon: Users },
      { id: 'schedule', label: 'Schedule & availability', icon: CalendarDays },
      { id: 'students', label: 'Active students', icon: GraduationCap },
      { id: 'subjects', label: 'Subjects & rates', icon: DollarSign },
      { id: 'messages', label: 'Messages', icon: MessageCircle },
      { id: 'earnings', label: 'Earnings & payouts', icon: Activity },
      { id: 'reviews', label: 'Ratings & reviews', icon: Star },
      { id: 'profile', label: 'Profile & verification', icon: ShieldCheck },
    ],
  },
  center: {
    label: 'Training center',
    icon: Building2,
    nav: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'programs', label: 'Programs & courses', icon: BookOpen },
      { id: 'enrollments', label: 'Enrollment requests', icon: Users },
      { id: 'instructors', label: 'Assigned tutors', icon: GraduationCap },
      { id: 'schedule', label: 'Class schedules', icon: CalendarDays },
      { id: 'messages', label: 'Messages', icon: MessageCircle },
      { id: 'analytics', label: 'Center analytics', icon: Activity },
      { id: 'profile', label: 'Profile & accreditation', icon: ShieldCheck },
    ],
  },
  admin: {
    label: 'System administrator',
    icon: ShieldCheck,
    nav: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'users', label: 'User management', icon: Users },
      { id: 'approvals', label: 'Verification & approvals', icon: ShieldCheck },
      { id: 'categories', label: 'Matching categories', icon: SlidersHorizontal },
      { id: 'transactions', label: 'Bookings & transactions', icon: DollarSign },
      { id: 'disputes', label: 'Reports & disputes', icon: CheckCircle2 },
      { id: 'inquiries', label: 'Contact inquiries', icon: Mail },
      { id: 'announcements', label: 'Announcements', icon: MessageCircle },
      { id: 'settings', label: 'System settings', icon: Settings2 },
    ],
  },
};

export const roles: Role[] = ['student', 'tutor', 'center', 'admin'];