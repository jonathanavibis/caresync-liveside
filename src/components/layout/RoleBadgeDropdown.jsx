'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarClock,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Shield,
  UserCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { getDashboardPathByRole } from '@/components/shared/ProtectedRoute';

const ROLE_META = {
  patient: { label: 'Patient', variant: 'secondary' },
  operator: { label: 'Operator', variant: 'success' },
  admin: { label: 'Admin', variant: 'default' },
};

export function RoleBadgeDropdown({ onNavigate }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  if (!user) return null;

  const roleInfo = ROLE_META[user.role] || ROLE_META.patient;
  const dashboardPath = getDashboardPathByRole(user.role);
  const initials = (user.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const secondLink =
    user.role === 'operator'
      ? {
          href: '/dashboard/operator?tab=schedule',
          label: 'Schedule',
          icon: CalendarClock,
        }
      : user.role === 'admin'
        ? {
            href: '/dashboard/admin',
            label: 'Verifications & Audit',
            icon: Shield,
          }
        : {
            href: '/dashboard/patient?tab=appointments',
            label: 'Appointments',
            icon: ClipboardList,
          };

  const SecondIcon = secondLink.icon;

  async function handleLogout() {
    try {
      await logout();
      setOpen(false);
      if (onNavigate) onNavigate();
      toast.success('Signed out of CareSync');
      router.push('/');
    } catch (err) {
      toast.error(err.message || 'Could not log out');
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 rounded-full border border-border bg-card p-1 text-sm transition-colors hover:border-primary/50 hover:bg-muted/60 cursor-pointer sm:gap-2.5 sm:py-1 sm:pl-1.5 sm:pr-3"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-7 w-7 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {initials}
          </span>
        )}
        <span className="hidden max-w-28 truncate font-medium text-foreground sm:inline">
          {user.name}
        </span>
        <Badge variant={roleInfo.variant} className="hidden px-2 py-0 text-[11px] sm:inline-flex">
          {roleInfo.label}
        </Badge>
        <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
        >
          <div className="border-b border-border px-3 py-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              href={dashboardPath}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                if (onNavigate) onNavigate();
              }}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
            >
              <LayoutDashboard className="h-4 w-4 text-primary" />
              Dashboard
            </Link>

            <Link
              href={secondLink.href}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                if (onNavigate) onNavigate();
              }}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
            >
              <SecondIcon className="h-4 w-4 text-primary" />
              {secondLink.label}
            </Link>

            <Link
              href="/profile"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                if (onNavigate) onNavigate();
              }}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
            >
              <UserCircle className="h-4 w-4 text-primary" />
              Profile
            </Link>
          </div>

          <div className="border-t border-border pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
