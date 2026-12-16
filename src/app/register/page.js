'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  Stethoscope,
  User,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { getDashboardPathByRole } from '@/components/shared/ProtectedRoute';
import { SocialAuthButtons } from '@/components/auth/SocialAuthButtons';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function RegisterPage() {
  const { user, isLoading, register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [imageUrl, setImageUrl] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getDashboardPathByRole(user.role));
    }
  }, [isLoading, user, router]);

  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const passwordValid = hasMinLength && hasUppercase && hasLowercase;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!passwordValid) {
      const msg = 'Password must be 6+ characters with at least one uppercase and one lowercase letter';
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const data = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        imageUrl: imageUrl.trim(),
      });
      toast.success(
        role === 'operator'
          ? 'Doctor account created! Complete your license application on your profile.'
          : 'Welcome to CareSync!'
      );
      router.push(role === 'operator' ? '/profile' : getDashboardPathByRole(data.user.role));
    } catch (err) {
      const msg = err.message || 'Registration failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-lg items-center px-4 py-12">
      <Card className="w-full">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-2xl font-bold">Create Your CareSync Account</CardTitle>
          <CardDescription>
            Register as a Patient to book specialists or as a Doctor / Clinic Operator.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role selection (Patient or Operator only) */}
            <div className="space-y-2">
              <Label>Account Type</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('patient')}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm transition-colors cursor-pointer',
                    role === 'patient'
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  )}
                >
                  <User className="h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground">Patient</p>
                    <p className="text-xs text-muted-foreground">Book consultations</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('operator')}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm transition-colors cursor-pointer',
                    role === 'operator'
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  )}
                >
                  <Stethoscope className="h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground">Operator</p>
                    <p className="text-xs text-muted-foreground">Doctor / Clinic</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-name">Full Name</Label>
              <Input
                id="reg-name"
                placeholder={role === 'operator' ? 'Dr. Nadia Rahman' : 'Tahmid Hasan'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-email">Email Address</Label>
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-password">Password</Label>
              <div className="relative">
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <ul className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <li
                  className={cn(
                    'flex items-center gap-1',
                    hasMinLength ? 'text-emerald-600' : 'text-muted-foreground'
                  )}
                >
                  {hasMinLength ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Circle className="h-3.5 w-3.5" />
                  )}
                  6+ chars
                </li>
                <li
                  className={cn(
                    'flex items-center gap-1',
                    hasUppercase ? 'text-emerald-600' : 'text-muted-foreground'
                  )}
                >
                  {hasUppercase ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Circle className="h-3.5 w-3.5" />
                  )}
                  Uppercase
                </li>
                <li
                  className={cn(
                    'flex items-center gap-1',
                    hasLowercase ? 'text-emerald-600' : 'text-muted-foreground'
                  )}
                >
                  {hasLowercase ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Circle className="h-3.5 w-3.5" />
                  )}
                  Lowercase
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-image">Profile Image URL (Optional)</Label>
              <Input
                id="reg-image"
                type="url"
                placeholder="https://i.ibb.co/..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Register as {role === 'operator' ? 'Operator' : 'Patient'}
                </>
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or register with Google</span>
            </div>
          </div>

          <SocialAuthButtons
            googleLabel="signup_with"
            onGoogleSuccess={(data) => router.push(getDashboardPathByRole(data.user.role))}
          />

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
