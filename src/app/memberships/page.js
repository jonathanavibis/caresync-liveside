'use client';

import { Suspense } from 'react';
import { Crown, Loader2, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { MembershipPanel } from '@/components/dashboard/MembershipPanel';

export default function MembershipsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <Badge variant="secondary" className="gap-1.5">
          <Crown className="h-3.5 w-3.5 text-primary" />
          CareSync Patient Memberships
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Membership Plans &amp; Consultation Discounts
        </h1>
        <p className="text-base text-muted-foreground">
          Choose a CareSync Membership plan to automatically save up to 25% on every verified
          specialist consultation. Discounts are calculated securely on the server and applied
          directly in Stripe Checkout.
        </p>
        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Patients may hold one active membership at a time; expired memberships automatically revert
          to standard rates.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        }
      >
        <MembershipPanel returnBasePath="/dashboard/patient?tab=membership" />
      </Suspense>
    </div>
  );
}
