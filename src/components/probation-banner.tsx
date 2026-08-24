import { AlertTriangle } from 'lucide-react';
import { formatDate } from '@/lib/format';

export function ProbationBanner({
  probationUntil,
  capPct,
  trustScore,
}: {
  probationUntil: string;
  capPct: number;
  trustScore?: number;
}) {
  return (
    <div className="flex items-start gap-4 rounded-lg border border-primary/40 bg-primary/10 px-5 py-4 text-sm relative overflow-hidden">
      {/* Decorative pulse line */}
      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary animate-pulse" />
      
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary mb-1">
          Probation Protocol Active
        </p>
        <p className="font-medium text-foreground mb-0.5">
          Account restricted until {formatDate(probationUntil)}
        </p>
        <p className="text-muted-foreground text-xs font-mono leading-relaxed">
          This is an automatic anti-fraud check for new/flagged accounts, not a penalty on you personally: it protects the pool from farmed accounts.
          While active, earnings are capped at {capPct}% of normal yield{typeof trustScore === 'number' ? ` and your trust score is ${trustScore}%` : ''}.
          It lifts automatically once your account matures, no action needed.
        </p>
      </div>
    </div>
  );
}