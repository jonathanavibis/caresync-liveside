'use client';

import { useCallback, useEffect, useState } from 'react';
import { BarChart3, CalendarCheck, DollarSign, Star, TrendingUp } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatBDT } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState } from '@/components/shared/StateViews';

export function OperatorAnalyticsPanel() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/analytics/operator');
      setAnalytics(res.analytics);
    } catch (err) {
      setError(err.message || 'Unable to load operator analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadAnalytics} />;
  }

  const data = analytics || {};
  const monthly = data.monthlyVolume || [];
  const maxBookings = Math.max(1, ...monthly.map((m) => m.bookings || 0));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Verified Revenue</span>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl text-primary">
              {formatBDT(data.totalRevenue || 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Across {data.paidTransactions || 0} paid Stripe consultation
            {data.paidTransactions === 1 ? '' : 's'}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Consultation Volume</span>
              <CalendarCheck className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl">{data.totalConsultations || 0}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {data.completedConsultations || 0} completed visit
            {data.completedConsultations === 1 ? '' : 's'}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Average Rating</span>
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            </CardDescription>
            <CardTitle className="text-2xl">
              {Number(data.averageRating || 0).toFixed(1)} / 5.0
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            From {data.totalReviews || 0} patient review{data.totalReviews === 1 ? '' : 's'}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Completion Rate</span>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl">
              {data.totalConsultations
                ? `${Math.round((data.completedConsultations / data.totalConsultations) * 100)}%`
                : '0%'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Aggregated live via MongoDB pipeline
          </CardContent>
        </Card>
      </div>

      {/* Monthly Volume Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Monthly Consultation Volume &amp; Revenue
          </CardTitle>
          <CardDescription>
            Grouped by Asia/Dhaka month via `$match`, `$group`, and `$project` aggregation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {monthly.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No monthly booking volume yet"
              description="Once patients confirm appointments for your slots, monthly volume and revenue bars will appear here."
            />
          ) : (
            <div className="space-y-4">
              {monthly.map((m) => {
                const widthPct = Math.max(8, Math.round((m.bookings / maxBookings) * 100));
                return (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-semibold">{m.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {m.bookings} booking{m.bookings === 1 ? '' : 's'} ({m.completed} completed)
                        &middot; <strong className="text-foreground">{formatBDT(m.revenue)}</strong>
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
