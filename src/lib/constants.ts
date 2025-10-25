import type { LucideIcon } from 'lucide-react';
import { LayoutDashboard, Hand, Type, Mic, BookOpen, User, Sparkles, Bot, Info } from 'lucide-react';

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  tooltip: string;
};

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, tooltip: 'Dashboard' },
  { href: '/dashboard/translate', label: 'Translate', icon: Hand, tooltip: 'Real-time Translation' },
  { href: '/dashboard/text-to-sign', label: 'Text to Sign', icon: Type, tooltip: 'Text to Sign' },
  { href: '/dashboard/speech-to-sign', label: 'Speech to Sign', icon: Mic, tooltip: 'Speech to Sign' },
  { href: '/dashboard/learn', label: 'Learn', icon: BookOpen, tooltip: 'Learning Modules' },
  { href: '/dashboard/avatar', label: 'Avatar', icon: User, tooltip: 'Customize Avatar' },
  { href: '/dashboard/chatbot', label: 'Assist', icon: Bot, tooltip: 'SAMVEDNA Assist' },
  { href: '/dashboard/improve', label: 'Improve AI', icon: Sparkles, tooltip: 'Improve Translation' },
  { href: '/dashboard/about', label: 'About', icon: Info, tooltip: 'About SAMVEDNA' },
];
