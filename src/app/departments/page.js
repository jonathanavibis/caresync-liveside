'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, MapPin, Stethoscope } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { DepartmentIcon } from '@/components/shared/DepartmentIcon';
import { EmptyState, ErrorState, LoadingGridSkeleton } from '@/components/shared/StateViews';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDepartments() {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/departments');
      setDepartments(res.departments || []);
    } catch (err) {
      setError(err.message || 'Unable to load clinics and departments.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDepartments();
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <Badge variant="secondary">Partner Clinics &amp; Clinical Wings</Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Clinics &amp; Departments
        </h1>
        <p className="text-base text-muted-foreground">
          Explore CareSync’s accredited medical departments and partner clinic hubs across Dhaka.
          Select any department to browse its verified specialists and available appointment slots.
        </p>
      </div>

      {loading ? (
        <LoadingGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDepartments} />
      ) : departments.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No active departments available"
          description="Clinical departments will appear here once configured by CareSync administration."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept._id} className="flex h-full flex-col transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <DepartmentIcon name={dept.icon} className="h-6 w-6" />
                  </span>
                  <Badge variant="success">
                    {dept.verifiedDoctorCount || 0} Verified Doctor
                    {dept.verifiedDoctorCount === 1 ? '' : 's'}
                  </Badge>
                </div>
                <CardTitle className="mt-4">{dept.name}</CardTitle>
                <CardDescription className="leading-relaxed">{dept.description}</CardDescription>
              </CardHeader>

              <CardContent className="mt-auto space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
                  <Building2 className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate font-medium text-foreground">
                    {dept.clinicLocation}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <span>In-Person Chambers &amp; Online Telehealth</span>
                </div>
              </CardContent>

              <CardFooter className="border-t border-border/70 pt-4">
                <Button className="w-full" variant="outline" asChild>
                  <Link href={`/doctors?department=${dept.slug}`}>
                    View {dept.name} Specialists
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
