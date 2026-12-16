import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatBDT(amount) {
  const num = Number(amount || 0);
  return `BDT ${num.toLocaleString('en-BD')}`;
}
