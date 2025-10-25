'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  SidebarMenuSub,
  SidebarMenuSubButton,
} from '@/components/ui/sidebar';
import { NAV_ITEMS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { DashboardHeader } from '@/components/dashboard-header';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/logo';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';


function NavMenu() {
  const pathname = usePathname();
  const [openSubMenu, setOpenSubMenu] = React.useState<string | null>(
    NAV_ITEMS.find(item => item.subItems?.some(sub => pathname.startsWith(sub.href)))?.href || null
  );

  return (
    <SidebarMenu>
      {NAV_ITEMS.map((item) =>
        item.subItems ? (
          <Collapsible key={item.href} open={openSubMenu === item.href} onOpenChange={() => setOpenSubMenu(openSubMenu === item.href ? null : item.href)}>
            <CollapsibleTrigger asChild>
               <SidebarMenuButton
                className="[&>svg:last-child]:-rotate-90 [&[data-state=open]>svg:last-child]:rotate-0"
                isActive={pathname.startsWith(item.href)}
                tooltip={{ children: item.tooltip }}
              >
                <item.icon />
                <span>{item.label}</span>
                <ChevronDown className="ml-auto transition-transform duration-200" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {item.subItems.map((subItem) => (
                  <SidebarMenuItem key={subItem.href}>
                     <SidebarMenuSubButton asChild isActive={pathname === subItem.href}>
                        <Link href={subItem.href}>
                            <span>{subItem.label}</span>
                        </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        ) : (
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
        )
      )}
    </SidebarMenu>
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
        <SidebarHeader>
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
          <NavMenu />
        </SidebarContent>
        <SidebarFooter>
          <div className="group-data-[collapsible=icon]:hidden p-2">
            <div className="bg-accent rounded-lg p-4 text-center">
              <h3 className="font-bold text-sm">Need Help?</h3>
              <p className="text-xs text-muted-foreground mt-1 mb-3">
                Visit our support center for assistance.
              </p>
              <Button size="sm" className="w-full" asChild>
                <Link href="/dashboard/support">Support</Link>
              </Button>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:px-6 sm:py-0">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
