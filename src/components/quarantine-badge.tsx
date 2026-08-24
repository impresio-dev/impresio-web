import { cn } from '@/lib/utils';
import { formatPoints } from '@/lib/format';

/**
 * Pending vs final points visual language.
 */
export function QuarantineBadge({
  status,
  amount,
  className,
}: {
  status: 'pending' | 'final';
  amount?: string | number;
  className?: string;
}) {
  if (status === 'final') {
    return (
      <span
        className={cn('inline-flex items-center justify-center rounded border px-2 py-1 text-[10px] font-bold uppercase tracking-wider font-mono text-primary border-primary/30 bg-primary/10', className)}
        title="Cleared quarantine: counted in your final balance."
      >
        FINAL{amount !== undefined ? ` // ${formatPoints(amount)}` : ''}
      </span>
    );
  }
  return (
    <span
      className={cn('inline-flex items-center justify-center rounded border px-2 py-1 text-[10px] font-bold uppercase tracking-wider font-mono text-muted-foreground border-muted-foreground/30 bg-muted-foreground/10', className)}
      title="Still in the quarantine window (fraud review): not yet spendable or final."
    >
      PENDING{amount !== undefined ? ` // ${formatPoints(amount)}` : ''}
    </span>
  );
}