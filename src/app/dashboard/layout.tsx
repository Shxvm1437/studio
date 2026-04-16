'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { NAV_ITEMS, SETTINGS_ITEMS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { DashboardHeader } from '@/components/dashboard-header';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/logo';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, LogOut, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Switch } from '@/components/ui/switch';
import { useUser, useAuth } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { signOut } from 'firebase/auth';
import { useLanguage } from '@/components/language-provider';

function SidebarUserHeader() {
  const { user } = useUser();
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  return (
    <div className="px-4 py-6 flex items-center gap-3">
      <Avatar className="h-12 w-12 border-2 border-primary/20">
        <AvatarImage src={user?.photoURL || ""} />
        <AvatarFallback className="bg-primary/10 text-primary font-bold">
          {getInitials(user?.displayName)}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <span className="font-bold text-base leading-tight">
          Hi, {user?.displayName?.split(' ')[0] || 'User'}
        </span>
        <Link href="/dashboard/profile" className="text-xs text-muted-foreground hover:text-primary transition-colors underline-offset-2 hover:underline">
          View profile
        </Link>
      </div>
    </div>
  );
}

function NavMenu() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const auth = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  return (
    <div className="flex flex-col h-full">
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>
            {NAV_ITEMS.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={{ children: item.tooltip }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <div className="mt-4 px-4">
        <div className="h-px bg-border/50 w-full" />
      </div>

      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>
            {SETTINGS_ITEMS.map((item) => (
              <SidebarMenuItem key={item.id}>
                {item.type === 'toggle' ? (
                  <div className="flex items-center justify-between px-2 py-1.5 w-full">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </div>
                    <Switch 
                      checked={theme === 'dark'} 
                      onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} 
                    />
                  </div>
                ) : (
                  <SidebarMenuButton
                    asChild={!!item.href}
                    isActive={item.href ? pathname === item.href : false}
                  >
                    {item.href ? (
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    ) : (
                      <button className="flex items-center gap-2 w-full text-left">
                        <item.icon />
                        <span>{item.label}</span>
                      </button>
                    )}
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <div className="mt-auto pb-4 px-2">
        <div className="px-2 py-4">
           <div className="h-px bg-border/50 w-full mb-4" />
           <Button 
            variant="ghost" 
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10 font-bold"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
        
        <div className="px-4 text-[10px] text-muted-foreground space-y-1">
          <p>App Version: 1.0.0</p>
          <p>Made with ❤️ for Learners</p>
        </div>
      </div>
    </div>
  );
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="border-b border-border/50">
          <div
            className={cn(
              'flex items-center gap-2 px-2 py-1.5',
              'group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0'
            )}
          >
            <Logo className="size-6 shrink-0" />
            <span
              className={cn(
                'text-lg font-semibold font-headline',
                'group-data-[collapsible=icon]:hidden'
              )}
            >
              SAMVEDNA
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarUserHeader />
          <NavMenu />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:px-6 sm:py-0">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
