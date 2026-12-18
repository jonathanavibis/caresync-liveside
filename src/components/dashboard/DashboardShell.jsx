'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  CreditCard,
  Crown,
  Heart,
  LifeBuoy,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  TicketCheck,
  UserCircle,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const PLAN_LABELS = {
  free: 'Basic Plan',
  plus_monthly: 'CareSync Plus',
  family_annual: 'Family Care',
};

function DashboardSidebarNav() {
  const { user } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || '';

  if (!user) return null;

  const initials = (user.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const isActiveMembership =
    user.membership?.status === 'active' &&
    user.membership?.plan !== 'free' &&
    (!user.membership?.expiresAt || new Date(user.membership.expiresAt) > new Date());

  const activePlan = isActiveMembership
    ? PLAN_LABELS[user.membership.plan] || user.membership.planName || 'CareSync Plus'
    : 'Basic Plan';

  const patientLinks = [
    {
      href: '/dashboard/patient?tab=appointments',
      label: 'Appointments',
      icon: CalendarCheck,
      active:
        pathname === '/dashboard/patient' &&
        (!currentTab || currentTab === 'appointments'),
    },
    {
      href: '/dashboard/patient?tab=payments',
      label: 'Payment History',
      icon: CreditCard,
      active: pathname === '/dashboard/patient' && currentTab === 'payments',
    },
    {
      href: '/dashboard/patient?tab=membership',
      label: 'Membership',
      icon: Crown,
      active: pathname === '/dashboard/patient' && currentTab === 'membership',
    },
    {
      href: '/dashboard/patient?tab=wishlist',
      label: 'Saved Doctors',
      icon: Heart,
      active: pathname === '/dashboard/patient' && currentTab === 'wishlist',
    },
    {
      href: '/doctors',
      label: 'Find Specialists',
      icon: Stethoscope,
      active: pathname.startsWith('/doctors'),
    },
    {
      href: '/profile',
      label: 'Profile Settings',
      icon: UserCircle,
      active: pathname === '/profile',
    },
  ];

  const operatorLinks = [
    {
      href: '/dashboard/operator?tab=queue',
      label: 'Patient Queue',
      icon: ClipboardList,
      active:
        pathname === '/dashboard/operator' && (!currentTab || currentTab === 'queue'),
    },
    {
      href: '/dashboard/operator?tab=schedule',
      label: 'Schedule & Slots',
      icon: CalendarClock,
      active: pathname === '/dashboard/operator' && currentTab === 'schedule',
    },
    {
      href: '/dashboard/operator?tab=analytics',
      label: 'Analytics',
      icon: BarChart3,
      active: pathname === '/dashboard/operator' && currentTab === 'analytics',
    },
    {
      href: '/profile',
      label: 'Profile & License',
      icon: UserCircle,
      active: pathname === '/profile',
    },
  ];

  const adminLinks = [
    {
      href: '/dashboard/admin?tab=overview',
      label: 'Overview',
      icon: ShieldCheck,
      active:
        pathname === '/dashboard/admin' && (!currentTab || currentTab === 'overview'),
    },
    {
      href: '/dashboard/admin?tab=doctors',
      label: 'Doctors & Licenses',
      icon: Stethoscope,
      active: pathname === '/dashboard/admin' && currentTab === 'doctors',
    },
    {
      href: '/dashboard/admin?tab=users',
      label: 'Users & Roles',
      icon: Users,
      active: pathname === '/dashboard/admin' && currentTab === 'users',
    },
    {
      href: '/dashboard/admin?tab=departments',
      label: 'Departments',
      icon: Building2,
      active: pathname === '/dashboard/admin' && currentTab === 'departments',
    },
    {
      href: '/dashboard/admin?tab=bookings',
      label: 'All Bookings',
      icon: CalendarCheck,
      active: pathname === '/dashboard/admin' && currentTab === 'bookings',
    },
    {
      href: '/dashboard/admin?tab=payments',
      label: 'Transaction Audit',
      icon: ReceiptText,
      active: pathname === '/dashboard/admin' && currentTab === 'payments',
    },
    {
      href: '/dashboard/admin?tab=tickets',
      label: 'Support Tickets',
      icon: TicketCheck,
      active: pathname === '/dashboard/admin' && currentTab === 'tickets',
    },
    {
      href: '/profile',
      label: 'Profile Settings',
      icon: UserCircle,
      active: pathname === '/profile',
    },
  ];

  const links =
    user.role === 'operator'
      ? operatorLinks
      : user.role === 'admin'
        ? adminLinks
        : patientLinks;

  return (
    <aside className="w-full shrink-0 lg:w-64">
      <div className="sticky top-20 space-y-4">
        {/* Profile Identity Card */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center gap-3">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-11 w-11 shrink-0 rounded-xl border border-border object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-3">
            <Badge variant="secondary" className="capitalize text-[11px]">
              {user.role}
            </Badge>
            {user.role === 'patient' && (
              <Badge
                variant={isActiveMembership ? 'success' : 'outline'}
                className="text-[11px]"
              >
                <Crown className="h-3 w-3" />
                {activePlan}
              </Badge>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Dashboard sidebar"
          className="flex gap-1.5 overflow-x-auto rounded-2xl border border-border bg-card p-2 shadow-xs lg:flex-col"
        >
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  item.active
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Support Shortcut */}
        <Link
          href="/contact"
          className="hidden items-center gap-3 rounded-2xl border border-border bg-secondary/40 p-3.5 text-xs transition-colors hover:border-primary/40 lg:flex"
        >
          <LifeBuoy className="h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="font-semibold text-foreground">Need Assistance?</p>
            <p className="text-muted-foreground">Open a CareSync support ticket</p>
          </div>
        </Link>
      </div>
    </aside>
  );
}

export function DashboardShell({ children }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:gap-8 lg:px-8">
        <Suspense
          fallback={
            <div className="h-64 w-full shrink-0 animate-pulse rounded-2xl bg-muted lg:w-64" />
          }
        >
          <DashboardSidebarNav />
        </Suspense>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
