'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  Clock,
  CreditCard,
  Languages,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatBDT } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState, ErrorState } from '@/components/shared/StateViews';

export default function DoctorDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [pricePreview, setPricePreview] = useState(null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctor = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch(`/api/doctors/${id}`);
      setDoctor(res.doctor);
      setSlots(res.slots || []);
      setReviews(res.reviews || []);
    } catch (err) {
      setError(err.message || 'Could not load specialist profile.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  const slotsByDate = useMemo(() => {
    const grouped = new Map();
    for (const slot of slots) {
      const list = grouped.get(slot.date) || [];
      list.push(slot);
      grouped.set(slot.date, list);
    }
    return Array.from(grouped.entries());
  }, [slots]);

  const selectedSlot = slots.find((s) => s._id === selectedSlotId) || null;

  useEffect(() => {
    if (!selectedSlotId || user?.role !== 'patient') {
      setPricePreview(null);
      return;
    }

    let active = true;
    setLoadingPrice(true);
    apiFetch(`/api/appointments/price-preview?slotId=${selectedSlotId}`)
      .then((res) => {
        if (active) setPricePreview(res.pricing || null);
      })
      .catch(() => {
        if (active) setPricePreview(null);
      })
      .finally(() => {
        if (active) setLoadingPrice(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSlotId, user?.role]);

  async function handleBookAndPay(e) {
    e.preventDefault();
    if (!selectedSlot) return;
    if (!symptoms.trim()) {
      toast.error('Please enter your symptoms or reason for consultation');
      return;
    }

    setBookingBusy(true);
    try {
      const res = await apiFetch('/api/appointments', {
        method: 'POST',
        body: {
          slotId: selectedSlot._id,
          symptoms: symptoms.trim(),
        },
      });

      if (!res.checkoutUrl) {
        throw new Error('Stripe Checkout URL was not returned by server');
      }

      toast.success('Slot held for 15 minutes. Redirecting to Stripe Checkout...');
      window.location.href = res.checkoutUrl;
    } catch (err) {
      toast.error(err.message || 'Could not reserve this slot');
      if (err.status === 409) {
        setSelectedSlotId('');
        await loadDoctor();
      }
      setBookingBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-44 animate-pulse rounded-2xl bg-muted" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl bg-muted lg:col-span-2" />
          <div className="h-72 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState
          title="Specialist Profile Unavailable"
          message={error || 'Verified specialist could not be found.'}
          onRetry={loadDoctor}
        />
      </div>
    );
  }

  const name = doctor.user?.name || 'Verified Specialist';
  const avatarUrl = doctor.user?.avatarUrl || '';
  const initials = name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Doctors
      </Link>

      {/* Doctor Profile Header */}
      <Card>
        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:p-8">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name}
              className="h-24 w-24 shrink-0 rounded-2xl border border-border object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-secondary text-2xl font-bold text-primary">
              {initials}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{doctor.department?.name}</Badge>
              <Badge variant="success">
                <ShieldCheck className="h-3.5 w-3.5" />
                {doctor.badge && doctor.badge !== 'None' ? doctor.badge : 'Verified'}
              </Badge>
              <Badge variant="outline" className="font-mono text-xs">
                Reg: {doctor.registrationNumber}
              </Badge>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{name}</h1>
              <p className="text-sm font-semibold text-primary">{doctor.specialty}</p>
              <p className="mt-1 text-sm text-muted-foreground">{doctor.qualifications}</p>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-primary" />
                {doctor.clinicName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary" />
                {doctor.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Languages className="h-4 w-4 text-primary" />
                {(doctor.languages || ['English', 'Bengali']).join(', ')}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {Number(doctor.ratingAverage || 0).toFixed(1)} ({doctor.reviewCount || 0} reviews)
              </span>
            </div>
          </div>

          <div className="w-full rounded-xl border border-border bg-muted/40 p-4 text-left sm:w-auto sm:min-w-44 sm:text-right">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Consultation Fee
            </p>
            <p className="mt-1 text-2xl font-bold text-primary">
              {formatBDT(doctor.consultationFee)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {doctor.experienceYears} years clinical experience
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Bio & Patient Reviews */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>About the Specialist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
              <p>
                {doctor.bio ||
                  'Board-certified specialist providing evidence-based care for in-person clinic chambers and secure CareSync telehealth consultations.'}
              </p>
              <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                <p className="font-semibold text-foreground">Department Overview</p>
                <p className="mt-1">{doctor.department?.description}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Verified Patient Reviews</CardTitle>
              <CardDescription>
                Submitted only after completed CareSync appointments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No written reviews yet for this specialist.
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="border-b border-border/70 pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">
                          {rev.patient?.name || 'Verified Patient'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}
                        </span>
                      </div>
                      {rev.comment && (
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Available Asia/Dhaka Slots + Stripe Booking Panel */}
        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Available Consultation Slots (Asia/Dhaka)
              </CardTitle>
              <CardDescription>
                Select an upcoming slot to lock it for 15 minutes and pay securely via Stripe.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {slotsByDate.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="No open slots right now"
                  description="This specialist has no upcoming unbooked slots. Please check back later or browse other specialists."
                />
              ) : (
                slotsByDate.map(([dateStr, dateSlots]) => (
                  <div key={dateStr} className="space-y-2.5">
                    <h4 className="text-sm font-semibold text-foreground">{dateStr}</h4>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {dateSlots.map((slot) => {
                        const isSelected = selectedSlotId === slot._id;
                        return (
                          <button
                            key={slot._id}
                            type="button"
                            onClick={() => setSelectedSlotId(slot._id)}
                            className={`flex items-center justify-between rounded-xl border p-3 text-left text-sm transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-primary bg-secondary text-primary'
                                : 'border-border bg-card hover:border-primary/40 hover:bg-muted/50'
                            }`}
                          >
                            <div>
                              <p className="font-semibold text-foreground">
                                {slot.startTime} - {slot.endTime}
                              </p>
                              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                                {slot.mode === 'Online' && (
                                  <Video className="h-3 w-3 text-primary" />
                                )}
                                {slot.mode}
                              </p>
                            </div>
                            <Badge variant={isSelected ? 'default' : 'outline'}>
                              {formatBDT(slot.fee)}
                            </Badge>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}

              {selectedSlot && (
                <div className="space-y-4 rounded-xl border border-primary/30 bg-secondary/40 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm">
                      <p className="font-semibold text-foreground">
                        Selected Slot: {selectedSlot.date} &middot; {selectedSlot.startTime} -{' '}
                        {selectedSlot.endTime} ({selectedSlot.mode})
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Lock className="h-3.5 w-3.5 text-primary" />
                        Server Fee: <strong className="text-foreground">{formatBDT(selectedSlot.fee)}</strong>{' '}
                        &middot; 15-minute atomic hold
                      </p>
                    </div>
                    <Badge variant="success">Ready for Checkout</Badge>
                  </div>

                  {!user ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5 text-sm">
                      <span className="text-muted-foreground">
                        Sign in as a Patient to reserve this slot and proceed to Stripe Checkout.
                      </span>
                      <Button asChild>
                        <Link href={`/login?redirect=${encodeURIComponent(`/doctors/${doctor._id}`)}`}>
                          Sign In to Book
                        </Link>
                      </Button>
                    </div>
                  ) : user.role !== 'patient' ? (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
                      Only <strong>Patient</strong> accounts can book consultation slots. You are
                      currently signed in as <strong className="capitalize">{user.role}</strong>.
                    </div>
                  ) : (
                    <form onSubmit={handleBookAndPay} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="booking-symptoms">
                          Symptoms &amp; Reason for Consultation
                        </Label>
                        <Textarea
                          id="booking-symptoms"
                          placeholder="Describe your current symptoms, duration, and any medications you are taking..."
                          value={symptoms}
                          onChange={(e) => setSymptoms(e.target.value)}
                          required
                        />
                      </div>

                      <div className="rounded-lg border border-border bg-card p-3.5 text-sm">
                        {loadingPrice ? (
                          <p className="text-xs text-muted-foreground">
                            Calculating fee and checking active membership discount...
                          </p>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>Original Consultation Fee</span>
                              <span>
                                {formatBDT(pricePreview?.originalFee ?? selectedSlot.fee)}
                              </span>
                            </div>
                            {pricePreview?.discountAmount > 0 && (
                              <div className="flex items-center justify-between text-xs font-medium text-emerald-600">
                                <span>
                                  {pricePreview.membershipPlanName} Discount (
                                  {pricePreview.discountPercent}%)
                                </span>
                                <span>-{formatBDT(pricePreview.discountAmount)}</span>
                              </div>
                            )}
                            <div className="flex items-center justify-between border-t border-border pt-1.5 font-bold text-foreground">
                              <span>Final Payable Price</span>
                              <span className="text-primary">
                                {formatBDT(pricePreview?.finalFee ?? selectedSlot.fee)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-muted-foreground">
                          Amount &amp; membership discount are verified on the server and charged in
                          Stripe.
                        </p>
                        <Button type="submit" disabled={bookingBusy || loadingPrice}>
                          {bookingBusy ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Creating Stripe Checkout...
                            </>
                          ) : (
                            <>
                              <CreditCard className="h-4 w-4" />
                              Hold Slot &amp; Pay{' '}
                              {formatBDT(pricePreview?.finalFee ?? selectedSlot.fee)}
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
