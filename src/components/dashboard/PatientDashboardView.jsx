'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Crown,
  Download,
  FileText,
  Loader2,
  Star,
  Stethoscope,
  Video,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { downloadClinicalNotesPdf, downloadPaymentReceiptPdf } from '@/lib/pdf';
import { formatBDT } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState, ErrorState } from '@/components/shared/StateViews';
import { MembershipPanel } from '@/components/dashboard/MembershipPanel';
import { DoctorCard } from '@/components/shared/DoctorCard';

const PLAN_NAMES = {
  free: 'CareSync Basic',
  plus_monthly: 'CareSync Plus',
  family_annual: 'CareSync Family Care',
};

const BASIC_FACILITIES = [
  'Book BMDC-verified specialists across 6 departments',
  '15-minute atomic slot reservation during checkout',
  'Downloadable Stripe PDF payment receipts',
  'Standard CareSync support ticket desk',
];

export function PatientDashboardView({ initialTab = 'appointments' }) {
  const { user } = useAuth();
  const router = useRouter();
  const activeTab =
    initialTab === 'payments' ||
    initialTab === 'membership' ||
    initialTab === 'wishlist'
      ? initialTab
      : 'appointments';

  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [wishlistDoctors, setWishlistDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Action states
  const [confirmCancelId, setConfirmCancelId] = useState('');
  const [busyId, setBusyId] = useState('');

  // Review state
  const [reviewApptId, setReviewApptId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, payRes, wishRes] = await Promise.all([
        apiFetch('/api/appointments/mine'),
        apiFetch('/api/payments/mine'),
        apiFetch('/api/users/wishlist'),
      ]);
      setAppointments(apptRes.appointments || []);
      setPayments(payRes.payments || []);
      setWishlistDoctors(wishRes.doctors || []);
    } catch (err) {
      setError(err.message || 'Unable to load your appointments and payments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCancelPending(appointmentId) {
    setBusyId(appointmentId);
    try {
      const res = await apiFetch(`/api/appointments/${appointmentId}/cancel`, {
        method: 'PATCH',
      });
      toast.success(res.message || 'Appointment cancelled');
      setConfirmCancelId('');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Could not cancel appointment');
    } finally {
      setBusyId('');
    }
  }

  async function handleRetryCheckout(appointmentId) {
    setBusyId(appointmentId);
    try {
      const res = await apiFetch(`/api/payments/checkout/${appointmentId}`, {
        method: 'POST',
      });
      if (!res.checkoutUrl) {
        throw new Error('Stripe Checkout URL missing');
      }
      window.location.href = res.checkoutUrl;
    } catch (err) {
      toast.error(err.message || 'Unable to open Stripe Checkout');
      setBusyId('');
      await loadData();
    }
  }

  async function handleDownloadReceipt(appointmentId) {
    setBusyId(`receipt-${appointmentId}`);
    try {
      const res = await apiFetch(`/api/appointments/${appointmentId}/receipt`);
      downloadPaymentReceiptPdf(res.receipt);
      toast.success('PDF receipt downloaded');
    } catch (err) {
      toast.error(err.message || 'Could not generate PDF receipt');
    } finally {
      setBusyId('');
    }
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    if (!reviewApptId) return;
    setSubmittingReview(true);
    try {
      const res = await apiFetch('/api/reviews', {
        method: 'POST',
        body: {
          appointmentId: reviewApptId,
          rating,
          comment: comment.trim(),
        },
      });
      toast.success(res.message || 'Review submitted');
      setReviewApptId('');
      setRating(5);
      setComment('');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  }

  const confirmedCount = appointments.filter((a) =>
    ['Confirmed', 'In-Progress'].includes(a.status)
  ).length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;
  const totalSpent = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const m = user?.membership;
  const isExpired =
    m?.status === 'expired' ||
    (m?.status === 'active' && m?.expiresAt && new Date(m.expiresAt) <= new Date());
  const isPaidActive = m?.status === 'active' && m?.plan && m.plan !== 'free' && !isExpired;
  const activePlanName = isPaidActive
    ? m?.planName || PLAN_NAMES[m.plan] || 'CareSync Plus'
    : 'CareSync Basic';
  const activeFacilities = isPaidActive ? m?.facilities || [] : BASIC_FACILITIES;

  const filteredAppointments =
    statusFilter === 'All'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-card" />
          ))}
        </div>
        <div className="h-56 animate-pulse rounded-2xl bg-card" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* KPI Stat Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Upcoming / Active</span>
              <CalendarCheck className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl">{confirmedCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {appointments.length} total booking{appointments.length === 1 ? '' : 's'}
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Completed Visits</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </CardDescription>
            <CardTitle className="text-2xl">{completedCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            With digital notes &amp; reviews
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Total Paid</span>
              <CreditCard className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl text-primary">{formatBDT(totalSpent)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {payments.filter((p) => p.status === 'Paid').length} verified Stripe payment
            {payments.filter((p) => p.status === 'Paid').length === 1 ? '' : 's'}
          </CardContent>
        </Card>

        <Card className="border-primary/25 bg-secondary/30 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Membership Plan</span>
              <Crown className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-lg">
              {isExpired ? 'Expired Plan' : activePlanName}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            {isPaidActive && m?.expiresAt && (
              <p className="text-muted-foreground">
                Expires {new Date(m.expiresAt).toLocaleDateString('en-GB')}
              </p>
            )}
            <button
              type="button"
              onClick={() => router.push('/dashboard/patient?tab=membership')}
              className="font-semibold text-primary hover:underline cursor-pointer"
            >
              {isPaidActive ? 'View Membership & Perks →' : 'Upgrade Membership →'}
            </button>
          </CardContent>
        </Card>
      </div>

      {activeTab === 'appointments' && (
        <div className="space-y-5">
          {/* Active Membership & Included Facilities Summary on Dashboard */}
          <Card className="border-border bg-card shadow-xs">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={isPaidActive ? 'success' : isExpired ? 'warning' : 'secondary'}>
                    <Crown className="h-3 w-3" />
                    {isPaidActive
                      ? `${activePlanName} (${m?.discountPercent || 0}% Off)`
                      : isExpired
                        ? 'Membership Expired — Standard Rates'
                        : 'CareSync Basic Membership'}
                  </Badge>
                  {isPaidActive && m?.expiresAt && (
                    <span className="text-xs text-muted-foreground">
                      Valid until{' '}
                      <strong className="text-foreground">
                        {new Date(m.expiresAt).toLocaleDateString('en-GB')}
                      </strong>
                    </span>
                  )}
                </div>

                <div className="grid gap-1.5 pt-1 sm:grid-cols-2">
                  {activeFacilities.map((fac) => (
                    <div key={fac} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                size="sm"
                variant="outline"
                className="shrink-0"
                onClick={() => router.push('/dashboard/patient?tab=membership')}
              >
                <Crown className="h-3.5 w-3.5 text-primary" />
                {isPaidActive ? 'Manage Membership' : 'Explore Membership Plans'}
              </Button>
            </CardContent>
          </Card>

          {/* Status Filter Pills + Book CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['All', 'Pending', 'Confirmed', 'In-Progress', 'Completed', 'Cancelled'].map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      statusFilter === st
                        ? 'border-primary bg-secondary text-primary'
                        : 'border-border bg-card text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <Button size="sm" variant="secondary" asChild>
              <Link href="/doctors">
                <Stethoscope className="h-4 w-4" />
                Book Specialist
              </Link>
            </Button>
          </div>

          {filteredAppointments.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No appointments found"
              description="Book a verified specialist from our directory to schedule your next In-Person or Online visit."
              actionLabel="Find Specialists"
              onAction={() => router.push('/doctors')}
            />
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appt) => {
                const isPending = appt.status === 'Pending';
                const isPaid = appt.payment?.status === 'Paid';
                const hasNotes =
                  Boolean(appt.consultationNotes) ||
                  Boolean(appt.prescription?.diagnosis) ||
                  (appt.prescription?.medications || []).length > 0;
                const canReview = appt.status === 'Completed' && !appt.review;
                const isConfirmingCancel = confirmCancelId === appt._id;

                return (
                  <Card key={appt._id}>
                    <CardContent className="space-y-4 p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-primary">
                              {appt.bookingReference}
                            </span>
                            <StatusBadge status={appt.status} />
                            {appt.payment && <StatusBadge status={appt.payment.status} />}
                            <Badge variant="outline">{appt.mode}</Badge>
                          </div>
                          <h3 className="text-lg font-bold text-foreground">
                            {appt.doctor?.user?.name || 'Verified Specialist'}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {appt.department?.name} &middot; {appt.doctor?.specialty} &middot; Reg:{' '}
                            <span className="font-mono">{appt.doctor?.registrationNumber}</span>
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          {appt.discountAmount > 0 ? (
                            <div className="space-y-0.5">
                              <p className="text-xs text-muted-foreground line-through">
                                {formatBDT(appt.originalFee)}
                              </p>
                              <p className="text-lg font-bold text-primary">
                                {formatBDT(appt.feeSnapshot)}
                              </p>
                              <p className="text-[11px] font-medium text-emerald-600">
                                {appt.discountPercent}% Member Discount (-
                                {formatBDT(appt.discountAmount)})
                              </p>
                            </div>
                          ) : (
                            <p className="text-lg font-bold text-primary">
                              {formatBDT(appt.feeSnapshot)}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-muted-foreground">
                            {appt.slot?.date} &middot; {appt.slot?.startTime} -{' '}
                            {appt.slot?.endTime} (Asia/Dhaka)
                          </p>
                        </div>
                      </div>

                      <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                        <span className="font-semibold text-foreground">Symptoms: </span>
                        <span className="text-muted-foreground">{appt.symptoms}</span>
                      </div>

                      {appt.meetingLink &&
                        ['Confirmed', 'In-Progress'].includes(appt.status) && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-secondary/40 px-3 py-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                              <Video className="h-4 w-4 text-primary" />
                              Telehealth Room Ready
                            </span>
                            <a
                              href={appt.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-primary hover:underline"
                            >
                              Join Video Consultation
                            </a>
                          </div>
                        )}

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {isPending && !isPaid && (
                            <>
                              <Button
                                size="sm"
                                disabled={busyId === appt._id}
                                onClick={() => handleRetryCheckout(appt._id)}
                              >
                                {busyId === appt._id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <CreditCard className="h-3.5 w-3.5" />
                                )}
                                Complete Stripe Payment
                              </Button>

                              {isConfirmingCancel ? (
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    disabled={busyId === appt._id}
                                    onClick={() => handleCancelPending(appt._id)}
                                  >
                                    Confirm Cancel
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setConfirmCancelId('')}
                                  >
                                    Keep
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setConfirmCancelId(appt._id)}
                                >
                                  <XCircle className="h-3.5 w-3.5 text-destructive" />
                                  Cancel Pending
                                </Button>
                              )}
                            </>
                          )}

                          {isPaid && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busyId === `receipt-${appt._id}`}
                              onClick={() => handleDownloadReceipt(appt._id)}
                            >
                              <Download className="h-3.5 w-3.5" />
                              PDF Receipt
                            </Button>
                          )}

                          {hasNotes && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => downloadClinicalNotesPdf(appt)}
                            >
                              <FileText className="h-3.5 w-3.5" />
                              Download Prescription &amp; Notes
                            </Button>
                          )}

                          {canReview && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setReviewApptId(appt._id);
                                setRating(5);
                                setComment('');
                              }}
                            >
                              <Star className="h-3.5 w-3.5" />
                              Rate Visit
                            </Button>
                          )}
                        </div>

                        {appt.review && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            Rated {appt.review.rating}/5
                          </span>
                        )}
                      </div>

                      {/* Inline Review Form */}
                      {reviewApptId === appt._id && (
                        <form
                          onSubmit={handleSubmitReview}
                          className="space-y-3 rounded-xl border border-primary/30 bg-muted/40 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold">
                              Rate your consultation with {appt.doctor?.user?.name}
                            </p>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((starVal) => (
                                <button
                                  key={starVal}
                                  type="button"
                                  onClick={() => setRating(starVal)}
                                  className="p-1 cursor-pointer"
                                  aria-label={`Rate ${starVal} stars`}
                                >
                                  <Star
                                    className={`h-5 w-5 ${
                                      starVal <= rating
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-muted-foreground'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>

                          <Textarea
                            placeholder="Share feedback on the doctor's communication and care..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                          />

                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setReviewApptId('')}
                            >
                              Cancel
                            </Button>
                            <Button type="submit" size="sm" disabled={submittingReview}>
                              {submittingReview ? 'Submitting...' : 'Submit Review'}
                            </Button>
                          </div>
                        </form>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <Card>
          <CardHeader>
            <CardTitle>Stripe Payment History</CardTitle>
            <CardDescription>
              All verified consultation transactions and downloadable PDF receipts with doctor
              registration numbers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {payments.length === 0 ? (
              <EmptyState
                icon={CreditCard}
                title="No payments recorded yet"
                description="Your completed and pending Stripe transactions will appear here."
              />
            ) : (
              <div className="space-y-3">
                {payments.map((pay) => (
                  <div
                    key={pay._id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {pay.appointment?.bookingReference || '—'}
                        </span>
                        <StatusBadge status={pay.status} />
                        <span className="text-xs text-muted-foreground">{pay.gatewayMethod}</span>
                      </div>
                      <p className="text-sm font-semibold">
                        {pay.doctor?.user?.name || 'Verified Doctor'} &middot;{' '}
                        <span className="font-mono text-xs text-muted-foreground">
                          Reg: {pay.doctor?.registrationNumber}
                        </span>
                      </p>
                      <p className="break-all font-mono text-xs text-muted-foreground">
                        Txn: {pay.transactionId}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-left sm:text-right">
                        <p className="font-bold text-foreground">{formatBDT(pay.amount)}</p>
                        <p className="text-xs text-muted-foreground">
                          {pay.paidAt
                            ? new Date(pay.paidAt).toLocaleDateString('en-GB')
                            : new Date(pay.createdAt).toLocaleDateString('en-GB')}
                        </p>
                      </div>

                      {pay.status === 'Paid' && pay.appointment?._id && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === `receipt-${pay.appointment._id}`}
                          onClick={() => handleDownloadReceipt(pay.appointment._id)}
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF Receipt
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'membership' && (
        <MembershipPanel returnBasePath="/dashboard/patient?tab=membership" />
      )}

      {activeTab === 'wishlist' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">
              Saved Specialists ({wishlistDoctors.length})
            </h2>
            <Button size="sm" variant="outline" asChild>
              <Link href="/doctors">Browse More Doctors</Link>
            </Button>
          </div>
          {wishlistDoctors.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No saved doctors yet"
              description="Tap the heart icon on any specialist card to bookmark them here for quick booking."
              actionLabel="Find Specialists"
              onAction={() => router.push('/doctors')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {wishlistDoctors.map((doc) => (
                <DoctorCard
                  key={doc._id}
                  doctor={doc}
                  onWishlistChange={(docId, saved) => {
                    if (!saved) {
                      setWishlistDoctors((prev) => prev.filter((d) => d._id !== docId));
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
