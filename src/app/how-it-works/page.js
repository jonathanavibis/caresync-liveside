import Link from 'next/link';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const STEPS = [
  {
    number: 'Step 01',
    title: 'Discover a BMDC-Verified Specialist',
    description:
      'Use our combined department, location, fee, and visit-mode filters—or describe your symptoms to the AI Health Assistant for specialty triage.',
    icon: Search,
  },
  {
    number: 'Step 02',
    title: 'Atomic 15-Minute Slot Reservation',
    description:
      'Choose an open Asia/Dhaka consultation slot. Our database locks the slot atomically for 15 minutes so two patients can never double-book the same minute.',
    icon: Lock,
  },
  {
    number: 'Step 03',
    title: 'Server-Verified Stripe Payment',
    description:
      'Pay consultation fees securely via Stripe Hosted Checkout. Our server verifies payment status, amount, and currency directly with Stripe before confirming.',
    icon: CreditCard,
  },
  {
    number: 'Step 04',
    title: 'Attend Consultation & Download Records',
    description:
      'Join your clinic chamber or Online video consultation, receive structured prescriptions and clinical notes, and download PDF receipts with doctor registration details.',
    icon: FileText,
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <Badge variant="secondary">CareSync Care Journey</Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          How CareSync Works
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Built around transparent clinical credentials, conflict-free Asia/Dhaka scheduling, and
          end-to-end digital records for patients and doctors.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <Card key={step.number} className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <Badge variant="outline" className="font-mono">
                    {step.number}
                  </Badge>
                </div>
                <CardTitle className="mt-3">{step.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {step.description}
                </CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="flex h-full flex-col">
          <CardHeader>
            <CalendarClock className="h-7 w-7 text-primary" />
            <CardTitle className="mt-2 text-lg">Asia/Dhaka Time Standard</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto text-sm text-muted-foreground">
            All slot dates and start/end windows are enforced in Asia/Dhaka (UTC+06:00) with
            overlap prevention and past-slot rejection.
          </CardContent>
        </Card>

        <Card className="flex h-full flex-col">
          <CardHeader>
            <Video className="h-7 w-7 text-primary" />
            <CardTitle className="mt-2 text-lg">In-Person &amp; Online Modes</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto text-sm text-muted-foreground">
            Each slot clearly states whether it is a physical chamber visit or an online telehealth
            session, with matching fee snapshot.
          </CardContent>
        </Card>

        <Card className="flex h-full flex-col">
          <CardHeader>
            <ShieldCheck className="h-7 w-7 text-primary" />
            <CardTitle className="mt-2 text-lg">Admin-Verified Doctors</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto text-sm text-muted-foreground">
            Only doctors whose BMDC registration number and license proof are verified by an admin
            can publish slots or appear in search.
          </CardContent>
        </Card>
      </div>

      <Card className="bg-secondary/50">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-8 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              Ready to book your consultation?
            </h2>
            <p className="text-sm text-muted-foreground">
              Browse verified specialists or start with our AI Health Assistant.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/doctors">
                Find Specialists <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/assistant">
                <Sparkles className="h-4 w-4" />
                AI Triage
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
