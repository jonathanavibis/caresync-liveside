import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        'w-full min-w-0 overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-xs',
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col space-y-1.5 p-4 sm:p-6', className)} {...props} />;
}

export function CardTitle({ className, ...props }) {
  return (
    <h3 className={cn('font-semibold leading-snug tracking-tight text-lg break-words', className)} {...props} />
  );
}

export function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm text-muted-foreground break-words', className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn('min-w-0 p-4 pt-0 sm:p-6 sm:pt-0', className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return <div className={cn('flex flex-wrap items-center p-4 pt-0 sm:p-6 sm:pt-0', className)} {...props} />;
}
