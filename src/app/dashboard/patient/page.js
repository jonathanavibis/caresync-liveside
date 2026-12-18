'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { PatientDashboardView } from '@/components/dashboard/PatientDashboardView';

function PatientDashboardInner() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'appointments';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome back, {user?.name?.split(' ')[0] || 'Patient'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your specialist consultations, Stripe receipts, and CareSync membership.
        </p>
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
