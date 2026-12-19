import Link from 'next/link';
import { Award, HeartPulse, Lock, ShieldCheck, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <Badge variant="secondary">About CareSync</Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Clinical Reliability Meets Modern Telehealth Scheduling.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          CareSync was designed to eliminate unverified doctor listings, overlapping clinic queues,
          and opaque consultation fees. We connect patients directly with verified medical
          practitioners across partner clinics and telehealth rooms.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="flex h-full flex-col">
          <CardHeader>
            <ShieldCheck className="h-8 w-8 text-primary" />
            <CardTitle className="mt-2">Strict Credential Governance</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto text-sm leading-relaxed text-muted-foreground">
            Doctors registering as Operators submit their BMDC registration number and medical
            license proof. Platform administrators audit every application before verification
            badges or public appointment slots become active.
          </CardContent>
        </Card>

        <Card className="flex h-full flex-col">
          <CardHeader>
            <Lock className="h-8 w-8 text-primary" />
            <CardTitle className="mt-2">Server-Enforced Security &amp; Ownership</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto text-sm leading-relaxed text-muted-foreground">
            Authentication uses signed JWT tokens inside httpOnly cookies, password hashing via
            bcrypt, and server-side ownership checks so patient notes, fees, and transaction audits
            cannot be tampered with from the browser.
          </CardContent>
        </Card>

        <Card className="flex h-full flex-col">
          <CardHeader>
            <Award className="h-8 w-8 text-primary" />
            <CardTitle className="mt-2">Transparent Receipts &amp; Prescriptions</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto text-sm leading-relaxed text-muted-foreground">
            Every confirmed booking captures a payment transaction ID, booking reference, and the
            attending physician’s verified registration number—all exportable as PDF receipts and
            downloadable clinical notes.
          </CardContent>
        </Card>

        <Card className="flex h-full flex-col">
          <CardHeader>
            <Users className="h-8 w-8 text-primary" />
            <CardTitle className="mt-2">Built for Three Coordinated Roles</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto text-sm leading-relaxed text-muted-foreground">
            Patients manage bookings and reviews; Operators run live patient queues, attendance, and
            analytics; Admins oversee verifications, departments, and payment integrity.
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-6">
        <HeartPulse className="h-8 w-8 shrink-0 text-primary" />
        <div className="flex-1">
          <h2 className="text-lg font-semibold">Have a partnership or patient support question?</h2>
          <p className="text-sm text-muted-foreground">
            Reach our clinical support desk or submit a tracked support ticket anytime.
          </p>
        </div>
        <Button asChild>
          <Link href="/contact">Contact Support</Link>
        </Button>
      </div>
    </div>
  );
}
