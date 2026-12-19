'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Building2, Heart, MapPin, Star, Video } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { motion } from 'motion/react';
import { formatBDT } from '@/lib/utils';

export function DoctorCard({ doctor, onWishlistChange }) {
  const { user, setSession, doctorProfile } = useAuth();
  const [savingWish, setSavingWish] = useState(false);

  const name = doctor?.user?.name || 'Verified Specialist';
  const avatarUrl = doctor?.user?.avatarUrl || '';
  const deptName = doctor?.department?.name || 'General Medicine';

  const initials = name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const isSaved = Boolean(
    user?.wishlist?.some((id) => String(id) === String(doctor?._id))
  );

  async function handleToggleWishlist() {
    if (!user) {
      toast.info('Sign in as a Patient to save doctors to your wishlist');
      return;
    }
    if (user.role !== 'patient') {
      toast.info('Wishlist is available for Patient accounts');
      return;
    }
    setSavingWish(true);
    try {
      const res = await apiFetch(`/api/users/wishlist/${doctor._id}`, {
        method: 'POST',
      });
      setSession({
        user: { ...user, wishlist: res.wishlist || [] },
        doctorProfile,
      });
      toast.success(res.message);
      if (onWishlistChange) onWishlistChange(doctor._id, res.saved);
    } catch (err) {
      toast.error(err.message || 'Could not update wishlist');
    } finally {
      setSavingWish(false);
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      className="h-full w-full min-w-0"
    >
      <Card className="flex h-full flex-col transition-all hover:border-primary/40 hover:shadow-md">
        <CardHeader className="pb-3">
          <div className="flex min-w-0 items-start gap-3">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="h-12 w-12 shrink-0 rounded-2xl border border-border object-cover sm:h-14 sm:w-14"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-sm font-bold text-primary sm:h-14 sm:w-14 sm:text-base">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary" className="text-[11px]">
                  {deptName}
                </Badge>
                {doctor?.badge && doctor.badge !== 'None' && (
                  <Badge variant="success" className="text-[11px]">
                    <BadgeCheck className="h-3 w-3 shrink-0" />
                    {doctor.badge}
                  </Badge>
                )}
              </div>
              <h3 className="mt-1.5 truncate text-base font-bold text-foreground">{name}</h3>
              <p className="truncate text-xs font-medium text-primary">{doctor.specialty}</p>
            </div>

            <button
              type="button"
              disabled={savingWish}
              onClick={handleToggleWishlist}
              aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
              title={isSaved ? 'Remove from saved doctors' : 'Save doctor'}
              className="shrink-0 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-rose-500 cursor-pointer"
            >
              <Heart
                className={`h-4 w-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`}
              />
            </button>
          </div>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-3 pt-0 text-sm">
          <p className="line-clamp-2 break-words text-xs leading-relaxed text-muted-foreground">
            {doctor.qualifications} &middot; {doctor.experienceYears} yrs experience
          </p>

          <div className="min-w-0 space-y-1.5 text-xs text-muted-foreground">
            <div className="flex min-w-0 items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate">{doctor.clinicName}</span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate">{doctor.location}</span>
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-1 text-xs font-semibold text-foreground">
              <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
              <span>{Number(doctor.ratingAverage || 0).toFixed(1)}</span>
              <span className="font-normal text-muted-foreground">
                ({doctor.reviewCount || 0})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(doctor.consultationModes || []).includes('Online') && (
                <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                  <Video className="h-3 w-3 shrink-0" />
                  Online
                </span>
              )}
              {(doctor.consultationModes || []).includes('In-Person') && (
                <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  In-Person
                </span>
              )}
            </div>
          </div>
        </CardContent>

        <CardFooter className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Fee</p>
            <p className="text-base font-bold text-foreground">
              {formatBDT(doctor.consultationFee)}
            </p>
          </div>
          <Button size="sm" asChild className="shrink-0">
            <Link href={`/doctors/${doctor._id}`}>View &amp; Book</Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
