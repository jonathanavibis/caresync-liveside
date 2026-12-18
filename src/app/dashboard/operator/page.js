'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  BadgeCheck,
  BarChart3,
  CalendarClock,
  ClipboardList,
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
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function OperatorDashboardInner() {
  const { user, doctorProfile } = useAuth();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(
    tabParam === 'schedule' ? 'schedule' : tabParam === 'analytics' ? 'analytics' : 'queue'
  );

  useEffect(() => {
    if (tabParam === 'schedule' || tabParam === 'analytics' || tabParam === 'queue') {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <Button
          size="sm"
          variant={activeTab === 'queue' ? 'default' : 'outline'}
          onClick={() => setActiveTab('queue')}
        >
          <ClipboardList className="h-4 w-4" />
          Patient Queue
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'schedule' ? 'default' : 'outline'}
          onClick={() => setActiveTab('schedule')}
        >
          <CalendarClock className="h-4 w-4" />
          Schedule &amp; Slots
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'analytics' ? 'default' : 'outline'}
          onClick={() => setActiveTab('analytics')}
        >
          <BarChart3 className="h-4 w-4" />
          Analytics
        </Button>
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
