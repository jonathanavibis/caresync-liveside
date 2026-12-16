'use client';

import Link from 'next/link';
import { CalendarCheck, HeartPulse } from 'lucide-react';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function PatientDashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Patient Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Signed in as {user?.name} ({user?.email})
            </p>
          </div>
          <Button asChild>
            <Link href="/profile">Edit Profile</Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-primary" />
              Appointments, Receipts &amp; Reviews
            </CardTitle>
            <CardDescription>
              Protected patient workspace active and verified across refreshes. Full appointment
              history, SSLCommerz receipts, and reviews will be wired in Phases 5 and 6.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link href="/">
                <HeartPulse className="h-4 w-4" />
                Browse CareSync Home
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
