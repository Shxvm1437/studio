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
} from '@/components/ui/sidebar';
import { NAV_ITEMS } from '@/lib/constants';
import { Hand } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DashboardHeader } from '@/components/dashboard-header';
import { cn } from '@/lib/utils';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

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
            <Hand className="size-6 shrink-0 text-primary" />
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
          <SidebarMenu>
            {NAV_ITEMS.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} legacyBehavior passHref>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={{ children: item.tooltip }}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <div className="group-data-[collapsible=icon]:hidden p-2">
            <div className="bg-accent rounded-lg p-4 text-center">
              <h3 className="font-bold text-sm">Need Help?</h3>
              <p className="text-xs text-muted-foreground mt-1 mb-3">
                Visit our support center for assistance.
              </p>
              <Button size="sm" className="w-full">Support</Button>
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
