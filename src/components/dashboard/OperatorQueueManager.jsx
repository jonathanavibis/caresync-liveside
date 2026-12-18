'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  FilePlus2,
  Loader2,
  Play,
  Plus,
  Trash2,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { downloadClinicalNotesPdf } from '@/lib/pdf';
import { formatBDT } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState, ErrorState } from '@/components/shared/StateViews';

const EMPTY_MED = { name: '', dosage: '', frequency: '', duration: '' };

export function OperatorQueueManager() {
  const { user, doctorProfile } = useAuth();
  const [queue, setQueue] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  // Prescription & Clinical Notes editor state
  const [editingAppt, setEditingAppt] = useState(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [medications, setMedications] = useState([{ ...EMPTY_MED }]);
  const [instructions, setInstructions] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [consultationNotes, setConsultationNotes] = useState('');
  const [savingRx, setSavingRx] = useState(false);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/appointments/queue');
      setQueue(res.appointments || []);
    } catch (err) {
      setError(err.message || 'Unable to load patient queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  async function handleStatusUpdate(appointmentId, payload) {
    setBusyId(appointmentId);
    try {
      const res = await apiFetch(`/api/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        body: payload,
      });
      toast.success(res.message || 'Queue updated');
      await loadQueue();
    } catch (err) {
      toast.error(err.message || 'Could not update appointment');
    } finally {
      setBusyId('');
    }
  }

  function openPrescriptionEditor(appt) {
    setEditingAppt(appt);
    setDiagnosis(appt.prescription?.diagnosis || '');
    setMedications(
      appt.prescription?.medications?.length
        ? appt.prescription.medications.map((m) => ({ ...m }))
        : [{ ...EMPTY_MED }]
    );
    setInstructions(appt.prescription?.instructions || '');
    setFollowUpDate(appt.prescription?.followUpDate || '');
    setConsultationNotes(appt.consultationNotes || '');
  }

  function updateMedRow(index, field, value) {
    setMedications((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  }

  async function handleSavePrescription(e) {
    e.preventDefault();
    if (!editingAppt) return;
    setSavingRx(true);
    try {
      const res = await apiFetch(`/api/appointments/${editingAppt._id}/prescription`, {
        method: 'PATCH',
        body: {
          diagnosis,
          medications: medications.filter((m) => m.name.trim()),
          instructions,
          followUpDate,
          consultationNotes,
        },
      });
      toast.success(res.message || 'Prescription & notes saved');
      setEditingAppt(null);
      await loadQueue();
    } catch (err) {
      toast.error(err.message || 'Could not save prescription');
    } finally {
      setSavingRx(false);
    }
  }

  function handleDownloadNotes(appt) {
    const enriched = {
      ...appt,
      doctor: {
        ...(doctorProfile || {}),
        user: { name: user?.name || 'Verified Specialist' },
      },
    };
    downloadClinicalNotesPdf(enriched);
    toast.success('Clinical notes PDF downloaded');
  }

  const filteredQueue =
    statusFilter === 'All' ? queue : queue.filter((a) => a.status === statusFilter);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
        <div className="h-56 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadQueue} />;
  }

  return (
    <div className="space-y-6">
      {/* Status Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Confirmed', 'In-Progress', 'Completed'].map((st) => (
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
          ))}
        </div>
        <p className="text-xs font-medium text-muted-foreground">
          {filteredQueue.length} consultation{filteredQueue.length === 1 ? '' : 's'} in view
        </p>
      </div>

      {/* Prescription / Notes Drawer Card */}
      {editingAppt && (
        <Card className="border-primary/50 shadow-md">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>
                  Prescription &amp; Clinical Notes — {editingAppt.patient?.name}
                </CardTitle>
                <CardDescription>
                  Ref: {editingAppt.bookingReference} &middot; {editingAppt.slot?.date}{' '}
                  {editingAppt.slot?.startTime}
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setEditingAppt(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSavePrescription} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="rx-diagnosis">Primary Diagnosis</Label>
                  <Input
                    id="rx-diagnosis"
                    placeholder="e.g., Stage 1 Essential Hypertension"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rx-followup">Follow-Up Date</Label>
                  <Input
                    id="rx-followup"
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Medications */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label>Medications</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setMedications((prev) => [...prev, { ...EMPTY_MED }])}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Medicine
                  </Button>
                </div>

                <div className="space-y-2">
                  {medications.map((med, idx) => (
                    <div key={idx} className="grid gap-2 sm:grid-cols-12">
                      <Input
                        className="sm:col-span-4"
                        placeholder="Medicine name"
                        value={med.name}
                        onChange={(e) => updateMedRow(idx, 'name', e.target.value)}
                      />
                      <Input
                        className="sm:col-span-2"
                        placeholder="Dosage (500mg)"
                        value={med.dosage}
                        onChange={(e) => updateMedRow(idx, 'dosage', e.target.value)}
                      />
                      <Input
                        className="sm:col-span-3"
                        placeholder="Frequency (1+0+1)"
                        value={med.frequency}
                        onChange={(e) => updateMedRow(idx, 'frequency', e.target.value)}
                      />
                      <Input
                        className="sm:col-span-2"
                        placeholder="Duration (7 days)"
                        value={med.duration}
                        onChange={(e) => updateMedRow(idx, 'duration', e.target.value)}
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="text-destructive sm:col-span-1"
                        onClick={() =>
                          setMedications((prev) =>
                            prev.length > 1 ? prev.filter((_, i) => i !== idx) : [{ ...EMPTY_MED }]
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rx-instructions">Care Instructions</Label>
                <Textarea
                  id="rx-instructions"
                  placeholder="Dietary guidance, red-flag warnings, lab investigations..."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rx-notes">Consultation Notes</Label>
                <Textarea
                  id="rx-notes"
                  placeholder="Clinical observations and summary notes (downloadable by patient & doctor)..."
                  value={consultationNotes}
                  onChange={(e) => setConsultationNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setEditingAppt(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={savingRx}>
                  {savingRx ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Prescription & Notes'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {filteredQueue.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No patients in this queue"
          description="Confirmed and pending patient appointments for your slots will appear here."
        />
      ) : (
        <div className="space-y-4">
          {filteredQueue.map((appt) => {
            const historyText =
              appt.patientHistorySnapshot ||
              appt.patient?.medicalHistory ||
              'No prior medical history recorded';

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
                      <h3 className="text-lg font-bold">{appt.patient?.name || 'Patient'}</h3>
                      <p className="text-xs text-muted-foreground">
                        {appt.patient?.email}
                        {appt.patient?.phone ? ` · ${appt.patient.phone}` : ''}
                        {appt.patient?.bloodGroup ? ` · Blood: ${appt.patient.bloodGroup}` : ''}
                        {appt.patient?.gender ? ` · ${appt.patient.gender}` : ''}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="font-bold text-primary">{formatBDT(appt.feeSnapshot)}</p>
                      <p className="text-xs text-muted-foreground">
                        {appt.slot?.date} &middot; {appt.slot?.startTime} - {appt.slot?.endTime}
                      </p>
                    </div>
                  </div>

                  {/* Symptoms & Medical History */}
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                      <p className="font-semibold text-foreground">Reported Symptoms</p>
                      <p className="mt-1 text-muted-foreground">{appt.symptoms}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                      <p className="font-semibold text-foreground">Patient Medical History</p>
                      <p className="mt-1 text-muted-foreground">{historyText}</p>
                    </div>
                  </div>

                  {/* Attendance + Workflow Transitions + Prescriptions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <UserCheck className="h-3.5 w-3.5 text-primary" />
                        Attendance:
                      </span>
                      <select
                        aria-label="Patient attendance"
                        value={appt.attendanceStatus || 'NotMarked'}
                        disabled={busyId === appt._id}
                        onChange={(e) =>
                          handleStatusUpdate(appt._id, { attendanceStatus: e.target.value })
                        }
                        className="h-8 rounded-lg border border-input bg-card px-2.5 text-xs text-foreground"
                      >
                        <option value="NotMarked">Not Marked</option>
                        <option value="Present">Present</option>
                        <option value="No-Show">No-Show</option>
                      </select>

                      {['Pending', 'Confirmed'].includes(appt.status) && (
                        <Button
                          size="sm"
                          disabled={busyId === appt._id}
                          onClick={() => handleStatusUpdate(appt._id, { status: 'In-Progress' })}
                        >
                          <Play className="h-3.5 w-3.5" />
                          Start Consultation
                        </Button>
                      )}

                      {appt.status === 'In-Progress' && (
                        <Button
                          size="sm"
                          disabled={busyId === appt._id}
                          onClick={() => handleStatusUpdate(appt._id, { status: 'Completed' })}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Completed
                        </Button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {appt.meetingLink && (
                        <Button size="sm" variant="ghost" asChild>
                          <a href={appt.meetingLink} target="_blank" rel="noopener noreferrer">
                            <Video className="h-3.5 w-3.5 text-primary" />
                            Join Room
                          </a>
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openPrescriptionEditor(appt)}
                      >
                        <FilePlus2 className="h-3.5 w-3.5" />
                        {appt.prescription?.diagnosis || appt.consultationNotes
                          ? 'Edit Rx & Notes'
                          : 'Write Rx & Notes'}
                      </Button>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleDownloadNotes(appt)}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Notes
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
