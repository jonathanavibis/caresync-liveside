'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  BadgeCheck,
  CalendarClock,
  Loader2,
  Star,
  Stethoscope,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { formatBDT } from '@/lib/utils';
import { OperatorSlotsManager } from '@/components/dashboard/OperatorSlotsManager';
import { OperatorQueueManager } from '@/components/dashboard/OperatorQueueManager';
import { OperatorAnalyticsPanel } from '@/components/dashboard/OperatorAnalyticsPanel';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function OperatorDashboardInner() {
  const { user, doctorProfile } = useAuth();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === 'schedule' || tabParam === 'analytics' ? tabParam : 'queue';

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Clinical Operator Console
          </h1>
          <Badge
            variant={
              doctorProfile?.verificationStatus === 'Verified' ? 'success' : 'warning'
            }
          >
            {doctorProfile?.verificationStatus || 'Verification Not Submitted'}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {user?.name}
          {doctorProfile?.specialty ? ` · ${doctorProfile.specialty}` : ''}
          {doctorProfile?.registrationNumber
            ? ` · Reg: ${doctorProfile.registrationNumber}`
            : ''}
        </p>
      </div>

      {/* Quick Operator Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="shadow-xs">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center justify-between">
              <span>Verification</span>
              <BadgeCheck className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-lg">
              {doctorProfile?.verificationStatus || 'Unverified'}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center justify-between">
              <span>Default Fee</span>
              <Stethoscope className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-lg text-primary">
              {formatBDT(doctorProfile?.consultationFee || 0)}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center justify-between">
              <span>Patient Rating</span>
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            </CardDescription>
            <CardTitle className="text-lg">
              {Number(doctorProfile?.ratingAverage || 0).toFixed(1)} (
              {doctorProfile?.reviewCount || 0})
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center justify-between">
              <span>Department</span>
              <CalendarClock className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="truncate text-lg">
              {doctorProfile?.department?.name || 'Not Assigned'}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {activeTab === 'queue' && <OperatorQueueManager />}
      {activeTab === 'schedule' && <OperatorSlotsManager />}
      {activeTab === 'analytics' && <OperatorAnalyticsPanel />}
    </div>
  );
}

export default function OperatorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['operator']}>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        }
      >
        <OperatorDashboardInner />
      </Suspense>
    </ProtectedRoute>
  );
}
