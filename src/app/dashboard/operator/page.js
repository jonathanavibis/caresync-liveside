'use client';

import Link from 'next/link';
import { CalendarClock, Stethoscope } from 'lucide-react';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function OperatorDashboardPage() {
  const { user, doctorProfile } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['operator']}>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold sm:text-3xl">Operator Workspace</h1>
              <Badge variant={doctorProfile?.verificationStatus === 'Verified' ? 'success' : 'warning'}>
                {doctorProfile?.verificationStatus || 'Verification Not Submitted'}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Signed in as {user?.name} ({user?.email})
            </p>
          </div>
          <Button asChild>
            <Link href="/profile">Verification &amp; Profile</Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-primary" />
              Schedule, Queue &amp; Analytics
            </CardTitle>
            <CardDescription>
              Protected doctor/operator workspace active and verified across refreshes. Slot
              management, patient queue, prescriptions, and analytics will be wired in Phases 4 and 6.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!doctorProfile && (
              <Button asChild>
                <Link href="/profile">
                  <Stethoscope className="h-4 w-4" />
                  Submit Medical License Application
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
