import Link from 'next/link';
import { HeartPulse, ShieldCheck } from 'lucide-react';

const FOOTER_LINKS = [
  { href: '/doctors', label: 'Find Specialists' },
  { href: '/departments', label: 'Clinics & Departments' },
  { href: '/memberships', label: 'Memberships' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/assistant', label: 'AI Health Assistant' },
  { href: '/about', label: 'About CareSync' },
  { href: '/contact', label: 'Contact & Support' },
];

function XLogo({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & Disclaimer */}
          <div className="space-y-4 md:col-span-6">
            <Link href="/" className="inline-flex items-center gap-2.5 font-semibold">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <HeartPulse className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold">
                Care<span className="text-primary">Sync</span>
              </span>
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Verified specialist scheduling, secure clinical payments, and telehealth coordination
              across accredited clinics in Bangladesh.
            </p>

            <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p>
                <strong>Medical Disclaimer:</strong> CareSync facilitates appointment scheduling,
                telehealth records, and informational AI triage guidance. It does not replace an
                emergency medical evaluation. In life-threatening situations, call <strong>999</strong>{' '}
                or visit the nearest hospital emergency department immediately.
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-4">
            <h4 className="text-sm font-semibold text-foreground">Platform</h4>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Helpline */}
          <div className="space-y-4 md:col-span-2">
            <h4 className="text-sm font-semibold text-foreground">Connect</h4>
            <div className="flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CareSync on X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <XLogo className="h-4 w-4" />
              </a>
            </div>
            <div className="text-xs text-muted-foreground">
              <p className="font-medium text-foreground">Patient Care Desk</p>
              <p className="mt-1">Hotline: +880 9612-000999</p>
              <p>Emergency: 999 (24/7)</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CareSync Health Platform. All rights reserved.</p>
          <p>Timezone Standard: Asia/Dhaka (UTC+06:00) &middot; Verified BMDC Specialists</p>
        </div>
      </div>
    </footer>
  );
}
