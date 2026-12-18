'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { AdminDashboardView } from '@/components/dashboard/AdminDashboardView';

function AdminDashboardInner() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'overview';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Admin Governance Console
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Signed in as {user?.name} ({user?.email}) &middot; Verify doctors, audit transactions,
          and govern platform departments.
        </p>
      </div>

      <AdminDashboardView activeTab={tab} />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        }
      >
        <AdminDashboardInner />
      </Suspense>
    </ProtectedRoute>
  );
}
