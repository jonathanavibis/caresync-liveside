'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get('appointment_id') || '';
  const failureReason =
    searchParams.get('message') || searchParams.get('reason') || '';

  const [releasing, setReleasing] = useState(Boolean(appointmentId));
  const [released, setReleased] = useState(false);

  useEffect(() => {
    if (!appointmentId) return;
    let active = true;

    apiFetch(`/api/payments/cancel/${appointmentId}`, { method: 'POST' })
      .then(() => {
        if (active) {
          setReleased(true);
          toast.error('Payment failed — slot hold has been released');
        }
      })
      .catch(() => {
        // Appointment may already be cancelled, paid, or expired; safe to ignore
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
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <Badge variant="destructive" className="mx-auto mt-3">
            Payment Failed
          </Badge>
          <CardTitle className="mt-2 text-2xl font-bold">
            We Could Not Complete Your Payment
          </CardTitle>
          <CardDescription>
            {releasing
              ? 'Releasing your temporary 15-minute slot hold...'
              : released
                ? 'No charge was confirmed and your temporary slot hold has been released.'
                : failureReason ||
                  'Your bank or card provider declined the transaction. No confirmed booking was charged.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {failureReason && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-center text-xs text-destructive">
              {failureReason}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/dashboard/patient">
                <RefreshCw className="h-4 w-4" />
                My Appointments
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/doctors">
                <ArrowLeft className="h-4 w-4" />
                Browse Specialists
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <PaymentFailContent />
      </Suspense>
    </ProtectedRoute>
  );
}
