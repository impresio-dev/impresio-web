import { CheckCircle2, Radio } from 'lucide-react';
import { formatNumber } from '@/lib/format';

/**
 * Live monetization status for a registered post. Polled data (see the
 * `refetchInterval` on the posts query in dashboard.tsx / posts.tsx) flows
 * straight into `impressions`, so this badge always reflects the latest
 * snapshot pulled from X without a manual refresh.
 *
 * Three states:
 *  - No snapshot yet: caller shows "Awaiting first snapshot" separately.
 *  - impressions < threshold: "IN PROGRESS" with a live progress bar toward
 *    the minimum-impressions bar.
 *  - impressions >= threshold: "MONETIZED" -- actively earning points.
 */
export function MonetizedBadge({
  impressions,
  threshold,
}: {
  impressions: number;
  threshold: number;
}) {
  const qualified = threshold <= 0 || impressions >= threshold;
  const pct = threshold > 0 ? Math.min(100, Math.round((impressions / threshold) * 100)) : 100;

  if (qualified) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider font-mono text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
        data-testid="badge-monetized"
        title={`Monetized: ${formatNumber(impressions)} impressions cleared the ${formatNumber(threshold)}-impression bar. This post now qualifies for a share of the reward pool -- points are credited to your Quarantined balance once the current epoch ends and settlement runs.`}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        Monetized
      </span>
    );
  }

  return (
    <div
      className="flex flex-col items-end gap-1 min-w-[128px]"
      data-testid="badge-not-monetized"
      title={`Live: ${formatNumber(impressions)} / ${formatNumber(threshold)} impressions needed to start monetizing this post.`}
    >
      <span className="inline-flex items-center gap-1.5 rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider font-mono text-amber-400">
        <Radio className="h-3 w-3 animate-pulse" />
        In Progress &middot; {formatNumber(impressions)}/{formatNumber(threshold)}
      </span>
      <div className="h-1 w-full rounded-full bg-amber-500/15 overflow-hidden">
        <div
          className="h-full rounded-full bg-amber-400 transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
