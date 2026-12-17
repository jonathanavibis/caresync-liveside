'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CalendarPlus,
  Clock,
  Edit3,
  Loader2,
  Plus,
  ShieldAlert,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatBDT } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState, ErrorState } from '@/components/shared/StateViews';

function getTomorrowDhakaDate() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(tomorrow);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

const SLOT_STATUS_VARIANT = {
  Available: 'success',
  Held: 'warning',
  Booked: 'default',
};

export function OperatorSlotsManager() {
  const [slots, setSlots] = useState([]);
  const [verificationStatus, setVerificationStatus] = useState('Unverified');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create / Edit state
  const [editingSlotId, setEditingSlotId] = useState('');
  const [date, setDate] = useState(getTomorrowDhakaDate);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('10:30');
  const [fee, setFee] = useState('1000');
  const [mode, setMode] = useState('In-Person');
  const [submitting, setSubmitting] = useState(false);

  // Two-step inline delete confirmation (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const loadSlots = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/slots/mine');
      setSlots(res.slots || []);
      setVerificationStatus(res.verificationStatus || 'Unverified');
      if (res.defaultFee !== undefined && !editingSlotId) {
        setFee(String(res.defaultFee));
      }
    } catch (err) {
      setError(err.message || 'Could not load consultation slots.');
    } finally {
      setLoading(false);
    }
  }, [editingSlotId]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  function startEdit(slot) {
    setEditingSlotId(slot._id);
    setDate(slot.date);
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
    setFee(String(slot.fee));
    setMode(slot.mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingSlotId('');
    setDate(getTomorrowDhakaDate());
    setStartTime('10:00');
    setEndTime('10:30');
    setMode('In-Person');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        date,
        startTime,
        endTime,
        fee: Number(fee),
        mode,
      };

      if (editingSlotId) {
        const res = await apiFetch(`/api/slots/${editingSlotId}`, {
          method: 'PATCH',
          body: payload,
        });
        toast.success(res.message || 'Slot updated');
        cancelEdit();
      } else {
        const res = await apiFetch('/api/slots', {
          method: 'POST',
          body: payload,
        });
        toast.success(res.message || 'Slot created');
      }

      await loadSlots();
    } catch (err) {
      toast.error(err.message || 'Failed to save consultation slot');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(slotId) {
    setDeletingId(slotId);
    try {
      const res = await apiFetch(`/api/slots/${slotId}`, { method: 'DELETE' });
      toast.success(res.message || 'Slot deleted');
      setConfirmDeleteId('');
      if (editingSlotId === slotId) cancelEdit();
      await loadSlots();
    } catch (err) {
      toast.error(err.message || 'Could not delete slot');
    } finally {
      setDeletingId('');
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-52 animate-pulse rounded-xl bg-muted" />
        <div className="h-44 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadSlots} />;
  }

  if (verificationStatus !== 'Verified') {
    return (
      <Card className="border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            Verification Required Before Creating Slots
          </CardTitle>
          <CardDescription>
            Only admin-verified doctors can publish consultation slots. Your current verification
            status is <strong className="text-foreground">{verificationStatus}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/profile">Review License &amp; Profile Application</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {/* Create / Edit Slot Form */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CalendarPlus className="h-5 w-5 text-primary" />
                {editingSlotId ? 'Edit Consultation Slot' : 'Publish New Consultation Slot'}
              </CardTitle>
              <CardDescription className="mt-1">
                All dates and time windows follow <strong>Asia/Dhaka (UTC+06:00)</strong>. Past and
                overlapping slots are automatically rejected.
              </CardDescription>
            </div>
            {editingSlotId && (
              <Button variant="ghost" size="sm" onClick={cancelEdit}>
                <X className="h-4 w-4" />
                Cancel Edit
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="slot-date">Date (Asia/Dhaka)</Label>
              <Input
                id="slot-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slot-start">Start Time</Label>
              <Input
                id="slot-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slot-end">End Time</Label>
              <Input
                id="slot-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slot-fee">Fee (BDT)</Label>
              <Input
                id="slot-fee"
                type="number"
                min="0"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slot-mode">Visit Mode</Label>
              <select
                id="slot-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="In-Person">In-Person</option>
                <option value="Online">Online</option>
              </select>
            </div>

            <div className="flex items-end sm:col-span-2 lg:col-span-6">
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Slot...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    {editingSlotId ? 'Update Slot' : 'Add Consultation Slot'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Existing Slots List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Scheduled Slots ({slots.length})</CardTitle>
          <CardDescription>
            Unbooked slots can be edited or removed anytime. Booked or held slots are locked.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {slots.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No consultation slots published yet"
              description="Use the form above to open your first In-Person or Online slot in Asia/Dhaka time."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {slots.map((slot) => {
                const isEditable = slot.status === 'Available';
                const isConfirming = confirmDeleteId === slot._id;

                return (
                  <div
                    key={slot._id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {slot.date} &middot; {slot.startTime} - {slot.endTime}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            {slot.mode === 'Online' ? (
                              <Video className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Building2 className="h-3.5 w-3.5 text-primary" />
                            )}
                            {slot.mode}
                          </span>
                          <span>&middot;</span>
                          <span className="font-semibold text-foreground">
                            {formatBDT(slot.fee)}
                          </span>
                        </div>
                      </div>

                      <Badge variant={SLOT_STATUS_VARIANT[slot.status] || 'outline'}>
                        {slot.status}
                      </Badge>
                    </div>

                    {isEditable && (
                      <div className="flex items-center justify-end gap-2 border-t border-border/70 pt-3">
                        {isConfirming ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-destructive">
                              Delete this slot?
                            </span>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={deletingId === slot._id}
                              onClick={() => handleDelete(slot._id)}
                            >
                              {deletingId === slot._id ? 'Deleting...' : 'Confirm'}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteId('')}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => startEdit(slot)}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setConfirmDeleteId(slot._id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </Button>
                          </>
                        )}
                      </div>
                    )}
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
