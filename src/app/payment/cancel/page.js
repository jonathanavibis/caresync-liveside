'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CalendarX2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get('appointment_id') || '';

  const [releasing, setReleasing] = useState(Boolean(appointmentId));
  const [released, setReleased] = useState(false);

  useEffect(() => {
    if (!appointmentId) return;
    let active = true;

    apiFetch(`/api/payments/cancel/${appointmentId}`, { method: 'POST' })
      .then(() => {
        if (active) {
          setReleased(true);
          toast.info('Checkout cancelled and slot hold released');
        }
      })
      .catch(() => {
        // Appointment may already be cancelled or expired; safe to ignore
      })
      .finally(() => {
        if (active) setReleasing(false);
      });

    return () => {
      active = false;
    };
  }, [appointmentId]);

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <CalendarX2 className="h-7 w-7" />
          </div>
          <Badge variant="warning" className="mx-auto mt-3">
            Checkout Cancelled
          </Badge>
          <CardTitle className="mt-2 text-2xl font-bold">Payment Was Not Completed</CardTitle>
          <CardDescription>
            {releasing
              ? 'Releasing your temporary 15-minute slot hold...'
              : released
                ? 'Your 15-minute slot hold has been released and no charge was made.'
                : 'No charge was made. You can select another specialist slot whenever you are ready.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/doctors">
              <ArrowLeft className="h-4 w-4" />
              Browse Specialists
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/patient">My Appointments</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <PaymentCancelContent />
      </Suspense>
    </ProtectedRoute>
  );
}
