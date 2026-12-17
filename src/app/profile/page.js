'use client';

import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  Camera,
  FileCheck2,
  Loader2,
  Save,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { apiFetch } from '@/lib/api';
import { uploadImageFile } from '@/lib/upload';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const VERIFICATION_BADGE_VARIANT = {
  Verified: 'success',
  Pending: 'warning',
  Suspended: 'destructive',
  Unverified: 'outline',
};

function ProfileContent() {
  const { user, doctorProfile, setSession } = useAuth();

  // Personal Profile State
  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [address, setAddress] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Operator Application State
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [licenseImageUrl, setLicenseImageUrl] = useState('');
  const [experienceYears, setExperienceYears] = useState('1');
  const [consultationFee, setConsultationFee] = useState('1000');
  const [clinicName, setClinicName] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [consultationModes, setConsultationModes] = useState(['In-Person', 'Online']);
  const [savingOperator, setSavingOperator] = useState(false);
  const [uploadingLicense, setUploadingLicense] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setAvatarUrl(user.avatarUrl || '');
      setPhone(user.phone || '');
      setGender(user.gender || '');
      setDateOfBirth(user.dateOfBirth || '');
      setBloodGroup(user.bloodGroup || '');
      setAddress(user.address || '');
      setMedicalHistory(user.medicalHistory || '');
    }
  }, [user]);

  useEffect(() => {
    if (doctorProfile) {
      setDepartmentId(doctorProfile.department?._id || doctorProfile.department || '');
      setSpecialty(doctorProfile.specialty || '');
      setQualifications(doctorProfile.qualifications || '');
      setRegistrationNumber(doctorProfile.registrationNumber || '');
      setLicenseImageUrl(doctorProfile.licenseImageUrl || '');
      setExperienceYears(String(doctorProfile.experienceYears ?? 1));
      setConsultationFee(String(doctorProfile.consultationFee ?? 1000));
      setClinicName(doctorProfile.clinicName || '');
      setLocation(doctorProfile.location || '');
      setBio(doctorProfile.bio || '');
      setConsultationModes(
        doctorProfile.consultationModes?.length
          ? doctorProfile.consultationModes
          : ['In-Person', 'Online']
      );
    }
  }, [doctorProfile]);

  useEffect(() => {
    if (user?.role !== 'operator') return;
    apiFetch('/api/departments')
      .then((res) => {
        const list = res.departments || [];
        setDepartments(list);
        if (!departmentId && list.length > 0 && !doctorProfile?.department) {
          setDepartmentId(list[0]._id);
        }
      })
      .catch(() => {
        toast.error('Failed to load clinical departments');
      });
  }, [user?.role]);

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadImageFile(file, `avatar-${user?._id}`);
      setAvatarUrl(url);
      toast.success('Profile photo uploaded via ImgBB');
    } catch (err) {
      toast.error(err.message || 'Could not upload profile photo');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  }

  async function handleLicenseUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLicense(true);
    try {
      const url = await uploadImageFile(file, `license-${user?._id}`);
      setLicenseImageUrl(url);
      toast.success('Medical license uploaded via ImgBB');
    } catch (err) {
      toast.error(err.message || 'Could not upload medical license');
    } finally {
      setUploadingLicense(false);
      e.target.value = '';
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const data = await apiFetch('/api/users/profile', {
        method: 'PATCH',
        body: {
          name,
          avatarUrl,
          phone,
          gender,
          dateOfBirth,
          bloodGroup,
          address,
          medicalHistory,
        },
      });
      setSession(data);
      toast.success('Profile saved successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  }

  function toggleMode(mode) {
    setConsultationModes((prev) => {
      if (prev.includes(mode)) {
        return prev.length === 1 ? prev : prev.filter((m) => m !== mode);
      }
      return [...prev, mode];
    });
  }

  async function handleOperatorSubmit(e) {
    e.preventDefault();
    if (!licenseImageUrl.trim()) {
      toast.error('Please upload your medical license image or provide its URL');
      return;
    }

    setSavingOperator(true);
    try {
      const data = await apiFetch('/api/users/operator-application', {
        method: 'POST',
        body: {
          departmentId,
          specialty,
          qualifications,
          registrationNumber,
          licenseImageUrl,
          experienceYears: Number(experienceYears),
          consultationFee: Number(consultationFee),
          clinicName,
          location,
          bio,
          consultationModes,
        },
      });
      setSession({ user, doctorProfile: data.doctorProfile });
      toast.success(data.message || 'Operator application submitted');
    } catch (err) {
      toast.error(err.message || 'Could not submit operator application');
    } finally {
      setSavingOperator(false);
    }
  }

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Account Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal contact information, profile photo, and clinical credentials.
          </p>
        </div>
        <Badge variant="secondary" className="w-fit capitalize">
          Role: {user?.role}
        </Badge>
      </div>

      {/* Personal Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Update your contact details, medical history summary, and avatar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            {/* Avatar row + ImgBB upload */}
            <div className="flex flex-col items-center gap-5 rounded-xl border border-border bg-muted/40 p-5 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name || 'Profile avatar'}
                    className="h-24 w-24 rounded-2xl border border-border bg-card object-cover shadow-xs"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground shadow-xs">
                    {initials}
                  </div>
                )}
              </div>

              <div className="w-full min-w-0 flex-1 space-y-3 text-center sm:text-left">
                <div>
                  <Label htmlFor="avatar-url" className="text-sm font-semibold">
                    Profile Photo
                  </Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Upload a JPG, PNG, or WEBP image (max 4 MB) or paste an image URL below.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                  <label className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90">
                    {uploadingAvatar ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Camera className="h-3.5 w-3.5" />
                        Upload Photo
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      disabled={uploadingAvatar}
                      className="hidden"
                    />
                  </label>

                  {avatarUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setAvatarUrl('')}
                    >
                      Remove Photo
                    </Button>
                  )}
                </div>

                <Input
                  id="avatar-url"
                  type="url"
                  placeholder="https://i.ibb.co/..."
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full Name</Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-email">Email Address</Label>
                <Input id="profile-email" value={user?.email || ''} disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-phone">Phone Number</Label>
                <Input
                  id="profile-phone"
                  placeholder="+88017..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-dob">Date of Birth</Label>
                <Input
                  id="profile-dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-gender">Gender</Label>
                <select
                  id="profile-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-blood">Blood Group</Label>
                <select
                  id="profile-blood"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Select blood group</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-address">Address</Label>
              <Input
                id="profile-address"
                placeholder="House, Road, Area, City"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            {user?.role === 'patient' && (
              <div className="space-y-2">
                <Label htmlFor="profile-history">Medical History &amp; Allergies</Label>
                <Textarea
                  id="profile-history"
                  placeholder="Share known allergies, chronic conditions, or regular medications for your doctor..."
                  value={medicalHistory}
                  onChange={(e) => setMedicalHistory(e.target.value)}
                />
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Profile
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Operator Application with Medical License Image */}
      {user?.role === 'operator' && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  Doctor Verification &amp; License Application
                </CardTitle>
                <CardDescription className="mt-1">
                  Submit your BMDC registration and medical license proof to publish consultation
                  slots on CareSync.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    VERIFICATION_BADGE_VARIANT[doctorProfile?.verificationStatus || 'Unverified']
                  }
                >
                  {doctorProfile?.verificationStatus || 'Not Submitted'}
                </Badge>
                {doctorProfile?.badge && doctorProfile.badge !== 'None' && (
                  <Badge variant="default">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {doctorProfile.badge}
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleOperatorSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="op-dept">Department</Label>
                  <select
                    id="op-dept"
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    required
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Select department</option>
                    {departments.map((dept) => (
                      <option key={dept._id} value={dept._id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="op-reg">Medical Registration Number (BMDC)</Label>
                  <Input
                    id="op-reg"
                    placeholder="BMDC-A-54890"
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="op-specialty">Specialty</Label>
                  <Input
                    id="op-specialty"
                    placeholder="e.g., Preventive Cardiology"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="op-qual">Qualifications</Label>
                  <Input
                    id="op-qual"
                    placeholder="MBBS, FCPS (Medicine)"
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="op-clinic">Clinic / Hospital Name</Label>
                  <Input
                    id="op-clinic"
                    placeholder="CareSync Heart Center"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="op-location">Location</Label>
                  <Input
                    id="op-location"
                    placeholder="Dhanmondi, Dhaka"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="op-exp">Experience (Years)</Label>
                  <Input
                    id="op-exp"
                    type="number"
                    min="0"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="op-fee">Consultation Fee (BDT)</Label>
                  <Input
                    id="op-fee"
                    type="number"
                    min="0"
                    value={consultationFee}
                    onChange={(e) => setConsultationFee(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Consultation Modes */}
              <div className="space-y-2">
                <Label>Consultation Modes</Label>
                <div className="flex flex-wrap gap-3">
                  {['In-Person', 'Online'].map((mode) => {
                    const checked = consultationModes.includes(mode);
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => toggleMode(mode)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                          checked
                            ? 'border-primary bg-secondary text-primary'
                            : 'border-border bg-card text-muted-foreground hover:bg-muted'
                        }`}
                      >
                        <Building2 className="h-4 w-4" />
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="op-bio">Clinical Bio</Label>
                <Textarea
                  id="op-bio"
                  placeholder="Describe your clinical focus, procedures, and patient care philosophy..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              {/* Medical License Image Upload */}
              <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <Label htmlFor="op-license-url" className="flex items-center gap-2">
                      <FileCheck2 className="h-4 w-4 text-primary" />
                      Medical License / BMDC Certificate Image
                    </Label>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Upload a clear image of your BMDC certificate (max 4 MB) or paste its URL.
                    </p>
                  </div>

                  <label className="inline-flex h-9 w-fit shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-xs font-medium shadow-xs hover:bg-muted">
                    {uploadingLicense ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5 text-primary" />
                        Upload License
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLicenseUpload}
                      disabled={uploadingLicense}
                      className="hidden"
                    />
                  </label>
                </div>

                <Input
                  id="op-license-url"
                  type="url"
                  placeholder="https://i.ibb.co/..."
                  value={licenseImageUrl}
                  onChange={(e) => setLicenseImageUrl(e.target.value)}
                  required
                />

                {licenseImageUrl && (
                  <div className="rounded-lg border border-border bg-card p-3">
                    <p className="mb-2 text-xs font-medium text-muted-foreground">License preview:</p>
                    <img
                      src={licenseImageUrl}
                      alt="Medical license proof"
                      className="max-h-48 rounded-lg border border-border object-contain"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={savingOperator}>
                  {savingOperator ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      {doctorProfile ? 'Update Verification Application' : 'Submit Application'}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
