'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Plus,
  RefreshCw,
  ShieldAlert,
  Star,
  Stethoscope,
  TicketCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { formatBDT } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState, ErrorState } from '@/components/shared/StateViews';

const BADGE_OPTIONS = ['None', 'Verified', 'Top Specialist', 'Senior Consultant'];

export function AdminDashboardView({ activeTab = 'overview' }) {
  const [overview, setOverview] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [doctorFilter, setDoctorFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [bookingFilter, setBookingFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  // New Department Form
  const [deptName, setDeptName] = useState('');
  const [deptDesc, setDeptDesc] = useState('');
  const [deptClinic, setDeptClinic] = useState('');
  const [deptIcon, setDeptIcon] = useState('Stethoscope');
  const [creatingDept, setCreatingDept] = useState(false);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ovRes, docRes, usrRes, depRes, bkgRes, payRes, tktRes] = await Promise.all([
        apiFetch('/api/admin/overview'),
        apiFetch('/api/admin/doctors'),
        apiFetch('/api/admin/users'),
        apiFetch('/api/admin/departments'),
        apiFetch('/api/admin/bookings'),
        apiFetch('/api/admin/payments'),
        apiFetch('/api/admin/tickets'),
      ]);
      setOverview(ovRes.overview);
      setDoctors(docRes.doctors || []);
      setUsers(usrRes.users || []);
      setDepartments(depRes.departments || []);
      setBookings(bkgRes.bookings || []);
      setPayments(payRes.payments || []);
      setTickets(tktRes.tickets || []);
    } catch (err) {
      setError(err.message || 'Unable to load admin governance data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  async function handleVerifyDoctor(doctorId, payload) {
    setBusyId(doctorId);
    try {
      const res = await apiFetch(`/api/admin/doctors/${doctorId}/verify`, {
        method: 'PATCH',
        body: payload,
      });
      toast.success(res.message || 'Doctor verification updated');
      await loadAllAdminData();
    } catch (err) {
      toast.error(err.message || 'Could not update doctor verification');
    } finally {
      setBusyId('');
    }
  }

  async function handleDoctorStatus(doctorId, verificationStatus) {
    setBusyId(doctorId);
    try {
      const res = await apiFetch(`/api/admin/doctors/${doctorId}/status`, {
        method: 'PATCH',
        body: { verificationStatus },
      });
      toast.success(res.message || 'Doctor status updated');
      await loadAllAdminData();
    } catch (err) {
      toast.error(err.message || 'Could not update doctor status');
    } finally {
      setBusyId('');
    }
  }

  async function handleUserUpdate(userId, payload) {
    setBusyId(userId);
    try {
      const res = await apiFetch(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: payload,
      });
      toast.success(res.message || 'User updated');
      await loadAllAdminData();
    } catch (err) {
      toast.error(err.message || 'Could not update user');
    } finally {
      setBusyId('');
    }
  }

  async function handleCreateDepartment(e) {
    e.preventDefault();
    setCreatingDept(true);
    try {
      const res = await apiFetch('/api/admin/departments', {
        method: 'POST',
        body: {
          name: deptName.trim(),
          description: deptDesc.trim(),
          clinicLocation: deptClinic.trim(),
          icon: deptIcon,
        },
      });
      toast.success(res.message || 'Department created');
      setDeptName('');
      setDeptDesc('');
      setDeptClinic('');
      await loadAllAdminData();
    } catch (err) {
      toast.error(err.message || 'Could not create department');
    } finally {
      setCreatingDept(false);
    }
  }

  async function handleToggleDepartment(dept) {
    setBusyId(dept._id);
    try {
      const res = await apiFetch(`/api/admin/departments/${dept._id}`, {
        method: 'PATCH',
        body: { isActive: !dept.isActive },
      });
      toast.success(res.message || 'Department updated');
      await loadAllAdminData();
    } catch (err) {
      toast.error(err.message || 'Could not update department');
    } finally {
      setBusyId('');
    }
  }

  async function handleMarkRefunded(paymentId) {
    setBusyId(paymentId);
    try {
      const res = await apiFetch(`/api/admin/payments/${paymentId}/refund`, {
        method: 'PATCH',
      });
      toast.success(res.message || 'Marked as refunded');
      await loadAllAdminData();
    } catch (err) {
      toast.error(err.message || 'Could not update refund status');
    } finally {
      setBusyId('');
    }
  }

  async function handleTicketStatus(ticketId, status) {
    setBusyId(ticketId);
    try {
      const res = await apiFetch(`/api/admin/tickets/${ticketId}`, {
        method: 'PATCH',
        body: { status },
      });
      toast.success(res.message || 'Ticket updated');
      await loadAllAdminData();
    } catch (err) {
      toast.error(err.message || 'Could not update ticket');
    } finally {
      setBusyId('');
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-card" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-card" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadAllAdminData} />;
  }

  const ov = overview || {};

  const filteredDoctors =
    doctorFilter === 'All'
      ? doctors
      : doctors.filter((d) => d.verificationStatus === doctorFilter);

  const filteredBookings =
    bookingFilter === 'All'
      ? bookings
      : bookings.filter((b) => b.status === bookingFilter);

  const filteredPayments =
    paymentFilter === 'All'
      ? payments
      : payments.filter((p) => p.status === paymentFilter);

  return (
    <div className="space-y-6">
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="shadow-xs">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                  <span>Platform Revenue</span>
                  <CreditCard className="h-4 w-4 text-primary" />
                </CardDescription>
                <CardTitle className="text-2xl text-primary">
                  {formatBDT(ov.totalRevenue || 0)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {ov.paidTransactions || 0} verified Stripe payments
              </CardContent>
            </Card>

            <Card className="shadow-xs">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                  <span>Doctors &amp; Verifications</span>
                  <Stethoscope className="h-4 w-4 text-primary" />
                </CardDescription>
                <CardTitle className="text-2xl">
                  {ov.doctorCounts?.Verified || 0} Verified
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {ov.doctorCounts?.Pending || 0} pending &middot;{' '}
                {ov.doctorCounts?.Suspended || 0} suspended
              </CardContent>
            </Card>

            <Card className="shadow-xs">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                  <span>Total Users</span>
                  <Users className="h-4 w-4 text-primary" />
                </CardDescription>
                <CardTitle className="text-2xl">{ov.totalUsers || 0}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {ov.roleCounts?.patient || 0} patients &middot; {ov.roleCounts?.operator || 0}{' '}
                operators
              </CardContent>
            </Card>

            <Card className="shadow-xs">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                  <span>Bookings &amp; Alerts</span>
                  <CalendarCheck className="h-4 w-4 text-primary" />
                </CardDescription>
                <CardTitle className="text-2xl">{ov.totalBookings || 0}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {ov.refundAlertCount || 0} refund alerts &middot; {ov.openTicketCount || 0} open
                tickets
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Booking Status Breakdown</CardTitle>
                <CardDescription>Aggregated across all CareSync appointments.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {['Confirmed', 'In-Progress', 'Completed', 'Pending', 'Cancelled', 'Expired'].map(
                  (st) => (
                    <div key={st} className="flex items-center justify-between">
                      <StatusBadge status={st} />
                      <span className="font-semibold">{ov.bookingCounts?.[st] || 0}</span>
                    </div>
                  )
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Clinical Governance Summary</CardTitle>
                <CardDescription>Live verification and audit queues.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <span>Active Clinical Departments</span>
                  <Badge variant="secondary">{ov.activeDepartmentCount || 0}</Badge>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <span>Pending Doctor Applications</span>
                  <Badge variant={ov.doctorCounts?.Pending ? 'warning' : 'success'}>
                    {ov.doctorCounts?.Pending || 0}
                  </Badge>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <span>Transactions Flagged for Refund</span>
                  <Badge variant={ov.refundAlertCount ? 'destructive' : 'success'}>
                    {ov.refundAlertCount || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'doctors' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['All', 'Pending', 'Verified', 'Suspended', 'Unverified'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setDoctorFilter(st)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                    doctorFilter === st
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <Button size="sm" variant="outline" onClick={loadAllAdminData}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>

          {filteredDoctors.length === 0 ? (
            <EmptyState icon={Stethoscope} title="No doctor profiles match this filter" />
          ) : (
            <div className="space-y-4">
              {filteredDoctors.map((doc) => (
                <Card key={doc._id}>
                  <CardContent className="space-y-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              doc.verificationStatus === 'Verified'
                                ? 'success'
                                : doc.verificationStatus === 'Suspended'
                                  ? 'destructive'
                                  : 'warning'
                            }
                          >
                            {doc.verificationStatus}
                          </Badge>
                          {doc.badge && doc.badge !== 'None' && (
                            <Badge variant="default">
                              <BadgeCheck className="h-3 w-3" />
                              {doc.badge}
                            </Badge>
                          )}
                          {doc.isFeatured && (
                            <Badge variant="secondary">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              Featured
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-lg font-bold">{doc.user?.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {doc.user?.email} &middot; {doc.department?.name} &middot;{' '}
                          {doc.specialty}
                        </p>
                        <p className="font-mono text-xs text-primary">
                          BMDC Reg: {doc.registrationNumber} &middot; Fee:{' '}
                          {formatBDT(doc.consultationFee)}
                        </p>
                      </div>

                      {doc.licenseImageUrl && (
                        <a
                          href={doc.licenseImageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-xs font-medium text-primary hover:bg-muted"
                        >
                          View License Proof
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Label className="text-xs text-muted-foreground">Badge:</Label>
                        <select
                          aria-label="Doctor badge"
                          value={doc.badge || 'None'}
                          disabled={busyId === doc._id}
                          onChange={(e) =>
                            handleVerifyDoctor(doc._id, {
                              verificationStatus:
                                doc.verificationStatus === 'Pending'
                                  ? 'Verified'
                                  : doc.verificationStatus,
                              badge: e.target.value,
                            })
                          }
                          className="h-8 rounded-lg border border-input bg-card px-2.5 text-xs"
                        >
                          {BADGE_OPTIONS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>

                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === doc._id}
                          onClick={() =>
                            handleVerifyDoctor(doc._id, {
                              verificationStatus: doc.verificationStatus,
                              badge: doc.badge || 'Verified',
                              isFeatured: !doc.isFeatured,
                            })
                          }
                        >
                          {doc.isFeatured ? 'Unfeature' : 'Feature on Home'}
                        </Button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {doc.verificationStatus !== 'Verified' && (
                          <Button
                            size="sm"
                            disabled={busyId === doc._id}
                            onClick={() =>
                              handleVerifyDoctor(doc._id, {
                                verificationStatus: 'Verified',
                                badge: doc.badge && doc.badge !== 'None' ? doc.badge : 'Verified',
                              })
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve &amp; Verify
                          </Button>
                        )}

                        {doc.verificationStatus === 'Suspended' ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={busyId === doc._id}
                            onClick={() => handleDoctorStatus(doc._id, 'Verified')}
                          >
                            Reactivate Doctor
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={busyId === doc._id}
                            onClick={() => handleDoctorStatus(doc._id, 'Suspended')}
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Suspend
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <Card>
          <CardHeader>
            <CardTitle>User Accounts &amp; Role Governance</CardTitle>
            <CardDescription>
              Manage platform roles (`patient`, `operator`, `admin`) and active account status.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{u.name}</span>
                    <Badge variant="secondary" className="capitalize">
                      {u.role}
                    </Badge>
                    <Badge variant={u.isActive ? 'success' : 'destructive'}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {u.email} &middot; Provider: {u.authProvider}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="User role"
                    value={u.role}
                    disabled={busyId === u._id}
                    onChange={(e) => handleUserUpdate(u._id, { role: e.target.value })}
                    className="h-8 rounded-lg border border-input bg-card px-2.5 text-xs"
                  >
                    <option value="patient">patient</option>
                    <option value="operator">operator</option>
                    <option value="admin">admin</option>
                  </select>

                  <Button
                    size="sm"
                    variant={u.isActive ? 'outline' : 'secondary'}
                    disabled={busyId === u._id}
                    onClick={() => handleUserUpdate(u._id, { isActive: !u.isActive })}
                  >
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {activeTab === 'departments' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Add Clinical Department
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateDepartment} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="new-dept-name">Department Name</Label>
                  <Input
                    id="new-dept-name"
                    placeholder="e.g., Endocrinology"
                    value={deptName}
                    onChange={(e) => setDeptName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-dept-clinic">Primary Clinic Location</Label>
                  <Input
                    id="new-dept-clinic"
                    placeholder="CareSync Hormone Center, Gulshan, Dhaka"
                    value={deptClinic}
                    onChange={(e) => setDeptClinic(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="new-dept-desc">Clinical Scope Description</Label>
                  <Textarea
                    id="new-dept-desc"
                    placeholder="Conditions treated, diagnostic capabilities..."
                    value={deptDesc}
                    onChange={(e) => setDeptDesc(e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center justify-between sm:col-span-2">
                  <select
                    aria-label="Department icon"
                    value={deptIcon}
                    onChange={(e) => setDeptIcon(e.target.value)}
                    className="h-9 rounded-lg border border-input bg-card px-3 text-xs"
                  >
                    {['Stethoscope', 'HeartPulse', 'Brain', 'Baby', 'Sparkles', 'Bone'].map(
                      (ic) => (
                        <option key={ic} value={ic}>
                          Icon: {ic}
                        </option>
                      )
                    )}
                  </select>
                  <Button type="submit" disabled={creatingDept}>
                    {creatingDept ? 'Creating...' : 'Create Department'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            {departments.map((d) => (
              <Card key={d._id}>
                <CardContent className="flex flex-col justify-between gap-3 p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 font-bold">
                        <Building2 className="h-4 w-4 text-primary" />
                        {d.name}
                      </h3>
                      <Badge variant={d.isActive ? 'success' : 'outline'}>
                        {d.isActive ? 'Active' : 'Hidden'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{d.description}</p>
                    <p className="mt-2 text-xs font-medium text-foreground">
                      {d.verifiedDoctorCount} verified specialist
                      {d.verifiedDoctorCount === 1 ? '' : 's'} &middot; {d.clinicLocation}
                    </p>
                  </div>
                  <div className="flex justify-end border-t border-border/70 pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === d._id}
                      onClick={() => handleToggleDepartment(d)}
                    >
                      {d.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['All', 'Pending', 'Confirmed', 'In-Progress', 'Completed', 'Cancelled'].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setBookingFilter(st)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                    bookingFilter === st
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          {filteredBookings.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="No bookings in this state" />
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((b) => (
                <Card key={b._id}>
                  <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {b.bookingReference}
                        </span>
                        <StatusBadge status={b.status} />
                        <Badge variant="outline">{b.mode}</Badge>
                      </div>
                      <p className="text-sm font-semibold">
                        {b.patient?.name} → {b.doctor?.user?.name} ({b.department?.name})
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {b.slot?.date} {b.slot?.startTime}-{b.slot?.endTime}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-bold text-primary">{formatBDT(b.feeSnapshot)}</p>
                      {b.discountAmount > 0 && (
                        <p className="text-[11px] text-emerald-600">
                          Saved {formatBDT(b.discountAmount)} ({b.discountPercent}%)
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['All', 'Paid', 'RefundRequired', 'Refunded', 'Unpaid', 'Cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setPaymentFilter(st)}
                className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                  paymentFilter === st
                    ? 'border-primary bg-secondary text-primary'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredPayments.length === 0 ? (
            <EmptyState icon={CreditCard} title="No transactions match this filter" />
          ) : (
            <div className="space-y-3">
              {filteredPayments.map((p) => (
                <Card key={p._id}>
                  <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {p.appointment?.bookingReference || '—'}
                        </span>
                        <StatusBadge status={p.status} />
                        <span className="text-xs text-muted-foreground">{p.gatewayMethod}</span>
                      </div>
                      <p className="text-sm font-semibold">
                        {p.patient?.name} → {p.doctor?.user?.name}
                      </p>
                      <p className="break-all font-mono text-xs text-muted-foreground">
                        Txn: {p.transactionId}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-left sm:text-right">
                        <p className="font-bold">{formatBDT(p.amount)}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(p.paidAt || p.createdAt).toLocaleDateString('en-GB')}
                        </p>
                      </div>

                      {p.status === 'RefundRequired' && (
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={busyId === p._id}
                          onClick={() => handleMarkRefunded(p._id)}
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Mark Refunded
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'tickets' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TicketCheck className="h-5 w-5 text-primary" />
              Support Tickets
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tickets.length === 0 ? (
              <EmptyState icon={TicketCheck} title="No support tickets submitted yet" />
            ) : (
              tickets.map((t) => (
                <div
                  key={t._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {t.ticketRef}
                      </span>
                      <Badge variant="outline">{t.category}</Badge>
                      <Badge variant={t.status === 'Resolved' ? 'success' : 'warning'}>
                        {t.status}
                      </Badge>
                    </div>
                    <p className="text-sm font-semibold">{t.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.name} ({t.email}) — {t.message}
                    </p>
                  </div>

                  <select
                    aria-label="Ticket status"
                    value={t.status}
                    disabled={busyId === t._id}
                    onChange={(e) => handleTicketStatus(t._id, e.target.value)}
                    className="h-8 rounded-lg border border-input bg-card px-2.5 text-xs"
                  >
                    <option value="Open">Open</option>
                    <option value="In-Review">In-Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
