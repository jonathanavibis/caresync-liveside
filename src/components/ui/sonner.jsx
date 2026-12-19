'use client';

import { Toaster as SonnerToaster } from 'sonner';

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      offset={{ bottom: 84, right: 20 }}
      mobileOffset={{ bottom: 80, right: 16 }}
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: 'font-sans border border-border',
        },
      }}
    />
  );
}
