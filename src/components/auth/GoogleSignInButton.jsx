'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

export function GoogleSignInButton({ onSuccess, label = 'signin_with' }) {
  const { googleLogin } = useAuth();
  const containerRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;

    function initGsi() {
      if (cancelled || !window.google?.accounts?.id || !containerRef.current) return;

      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response?.credential) {
              toast.error('Google did not return a login token. Please try again.');
              return;
            }
            setBusy(true);
            try {
              const data = await googleLogin(response.credential);
              toast.success('Signed in with Google');
              if (onSuccessRef.current) onSuccessRef.current(data);
            } catch (err) {
              toast.error(err.message || 'Google sign-in failed');
            } finally {
              setBusy(false);
            }
          },
          use_fedcm_for_prompt: false,
        });

        const targetWidth = Math.max(
          240,
          Math.min(398, containerRef.current.clientWidth || 360)
        );

        containerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          width: targetWidth,
          text: label,
          shape: 'rectangular',
          logo_alignment: 'center',
        });
        setLoadError('');
        setReady(true);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err?.message || 'Unable to initialize Google Sign-In');
        }
      }
    }

    if (window.google?.accounts?.id) {
      initGsi();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector('script[data-gsi="true"]');
    if (existingScript) {
      const handleError = () => {
        if (!cancelled) setLoadError('Google Sign-In script was blocked or failed to load.');
      };
      existingScript.addEventListener('load', initGsi);
      existingScript.addEventListener('error', handleError);
      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', initGsi);
        existingScript.removeEventListener('error', handleError);
      };
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.gsi = 'true';
    script.onload = initGsi;
    script.onerror = () => {
      if (!cancelled) setLoadError('Google Sign-In script was blocked or failed to load.');
    };
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [clientId, googleLogin, label]);

  if (!clientId) {
    return null;
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={containerRef}
        className={`flex min-h-[44px] w-full items-center justify-center ${
          busy ? 'pointer-events-none opacity-60' : ''
        }`}
      />
      {!ready && !loadError && (
        <p className="text-xs text-muted-foreground">Loading Google Sign-In...</p>
      )}
      {loadError && (
        <p className="text-center text-xs text-destructive">{loadError}</p>
      )}
    </div>
  );
}
