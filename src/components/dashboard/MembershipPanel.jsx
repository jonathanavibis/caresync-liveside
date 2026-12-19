'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Crown,
  Loader2,
  Percent,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatBDT } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ErrorState } from '@/components/shared/StateViews';

export function MembershipPanel({ returnBasePath = '/dashboard/patient?tab=membership' }) {
  const { user, refreshSession } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [busyPlanId, setBusyPlanId] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState('');

  const memSessionId = searchParams.get('mem_session_id');
  const memCancelled = searchParams.get('mem_cancelled');

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/memberships/plans');
      setPlans(res.plans || []);
    } catch (err) {
      setError(err.message || 'Unable to load CareSync membership plans.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    if (memCancelled) {
      toast.info('Membership checkout was cancelled.');
      router.replace(returnBasePath);
    }
  }, [memCancelled, router, returnBasePath]);

  useEffect(() => {
    if (!memSessionId || !user) return;
    let active = true;
    setVerifying(true);

    apiFetch('/api/memberships/verify', {
      method: 'POST',
      body: { sessionId: memSessionId },
    })
      .then(async (res) => {
        if (!active) return;
        await refreshSession();
        toast.success(res.message || 'CareSync membership activated!');
        router.replace(returnBasePath);
      })
      .catch((err) => {
        if (active) {
          toast.error(err.message || 'Could not verify membership payment');
        }
      })
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [memSessionId, user, refreshSession, router, returnBasePath]);

  async function handleBuyPlan(planId) {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent('/memberships')}`);
      return;
    }
    if (user.role !== 'patient') {
      toast.error('Only Patient accounts can purchase a CareSync Membership');
      return;
    }

    setBusyPlanId(planId);
    try {
      const res = await apiFetch('/api/memberships/checkout', {
        method: 'POST',
        body: { planId },
      });
      if (!res.checkoutUrl) {
        throw new Error('Stripe Checkout URL missing');
      }
      toast.success(res.message || 'Redirecting to Stripe Checkout...');
      window.location.href = res.checkoutUrl;
    } catch (err) {
      toast.error(err.message || 'Could not start membership checkout');
      setBusyPlanId('');
    }
  }

  async function handleCancelMembership() {
    setBusyPlanId('cancel');
    try {
      const res = await apiFetch('/api/memberships/cancel', { method: 'POST' });
      await refreshSession();
      setConfirmCancel(false);
      toast.success(res.message || 'Membership cancelled');
    } catch (err) {
      toast.error(err.message || 'Could not cancel membership');
    } finally {
      setBusyPlanId('');
    }
  }

  const m = user?.membership;
  const isExpired =
    m?.status === 'expired' ||
    (m?.status === 'active' && m?.expiresAt && new Date(m.expiresAt) <= new Date());
  const isPaidActive = m?.status === 'active' && m?.plan && m.plan !== 'free' && !isExpired;

  const activePlanObj =
    plans.find((p) => p.id === (isPaidActive ? m.plan : 'free')) || plans[0] || null;
  const activeFacilities = isPaidActive
    ? activePlanObj?.facilities || m?.facilities || []
    : activePlanObj?.facilities || [];

  if (loading || verifying) {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          {verifying
            ? 'Verifying Stripe membership payment...'
            : 'Loading CareSync membership plans...'}
        </p>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadPlans} />;
  }

  return (
    <div className="space-y-6">
      {/* Expired Membership Warning */}
      {user && isExpired && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Your previous membership has expired</p>
            <p className="mt-0.5 text-xs opacity-90">
              Expired on{' '}
              {m?.expiresAt ? new Date(m.expiresAt).toLocaleDateString('en-GB') : '—'}.
              Consultation discounts are paused until you activate a new membership plan below.
            </p>
          </div>
        </div>
      )}

      {/* Current Membership Summary (for logged-in user) */}
      {user && (
        <Card className="border-primary/30 bg-gradient-to-r from-secondary/70 via-card to-accent/50">
          <CardContent className="space-y-4 p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={isPaidActive ? 'success' : isExpired ? 'warning' : 'secondary'}>
                    <Crown className="h-3.5 w-3.5" />
                    {isPaidActive
                      ? 'Active Membership'
                      : isExpired
                        ? 'Expired Membership'
                        : 'Basic Membership'}
                  </Badge>
                  {isPaidActive && (
                    <Badge variant="default">
                      <Percent className="h-3 w-3" />
                      {activePlanObj?.discountPercent ?? m?.discountPercent ?? 0}% Consultation
                      Discount
                    </Badge>
                  )}
                </div>

                <h2 className="text-xl font-bold text-foreground">
                  {isPaidActive
                    ? activePlanObj?.name || m?.planName
                    : 'CareSync Basic'}
                </h2>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                  {isPaidActive ? (
                    <>
                      <span>
                        Started:{' '}
                        <strong className="text-foreground">
                          {m?.startedAt
                            ? new Date(m.startedAt).toLocaleDateString('en-GB')
                            : '—'}
                        </strong>
                      </span>
                      <span>
                        Expires:{' '}
                        <strong className="text-foreground">
                          {m?.expiresAt
                            ? new Date(m.expiresAt).toLocaleDateString('en-GB')
                            : '—'}
                        </strong>
                      </span>
                      {m?.transactionId && (
                        <span className="break-all font-mono">Txn: {m.transactionId}</span>
                      )}
                    </>
                  ) : (
                    <span>
                      Upgrade via Stripe test mode to unlock consultation fee discounts and
                      member perks.
                    </span>
                  )}
                </div>
              </div>

              {isPaidActive && (
                <div>
                  {confirmCancel ? (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={busyPlanId === 'cancel'}
                        onClick={handleCancelMembership}
                      >
                        Confirm Cancel
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmCancel(false)}>
                        Keep Plan
                      </Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => setConfirmCancel(true)}>
                      <XCircle className="h-4 w-4 text-destructive" />
                      Cancel Membership
                    </Button>
                  )}
                </div>
              )}
            </div>

            {activeFacilities.length > 0 && (
              <div className="border-t border-border/70 pt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Facilities Included in Your Current Plan
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {activeFacilities.map((fac) => (
                    <div key={fac} className="flex items-start gap-2 text-xs text-foreground">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Membership Plan Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = isPaidActive ? m?.plan === plan.id : plan.id === 'free';
          const blockedByOtherActive = isPaidActive && m?.plan !== plan.id && plan.price > 0;

          return (
            <Card
              key={plan.id}
              className={`flex h-full flex-col transition-shadow hover:shadow-md ${
                plan.popular ? 'border-primary shadow-sm ring-1 ring-primary/20' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  {plan.popular && (
                    <Badge variant="default" className="gap-1">
                      <Sparkles className="h-3 w-3" />
                      Popular
                    </Badge>
                  )}
                </div>
                <CardDescription>{plan.description}</CardDescription>

                <div className="flex flex-wrap items-baseline justify-between gap-2 pt-3">
                  <div>
                    <span className="text-3xl font-bold text-foreground">
                      {plan.price === 0 ? 'Free' : formatBDT(plan.price)}
                    </span>
                    <span className="ml-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {plan.durationLabel}
                    </span>
                  </div>
                  <Badge variant={plan.discountPercent > 0 ? 'success' : 'outline'}>
                    {plan.discountPercent}% Discount
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="flex-1 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Included Facilities
                </p>
                <ul className="space-y-2 text-sm">
                  {(plan.facilities || []).map((fac) => (
                    <li key={fac} className="flex items-start gap-2 text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{fac}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="border-t border-border/70 pt-4">
                {!user && plan.price > 0 ? (
                  <Button className="w-full" asChild>
                    <Link href={`/login?redirect=${encodeURIComponent('/memberships')}`}>
                      Sign In to Join
                    </Link>
                  </Button>
                ) : isCurrent ? (
                  <Button className="w-full" variant="secondary" disabled>
                    <ShieldCheck className="h-4 w-4" />
                    Current Active Plan
                  </Button>
                ) : plan.price === 0 ? (
                  <Button className="w-full" variant="outline" disabled>
                    Default Plan
                  </Button>
                ) : blockedByOtherActive ? (
                  <Button className="w-full" variant="outline" disabled>
                    One Active Plan at a Time
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    disabled={Boolean(busyPlanId)}
                    onClick={() => handleBuyPlan(plan.id)}
                  >
                    {busyPlanId === plan.id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Opening Stripe...
                      </>
                    ) : (
                      <>
                        <Crown className="h-4 w-4" />
                        Buy Membership via Stripe
                      </>
                    )}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
