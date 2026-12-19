'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck,
  CreditCard,
  Crown,
  FileText,
  Lock,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Users,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { DoctorCard } from '@/components/shared/DoctorCard';
import { DepartmentIcon } from '@/components/shared/DepartmentIcon';
import { ScrollReveal } from '@/components/shared/MotionPrimitives';
import { EmptyState, ErrorState, LoadingGridSkeleton } from '@/components/shared/StateViews';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Search or AI Triage',
    description:
      'Filter BMDC-verified doctors by department, location, and fee, or ask the AI Health Assistant to recommend the right specialty.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Hold a Real-Time Slot',
    description:
      'Pick an In-Person chamber or Online telehealth slot in Asia/Dhaka time with an atomic 15-minute reservation lock.',
    icon: CalendarCheck,
  },
  {
    step: '03',
    title: 'Confirm via Stripe',
    description:
      'Complete card payment securely via Stripe Checkout with server-side verification that guarantees conflict-free booking confirmation.',
    icon: CreditCard,
  },
  {
    step: '04',
    title: 'Consult & Download Records',
    description:
      'Attend your visit, receive digital prescriptions and consultation notes, and download verified PDF receipts anytime.',
    icon: FileText,
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Booking Dr. Farhana at Dhanmondi took under two minutes. The 15-minute slot hold prevented double-booking while I completed my Stripe Checkout payment.',
    patient: 'Nadia Sultana',
    visit: 'Cardiology · In-Person Visit',
    rating: 5,
  },
  {
    quote:
      'My father lives in Chattogram and needed a follow-up with a neurologist in Dhaka. The Online slot and downloadable prescription notes saved us a full-day trip.',
    patient: 'Rafiqul Islam',
    visit: 'Neurology · Telehealth Session',
    rating: 5,
  },
  {
    quote:
      'Being able to see the doctor’s verified BMDC registration number directly on the profile and PDF receipt gave our family real peace of mind.',
    patient: 'Maliha Chowdhury',
    visit: 'Pediatrics · Uttara Chamber',
    rating: 5,
  },
];

export default function HomePage() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('');

  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [metrics, setMetrics] = useState({
    verifiedDoctorCount: 0,
    departmentCount: 0,
    openSlotCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadHomeData() {
    setLoading(true);
    setError('');
    try {
      const [featRes, deptRes] = await Promise.all([
        apiFetch('/api/doctors/featured'),
        apiFetch('/api/departments'),
      ]);
      setFeaturedDoctors(featRes.doctors || []);
      if (featRes.metrics) {
        setMetrics(featRes.metrics);
      }
      setDepartments(deptRes.departments || []);
    } catch (err) {
      setError(err.message || 'Unable to load CareSync specialists and departments.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  function handleHeroSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedDept) params.set('department', selectedDept);
    const qs = params.toString();
    router.push(qs ? `/doctors?${qs}` : '/doctors');
  }

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section with Search */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-secondary/85 via-background to-accent/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(var(--primary)_0.75px,transparent_0.75px)] [background-size:22px_22px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-3xl"
          >
            <Badge variant="secondary" className="gap-1.5 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              BMDC-Verified Specialists &amp; Telehealth in Bangladesh
            </Badge>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Book Verified Doctors &amp; Telehealth Consultations Without the Wait.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Compare specialist fees, verify BMDC credentials, lock real-time consultation slots,
              and receive digital prescriptions and receipts on CareSync.
            </p>
          </motion.div>

          {/* Hero Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            onSubmit={handleHeroSearch}
            className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-3 shadow-md md:grid-cols-12"
          >
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search doctor name, specialty, clinic, or area (e.g. Dhanmondi)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 border-0 bg-muted/50 pl-10 focus-visible:ring-1"
              />
            </div>

            <div className="md:col-span-4">
              <select
                aria-label="Filter by department"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="h-11 w-full rounded-lg border-0 bg-muted/50 px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">All Clinical Departments</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept.slug}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" className="h-11 w-full">
                Find Doctors
              </Button>
            </div>
          </motion.form>

          {/* Quick Trust Highlights */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-primary" />
              15-min atomic slot hold
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5 text-primary" />
              Server-verified Stripe checkout
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-primary" />
              PDF receipts &amp; digital Rx
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Crown className="h-3.5 w-3.5 text-primary" />
              Up to 25% member discount
            </span>
          </div>

          {/* Quick Trust Metrics Bar */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-card/90 p-4">
              <p className="text-2xl font-bold text-primary">
                {metrics.verifiedDoctorCount || 6}+
              </p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                Verified Specialists
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card/90 p-4">
              <p className="text-2xl font-bold text-primary">
                {metrics.departmentCount || 6}
              </p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                Clinical Departments
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card/90 p-4">
              <p className="text-2xl font-bold text-primary">
                {metrics.openSlotCount || 72}+
              </p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                Upcoming Open Slots
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card/90 p-4">
              <p className="text-2xl font-bold text-primary">100%</p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                BMDC Credential Checked
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Verified Doctors */}
      <ScrollReveal>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="outline">Verified Directory</Badge>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Featured Verified Specialists
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Consult leading board-certified physicians across Dhaka clinics and online telehealth.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/doctors">
              Browse All Doctors <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingGridSkeleton count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadHomeData} />
          ) : featuredDoctors.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No featured specialists yet"
              description="Check the full doctor directory to explore verified specialists."
              actionLabel="View All Doctors"
              onAction={() => router.push('/doctors')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredDoctors.map((doctor) => (
                <DoctorCard key={doctor._id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>
      </ScrollReveal>

      {/* Clinical Departments */}
      <ScrollReveal>
      <section className="bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="secondary">6 Core Specialties</Badge>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Clinics &amp; Departments
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Select a clinical specialty to view verified consultants and available chambers.
              </p>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/departments">
                All Clinics &amp; Departments <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => (
              <Link
                key={dept._id}
                href={`/doctors?department=${dept.slug}`}
                className="group block min-w-0"
              >
                <Card className="flex h-full flex-col transition-all group-hover:border-primary/40 group-hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                        <DepartmentIcon name={dept.icon} className="h-5 w-5" />
                      </span>
                      <Badge variant="outline">
                        {dept.verifiedDoctorCount || 0} Specialist
                        {dept.verifiedDoctorCount === 1 ? '' : 's'}
                      </Badge>
                    </div>
                    <CardTitle className="mt-3 group-hover:text-primary">{dept.name}</CardTitle>
                    <CardDescription className="line-clamp-2">{dept.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto flex items-center justify-between border-t border-border/70 pt-4 text-xs text-muted-foreground">
                    <span className="truncate">{dept.clinicLocation}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 4-Step Workflow */}
      <ScrollReveal>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="secondary">Seamless Booking</Badge>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            How CareSync Works in 4 Steps
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground">
            From symptom triage to verified payment and downloadable clinical prescriptions.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="flex h-full flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-sm font-bold text-primary/70">
                      {item.step}
                    </span>
                  </div>
                  <CardTitle className="mt-3 text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/assistant">
              <Sparkles className="h-4 w-4" />
              Try AI Health Assistant
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/how-it-works">Learn More About Our Process</Link>
          </Button>
        </div>
      </section>
      </ScrollReveal>

      {/* Membership Promo Banner */}
      <ScrollReveal>
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary via-teal-700 to-cyan-800 p-8 text-white shadow-lg sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  <Crown className="h-3.5 w-3.5" />
                  CareSync Patient Memberships
                </span>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Save 15% to 25% on Every Specialist Consultation
                </h2>
                <p className="text-sm leading-relaxed text-white/85">
                  Activate <strong>CareSync Plus</strong> (30 days) or{' '}
                  <strong>Family Care</strong> (365 days) via Stripe to unlock automatic
                  server-calculated discounts, priority telehealth support, and full digital
                  record archives.
                </p>
              </div>
              <Button
                size="lg"
                variant="secondary"
                className="shrink-0 bg-white text-teal-900 hover:bg-white/90"
                asChild
              >
                <Link href="/memberships">
                  Explore Memberships <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Patient Testimonials */}
      <ScrollReveal>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="outline">Patient Trust</Badge>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Trusted by Patients &amp; Families
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4 text-primary" />
            <span>4.8 / 5 average verified consultation rating</span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <Card key={item.patient} className="flex h-full flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Quote className="h-6 w-6 text-primary/40" />
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <p className="text-sm leading-relaxed text-foreground">&ldquo;{item.quote}&rdquo;</p>
                <div className="border-t border-border/70 pt-3">
                  <p className="text-sm font-semibold text-foreground">{item.patient}</p>
                  <p className="text-xs text-muted-foreground">{item.visit}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
}
