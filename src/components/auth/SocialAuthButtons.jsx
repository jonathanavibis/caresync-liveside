'use client';

import { Github } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Button } from '@/components/ui/button';

export function SocialAuthButtons({ onGoogleSuccess, googleLabel = 'signin_with', redirectPath = '' }) {
  const githubHref = redirectPath
    ? `/api/auth/github?redirect=${encodeURIComponent(redirectPath)}`
    : '/api/auth/github';

  return (
    <div className="mx-auto w-full max-w-[398px] space-y-2.5">
      <GoogleSignInButton label={googleLabel} onSuccess={onGoogleSuccess} />

      <Button variant="outline" className="h-10 w-full justify-center gap-2" asChild>
        <a href={githubHref}>
          <Github className="h-4 w-4" />
          Continue with GitHub
        </a>
      </Button>
    </div>
  );
}
