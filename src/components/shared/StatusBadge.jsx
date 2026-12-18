import { Badge } from '@/components/ui/badge';

const VARIANT_MAP = {
  Pending: 'warning',
  Confirmed: 'success',
  'In-Progress': 'default',
  Completed: 'success',
  Cancelled: 'destructive',
  Expired: 'outline',
  Paid: 'success',
  Unpaid: 'warning',
  Failed: 'destructive',
  RefundRequired: 'warning',
  Refunded: 'secondary',
  Present: 'success',
  'No-Show': 'destructive',
  NotMarked: 'outline',
};

export function StatusBadge({ status }) {
  return <Badge variant={VARIANT_MAP[status] || 'outline'}>{status || 'Unknown'}</Badge>;
}
