'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, RotateCcw, Search, Stethoscope } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { DoctorCard } from '@/components/shared/DoctorCard';
import { EmptyState, ErrorState, LoadingGridSkeleton } from '@/components/shared/StateViews';

function DoctorsDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState(searchParams.get('department') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [maxFee, setMaxFee] = useState(searchParams.get('maxFee') || '');
  const [mode, setMode] = useState(searchParams.get('mode') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 6, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/departments')
      .then((res) => setDepartments(res.departments || []))
      .catch(() => {});
  }, []);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (department) params.set('department', department);
      if (location) params.set('location', location);
      if (maxFee) params.set('maxFee', maxFee);
      if (mode) params.set('mode', mode);
      if (sort) params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '6');

      const res = await apiFetch(`/api/doctors?${params.toString()}`);
      setDoctors(res.doctors || []);
      setPagination(res.pagination || { total: 0, page: 1, limit: 6, totalPages: 1 });
      if (res.filterOptions?.locations) {
        setLocations(res.filterOptions.locations);
      }
    } catch (err) {
      setError(err.message || 'Failed to load verified specialists.');
    } finally {
      setLoading(false);
    }
  }, [search, department, location, maxFee, mode, sort, page]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  function handleResetFilters() {
    setSearch('');
    setDepartment('');
    setLocation('');
    setMaxFee('');
    setMode('');
    setSort('rating');
    setPage(1);
    router.replace('/doctors');
  }

  const hasActiveFilters = Boolean(search || department || location || maxFee || mode);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="secondary">Verified Specialist Directory</Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Find Verified Doctors
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Filter BMDC-verified doctors by department, fee range, clinic location, and visit mode.
          </p>
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          Showing {doctors.length} of {pagination.total} verified specialist
          {pagination.total === 1 ? '' : 's'}
        </p>
      </div>

      {/* Combined Filters Bar */}
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
              <Filter className="h-4 w-4 text-primary" />
              Search &amp; Combined Filters
            </span>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </Button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="doc-search">Search Doctor or Specialty</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="doc-search"
                  placeholder="Name, specialty, clinic..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-dept">Department</Label>
              <select
                id="doc-dept"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setPage(1);
                }}
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d._id} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-location">Location</Label>
              <select
                id="doc-location"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-fee">Max Fee (BDT)</Label>
              <select
                id="doc-fee"
                value={maxFee}
                onChange={(e) => {
                  setMaxFee(e.target.value);
                  setPage(1);
                }}
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Any Fee</option>
                <option value="1000">Up to BDT 1,000</option>
                <option value="1200">Up to BDT 1,200</option>
                <option value="1400">Up to BDT 1,400</option>
                <option value="1600">Up to BDT 1,600</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-sort">Sort By</Label>
              <select
                id="doc-sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="rating">Highest Rated</option>
                <option value="fee_asc">Fee: Low to High</option>
                <option value="fee_desc">Fee: High to Low</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-medium text-muted-foreground">Visit Mode:</span>
            {['', 'In-Person', 'Online'].map((m) => (
              <button
                key={m || 'all'}
                type="button"
                onClick={() => {
                  setMode(m);
                  setPage(1);
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  mode === m
                    ? 'border-primary bg-secondary text-primary'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted'
                }`}
              >
                {m || 'All Modes'}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Results Grid */}
      {loading ? (
        <LoadingGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDoctors} />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No verified doctors match those filters"
          description="Try widening your fee range, clearing the location filter, or searching another specialty."
          actionLabel="Clear All Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>

          {/* Skip / Limit Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <Button
                    key={pageNum}
                    size="sm"
                    variant={pageNum === page ? 'default' : 'outline'}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12"><LoadingGridSkeleton count={6} /></div>}>
      <DoctorsDirectoryContent />
    </Suspense>
  );
}
