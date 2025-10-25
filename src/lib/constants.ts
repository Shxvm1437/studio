import type { LucideIcon } from 'lucide-react';
import { LayoutDashboard, Hand, BookOpen, User, Sparkles, Bot, Info, LifeBuoy, FolderKanban } from 'lucide-react';

export type NavSubItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  tooltip: string;
  subItems?: NavSubItem[];
};

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, tooltip: 'Dashboard' },
  { href: '/dashboard/translate', label: 'Translate', icon: Hand, tooltip: 'Translation Tools' },
  { href: '/dashboard/learn', label: 'Learn', icon: BookOpen, tooltip: 'Learning Modules' },
  { 
    href: '/dashboard/study', 
    label: 'Study', 
    icon: FolderKanban, 
    tooltip: 'Study Resources',
    subItems: [
        { href: '/dashboard/study/course', label: 'Course', icon: BookOpen },
        { href: '/dashboard/study/test', label: 'Test', icon: Sparkles },
        { href: '/dashboard/study/my-download', label: 'My Downloads', icon: User },
        { href: '/dashboard/study/material', label: 'Material', icon: Bot },
    ]
  },
  { href: '/dashboard/avatar', label: 'Avatar', icon: User, tooltip: 'Customize Avatar' },
  { href: '/dashboard/chatbot', label: 'Assist', icon: Bot, tooltip: 'SAMVEDNA Assist' },
  { href: '/dashboard/improve', label: 'Improve AI', icon: Sparkles, tooltip: 'Improve Translation' },
  { href: '/dashboard/support', label: 'Support', icon: LifeBuoy, tooltip: 'Support' },
  { href: '/dashboard/about', label: 'About', icon: Info, tooltip: 'About SAMVEDNA' },
];
