'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { PatientDashboardView } from '@/components/dashboard/PatientDashboardView';
import { Button } from '@/components/ui/button';

function PatientDashboardInner() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'appointments';

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Patient Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Signed in as {user?.name} ({user?.email})
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/profile">Edit Profile &amp; Medical History</Link>
        </Button>
      </div>

      <PatientDashboardView initialTab={tab} />
    </div>
  );
}

export default function PatientDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        }
      >
        <PatientDashboardInner />
      </Suspense>
    </ProtectedRoute>
  );
}
