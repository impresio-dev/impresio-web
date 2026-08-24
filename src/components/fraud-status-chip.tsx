import { cn } from '@/lib/utils';

const STYLES: Record<string, string> = {
  pending: 'text-primary border-primary/40 bg-primary/10',
  confirmed: 'text-destructive border-destructive/40 bg-destructive/10',
  dismissed: 'text-muted-foreground border-muted-foreground/30 bg-muted-foreground/10',
};

const LABELS: Record<string, string> = {
  pending: 'Under review',
  confirmed: 'Confirmed',
  dismissed: 'Dismissed',
};

export function FraudStatusChip({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider font-mono',
        STYLES[status] ?? '',
        className
      )}
    >
      {LABELS[status] ?? status}
    </span>
  );
}