'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Crown, Loader2, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatBDT } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState } from '@/components/shared/StateViews';

export function SubscriptionPanel() {
  const { user, refreshSession } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [busyPlanId, setBusyPlanId] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState('');

  const subSessionId = searchParams.get('sub_session_id');
  const subCancelled = searchParams.get('sub_cancelled');

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/subscriptions/plans');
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
    if (subCancelled) {
      toast.info('Subscription checkout was cancelled.');
      router.replace('/dashboard/patient?tab=subscription');
    }
  }, [subCancelled, router]);

  useEffect(() => {
    if (!subSessionId) return;
    let active = true;
    setVerifying(true);

    apiFetch('/api/subscriptions/verify', {
      method: 'POST',
      body: { sessionId: subSessionId },
    })
      .then(async (res) => {
        if (!active) return;
        await refreshSession();
        toast.success(res.message || 'CareSync membership activated!');
        router.replace('/dashboard/patient?tab=subscription');
      })
      .catch((err) => {
        if (active) {
          toast.error(err.message || 'Could not verify subscription payment');
        }
      })
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [subSessionId, refreshSession, router]);

  async function handleSubscribe(planId) {
    setBusyPlanId(planId);
    try {
      const res = await apiFetch('/api/subscriptions/checkout', {
        method: 'POST',
        body: { planId },
      });
      if (!res.checkoutUrl) {
        throw new Error('Stripe Checkout URL missing');
      }
      toast.success(res.message || 'Redirecting to Stripe Checkout...');
      window.location.href = res.checkoutUrl;
    } catch (err) {
      toast.error(err.message || 'Could not start subscription checkout');
      setBusyPlanId('');
    }
  }

  async function handleCancelSubscription() {
    setBusyPlanId('cancel');
    try {
      const res = await apiFetch('/api/subscriptions/cancel', { method: 'POST' });
      await refreshSession();
      setConfirmCancel(false);
      toast.success(res.message || 'Subscription cancelled');
    } catch (err) {
      toast.error(err.message || 'Could not cancel membership');
    } finally {
      setBusyPlanId('');
    }
  }

  const activeSub = user?.subscription;
  const isPaidActive =
    activeSub?.status === 'active' &&
    activeSub?.plan &&
    activeSub.plan !== 'free' &&
    (!activeSub.expiresAt || new Date(activeSub.expiresAt) > new Date());

  const activePlanObj =
    plans.find((p) => p.id === (isPaidActive ? activeSub.plan : 'free')) || null;

  if (loading || verifying) {
    return (
      <div className="space-y-4">
        <div className="flex h-36 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            {verifying ? 'Verifying Stripe subscription payment...' : 'Loading plans...'}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadPlans} />;
  }

  return (
    <div className="space-y-6">
      {/* Current Membership Banner */}
      <Card className="border-primary/30 bg-gradient-to-r from-secondary/70 via-card to-accent/50">
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={isPaidActive ? 'success' : 'secondary'}>
                <Crown className="h-3.5 w-3.5" />
                {isPaidActive ? 'Active Membership' : 'Basic Plan'}
              </Badge>
              {isPaidActive && activeSub?.expiresAt && (
                <span className="text-xs text-muted-foreground">
                  Valid until{' '}
                  <strong>{new Date(activeSub.expiresAt).toLocaleDateString('en-GB')}</strong>
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-foreground">
              {activePlanObj?.name || 'CareSync Basic'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isPaidActive
                ? `Transaction Ref: ${activeSub.transactionId || 'Verified via Stripe'}`
                : 'Upgrade with Stripe test mode to unlock priority telehealth perks and AI care benefits.'}
            </p>
          </div>

          {isPaidActive && (
            <div>
              {confirmCancel ? (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busyPlanId === 'cancel'}
                    onClick={handleCancelSubscription}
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
        </CardContent>
      </Card>

      {/* Plan Comparison Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = isPaidActive ? activeSub.plan === plan.id : plan.id === 'free';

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
                <div className="pt-3">
                  <span className="text-3xl font-bold text-foreground">
                    {plan.price === 0 ? 'Free' : formatBDT(plan.price)}
                  </span>
                  {plan.price > 0 && (
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      / {plan.billingCycle}
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex-1">
                <ul className="space-y-2.5 text-sm">
                  {(plan.features || []).map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="border-t border-border/70 pt-4">
                {isCurrent ? (
                  <Button className="w-full" variant="secondary" disabled>
                    <ShieldCheck className="h-4 w-4" />
                    Current Active Plan
                  </Button>
                ) : plan.price === 0 ? (
                  <Button className="w-full" variant="outline" disabled>
                    Included by Default
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    disabled={Boolean(busyPlanId)}
                    onClick={() => handleSubscribe(plan.id)}
                  >
                    {busyPlanId === plan.id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Opening Stripe...
                      </>
                    ) : (
                      <>
                        <Crown className="h-4 w-4" />
                        Subscribe via Stripe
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
