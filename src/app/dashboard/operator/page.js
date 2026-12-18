'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BarChart3, CalendarClock, ClipboardList, Loader2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { OperatorSlotsManager } from '@/components/dashboard/OperatorSlotsManager';
import { OperatorQueueManager } from '@/components/dashboard/OperatorQueueManager';
import { OperatorAnalyticsPanel } from '@/components/dashboard/OperatorAnalyticsPanel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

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
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold sm:text-3xl">Operator Workspace</h1>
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
