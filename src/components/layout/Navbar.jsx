'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { HeartPulse, LogOut, Menu, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { RoleBadgeDropdown } from '@/components/layout/RoleBadgeDropdown';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { getDashboardPathByRole } from '@/components/shared/ProtectedRoute';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/doctors', label: 'Find Specialists' },
  { href: '/departments', label: 'Clinics & Departments' },
  { href: '/memberships', label: 'Memberships' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/assistant', label: 'AI Health Assistant', isAi: true },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleMobileLogout() {
    try {
      await logout();
      setMobileOpen(false);
      toast.success('Signed out of CareSync');
      router.push('/');
    } catch (err) {
      toast.error(err.message || 'Could not log out');
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <HeartPulse className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold">
            Care<span className="text-primary">Sync</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-secondary text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {item.isAi && <Sparkles className="h-3.5 w-3.5 text-primary" />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth actions / Role badge dropdown */}
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {isLoading ? (
            <div className="h-9 w-36 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <RoleBadgeDropdown />
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          {!isLoading && user && <RoleBadgeDropdown onNavigate={() => setMobileOpen(false)} />}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-secondary text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {item.isAi && <Sparkles className="h-4 w-4 text-primary" />}
                  {item.label}
                </Link>
              );
            })}

            {!isLoading && !user && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Button variant="outline" asChild onClick={() => setMobileOpen(false)}>
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild onClick={() => setMobileOpen(false)}>
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}

            {!isLoading && user && (
              <div className="mt-3 flex flex-col gap-1 border-t border-border pt-3">
                <Link
                  href={getDashboardPathByRole(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                >
                  Dashboard
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleMobileLogout}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
