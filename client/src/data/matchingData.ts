import type { Booking, Listing, Person, Program, Request, Role } from '../types';

export { type Booking, type Listing, type Person, type Program, type Request, type Role };

export const demoUsers: Record<Role, { name: string; email: string }> = {
  student: { name: 'Abebe Kebede', email: 'student@scholarbridge.edu' },
  tutor: { name: 'Dr. Hanna Tesfaye', email: 'tutor@scholarbridge.edu' },
  center: { name: 'Addis STEM Academy', email: 'center@scholarbridge.edu' },
  admin: { name: 'System Admin', email: 'admin@scholarbridge.edu' },
};

export const listings: Listing[] = [
  { id: 'l1', name: 'Daniel Tesfaye', role: 'tutor', subject: 'Mathematics & Physics', location: 'Addis Ababa', mode: 'Hybrid', price: 32, rating: '4.9', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80', verified: true },
  { id: 'l2', name: 'Liya Tadesse', role: 'tutor', subject: 'English & IELTS preparation', location: 'Online', mode: 'Online', price: 28, rating: '5.0', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80', verified: true },
  { id: 'l3', name: 'BrightPath Academy', role: 'center', subject: 'Software development bootcamp', location: 'Addis Ababa', mode: 'In person', price: 420, rating: '4.8', image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80', verified: true },
  { id: 'l4', name: 'Mekdes Abebe', role: 'tutor', subject: 'Computer science & coding', location: 'Online', mode: 'Online', price: 38, rating: '4.9', image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=900&q=80', verified: true },
  { id: 'l5', name: 'Horizon Learning Hub', role: 'center', subject: 'University entrance preparation', location: 'Bole, Addis Ababa', mode: 'Hybrid', price: 180, rating: '4.7', image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80', verified: false },
  { id: 'l6', name: 'Abel Girma', role: 'tutor', subject: 'Chemistry & biology', location: 'Addis Ababa', mode: 'In person', price: 30, rating: '4.8', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80', verified: true },
];

export const initialBookings: Booking[] = [
  { id: 'b1', provider: 'Daniel Tesfaye', title: 'Algebra tutoring', date: 'May 22 · 3:30 PM', status: 'Accepted', escrowStatus: 'held', amount: 32 },
  { id: 'b2', provider: 'Liya Tadesse', title: 'IELTS speaking practice', date: 'May 24 · 10:00 AM', status: 'Pending', escrowStatus: 'held', amount: 28 },
  { id: 'b3', provider: 'Daniel Tesfaye', title: 'Physics foundations', date: 'May 16 · 4:00 PM', status: 'Completed', escrowStatus: 'held', amount: 32 },
];

export const initialRequests: Request[] = [
  { id: 'r1', name: 'Maya Bekele', detail: 'Mathematics · Grade 11 · Twice weekly', status: 'Pending' },
  { id: 'r2', name: 'Abel Girma', detail: 'Physics · University entrance preparation', status: 'Pending' },
  { id: 'r3', name: 'Hana Mulu', detail: 'Algebra · High school · Online', status: 'Accepted' },
];

export const initialPrograms: Program[] = [
  { id: 'p1', name: 'Full-stack Web Development', subject: 'Technology', fee: 420, enrolled: 18, capacity: 24 },
  { id: 'p2', name: 'University Entrance Prep', subject: 'Exam preparation', fee: 180, enrolled: 32, capacity: 40 },
  { id: 'p3', name: 'Business English Intensive', subject: 'Languages', fee: 240, enrolled: 14, capacity: 20 },
];

export const initialPeople: Person[] = [
  { id: 'u1', name: 'Maya Bekele', email: 'maya@example.com', role: 'student', status: 'Active' },
  { id: 'u2', name: 'Daniel Tesfaye', email: 'daniel@example.com', role: 'tutor', status: 'Active' },
  { id: 'u3', name: 'BrightPath Academy', email: 'hello@brightpath.edu', role: 'center', status: 'Pending' },
  { id: 'u4', name: 'Liya Tadesse', email: 'liya@example.com', role: 'tutor', status: 'Active' },
  { id: 'u5', name: 'Horizon Learning Hub', email: 'info@horizon.edu', role: 'center', status: 'Suspended' },
];