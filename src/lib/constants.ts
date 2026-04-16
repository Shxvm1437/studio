import type { LucideIcon } from 'lucide-react';
import { 
  LayoutDashboard, 
  Hand, 
  BookOpen, 
  User, 
  Sparkles, 
  Bot, 
  Info, 
  LifeBuoy, 
  FolderKanban, 
  Download, 
  MessageSquare,
  Bell,
  Languages,
  ShieldCheck,
  Headset,
  LogOut,
  Moon
} from 'lucide-react';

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
  },
  { href: '/dashboard/community', label: 'Community', icon: MessageSquare, tooltip: 'Community Forum' },
  { href: '/dashboard/chatbot', label: 'Assist', icon: Bot, tooltip: 'SAMVEDNA Assist' },
];

export const SETTINGS_ITEMS = [
  { id: 'dark-mode', label: 'Dark Mode', icon: Moon, type: 'toggle' },
  { id: 'profile', href: '/dashboard/profile', label: 'Profile', icon: User },
  { id: 'notifications', href: '/dashboard/settings', label: 'Notification', icon: Bell },
  { id: 'language', label: 'Language', icon: Languages, type: 'trigger' },
  { id: 'account', href: '/dashboard/settings', label: 'Account & Security', icon: ShieldCheck },
  { id: 'contact', href: '/dashboard/support', label: 'Contact us', icon: Headset },
  { id: 'about', href: '/dashboard/about', label: 'About Us', icon: Info },
];
