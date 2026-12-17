'use client';

import Link from 'next/link';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { OperatorSlotsManager } from '@/components/dashboard/OperatorSlotsManager';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function OperatorDashboardPage() {
  const { user, doctorProfile } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['operator']}>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold sm:text-3xl">Operator Schedule &amp; Workspace</h1>
              <Badge
                variant={
                  doctorProfile?.verificationStatus === 'Verified' ? 'success' : 'warning'
                }
              >
                {doctorProfile?.verificationStatus || 'Verification Not Submitted'}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {user?.name} ({user?.email})
              {doctorProfile?.registrationNumber
                ? ` · Reg: ${doctorProfile.registrationNumber}`
                : ''}
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/profile">Verification &amp; Profile</Link>
          </Button>
        </div>

        <OperatorSlotsManager />
      </div>
    </ProtectedRoute>
  );
}
