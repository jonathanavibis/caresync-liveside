'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatBDT } from '@/lib/utils';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id') || '';

  const [verifying, setVerifying] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const verifyPayment = useCallback(async () => {
    if (!sessionId) {
      setError('Missing Stripe Checkout session_id in URL.');
      setVerifying(false);
      return;
    }

    setVerifying(true);
    setError('');
    try {
      const res = await apiFetch('/api/payments/verify-session', {
        method: 'POST',
        body: { sessionId },
      });
      setResult(res);
      if (res.refundRequired) {
        toast.warning(res.message);
      } else {
        toast.success('Payment verified and appointment confirmed!');
      }
    } catch (err) {
      setError(err.message || 'Unable to verify payment with Stripe.');
      toast.error(err.message || 'Payment verification failed');
    } finally {
      setVerifying(false);
    }
  }, [sessionId]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment]);

  if (verifying) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 className="h-9 w-9 animate-spin text-primary" />
        <h1 className="text-xl font-bold">Verifying Your Stripe Payment...</h1>
        <p className="text-sm text-muted-foreground">
          Confirming transaction status, amount, and slot reservation directly with Stripe.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <Card className="border-destructive/40">
          <CardHeader>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <CardTitle className="mt-3">Payment Verification Issue</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button onClick={verifyPayment}>
              <RefreshCw className="h-4 w-4" />
              Retry Verification
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/patient">Go to Patient Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (result?.refundRequired) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <Card className="border-amber-300">
          <CardHeader>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <CardTitle className="mt-3">Slot Taken After Hold Expiry — Refund Flagged</CardTitle>
            <CardDescription>
              Your payment was received after the 15-minute slot reservation expired and another
              patient had already confirmed that slot. Your transaction is marked{' '}
              <strong>RefundRequired</strong> for refund processing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
              <p>
                <strong>Transaction ID:</strong>{' '}
                <span className="font-mono text-xs">{result.payment?.transactionId}</span>
              </p>
              <p className="mt-1">
                <strong>Amount:</strong> {formatBDT(result.payment?.amount)}
              </p>
            </div>
            <Button asChild>
              <Link href="/doctors">Book Another Available Slot</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const appt = result?.appointment;
  const payment = result?.payment;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <Card className="border-emerald-200 dark:border-emerald-900">
        <CardHeader className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <Badge variant="success" className="mx-auto mt-3">
            Appointment Confirmed &amp; Paid
          </Badge>
          <CardTitle className="mt-2 text-2xl font-bold">
            Your Consultation Is Confirmed
          </CardTitle>
          <CardDescription>
            Stripe verified your payment and locked your specialist consultation slot.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Booking Reference</p>
              <p className="font-mono font-bold text-foreground">{appt?.bookingReference}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Stripe Transaction ID</p>
              <p className="truncate font-mono text-xs font-semibold text-foreground">
                {payment?.transactionId}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Specialist</p>
              <p className="font-semibold text-foreground">
                {appt?.doctor?.user?.name || 'Verified Doctor'}
              </p>
              <p className="text-xs text-muted-foreground">{appt?.department?.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Schedule (Asia/Dhaka)</p>
              <p className="font-semibold text-foreground">
                {appt?.slot?.date} &middot; {appt?.slot?.startTime} - {appt?.slot?.endTime}
              </p>
              <p className="text-xs text-muted-foreground">{appt?.mode}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Amount Paid</p>
              {appt?.discountAmount > 0 ? (
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground line-through">
                    {formatBDT(appt.originalFee)}
                  </p>
                  <p className="font-bold text-primary">{formatBDT(payment?.amount)}</p>
                  <p className="text-[11px] font-medium text-emerald-600">
                    {appt.discountPercent}% Member Discount (-{formatBDT(appt.discountAmount)})
                  </p>
                </div>
              ) : (
                <p className="font-bold text-primary">{formatBDT(payment?.amount)}</p>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Payment Status</p>
              <Badge variant="success">{payment?.status}</Badge>
            </div>
          </div>

          {appt?.meetingLink && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-primary/30 bg-secondary/50 p-4 text-sm sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-2.5">
                <Video className="h-5 w-5 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="font-semibold">Online Telehealth Room Ready</p>
                  <p className="truncate text-xs text-muted-foreground">{appt.meetingLink}</p>
                </div>
              </div>
              <Button size="sm" variant="outline" className="w-fit shrink-0" asChild>
                <a href={appt.meetingLink} target="_blank" rel="noopener noreferrer">
                  Join Link
                </a>
              </Button>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild>
              <Link href="/dashboard/patient">
                <CalendarCheck className="h-4 w-4" />
                View My Appointments
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/doctors">
                Find More Specialists
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <PaymentSuccessContent />
      </Suspense>
    </ProtectedRoute>
  );
}
