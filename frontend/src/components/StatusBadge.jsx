import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusConfig = {
  pending: { label: 'Pending', className: 'status-pending' },
  confirmed: { label: 'Confirmed', className: 'status-confirmed' },
  completed: { label: 'Completed', className: 'status-completed' },
  cancelled: { label: 'Cancelled', className: 'status-cancelled' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status];
  return (
    <Badge variant="outline" className={cn('font-medium border', config.className)}>
      {config.label}
    </Badge>
  );
}
