'use client';

import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Admin Control Console</h1>
            <p className="text-sm text-muted-foreground">
              Signed in as {user?.name} ({user?.email})
            </p>
          </div>
          <Button asChild>
            <Link href="/profile">Admin Profile</Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Doctor Verification, Audit &amp; Platform Overview
            </CardTitle>
            <CardDescription>
              Protected admin console active and verified across refreshes. Doctor verification,
              role governance, department management, and transaction audits will be wired in Phase 7.
            </CardDescription>
          </CardHeader>
          <CardContent />
        </Card>
      </div>
    </ProtectedRoute>
  );
}
