'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, CheckCircle2, ShieldCheck, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiFetch } from '@/lib/api';

export default function HomePage() {
  const [health, setHealth] = useState({ status: 'checking', database: 'checking' });

  useEffect(() => {
    let active = true;
    apiFetch('/api/health')
      .then((res) => {
        if (active) {
          setHealth({
            status: res.status || 'ok',
            database: res.database || 'connected',
          });
        }
      })
      .catch(() => {
        if (active) {
          setHealth({ status: 'offline', database: 'disconnected' });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const isHealthy = health.status === 'ok' && health.database === 'connected';

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border bg-gradient-to-br from-secondary/70 via-card to-accent/60 p-8 sm:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary">CareSync Telehealth &amp; Booking Platform</Badge>
          <Badge variant={isHealthy ? 'success' : 'warning'}>
            <Activity className="h-3.5 w-3.5" />
            API: {health.status} &middot; DB: {health.database}
          </Badge>
        </div>

        <h1 className="mt-6 max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Verified Specialists, Real-Time Consultation Slots &amp; Seamless Care.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          CareSync connects patients with BMDC-verified doctors across Cardiology, Neurology,
          Pediatrics, Dermatology, Orthopedics, and Internal Medicine with atomic slot booking and
          digital consultation notes.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href="/doctors">
              Find Specialists <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/departments">Explore Clinics &amp; Departments</Link>
          </Button>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Card className="flex h-full flex-col">
          <CardHeader>
            <ShieldCheck className="h-8 w-8 text-primary" />
            <CardTitle className="mt-2">Verified Medical Governance</CardTitle>
            <CardDescription>
              Every specialist profile carries a verified registration number reviewed by platform
              administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto text-sm text-muted-foreground">
            Role-based access controls protect patient records, slots, and payments.
          </CardContent>
        </Card>

        <Card className="flex h-full flex-col">
          <CardHeader>
            <Stethoscope className="h-8 w-8 text-primary" />
            <CardTitle className="mt-2">In-Person &amp; Online Visits</CardTitle>
            <CardDescription>
              Book scheduled chamber visits or telehealth sessions standardized to Asia/Dhaka time.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto text-sm text-muted-foreground">
            Conflict-free slot holds prevent double-booking during checkout.
          </CardContent>
        </Card>

        <Card className="flex h-full flex-col">
          <CardHeader>
            <CheckCircle2 className="h-8 w-8 text-primary" />
            <CardTitle className="mt-2">Digital Receipts &amp; Notes</CardTitle>
            <CardDescription>
              Verified SSLCommerz transactions generate downloadable PDF receipts and prescriptions.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto text-sm text-muted-foreground">
            Built with Next.js App Router, Express, and MongoDB Atlas.
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
