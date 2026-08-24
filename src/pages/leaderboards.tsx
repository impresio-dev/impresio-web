import { useState } from 'react';
import {
  useGetCurrentEpoch,
  useGetEpochLeaderboard,
  useListEpochs,
  getGetEpochLeaderboardQueryKey,
} from '@workspace/api-client-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMe } from '@/hooks/use-me';
import { formatPoints, formatNumber, CATEGORY_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Radio, Trophy, Activity } from 'lucide-react';

const CATEGORIES = [
  'impressions',
  'likes',
  'replies',
  'reposts',
  'bookmarks',
  'follower_growth',
] as const;

export default function LeaderboardsPage() {
  const { user } = useMe();
  const { data: allEpochs } = useListEpochs();
  const { data: currentEpoch } = useGetCurrentEpoch();
  const [epochId, setEpochId] = useState<string | null>(null);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('impressions');

  // Only show epochs a visitor can meaningfully read: the live one and any
  // fully finalized ones. "review"/"scoring" are transient settlement states
  // (an epoch can sit in review pending fraud checks) and clutter the picker
  // with entries that have no stable, final data yet.
  const epochs = allEpochs?.filter((e) => e.status === 'running' || e.status === 'finalized');

  const activeEpochId = epochId ?? currentEpoch?.id ?? epochs?.[0]?.id ?? null;
  const activeEpoch = epochs?.find((e) => e.id === activeEpochId);

  const { data: leaderboard, isLoading } = useGetEpochLeaderboard(
    activeEpochId ?? '',
    category,
    {
      query: {
        queryKey: getGetEpochLeaderboardQueryKey(activeEpochId ?? '', category),
        enabled: !!activeEpochId,
      },
    },
  );

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between stagger-1">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Leaderboards</h1>
          <p className="text-sm font-mono text-muted-foreground mt-1">Live point distributions across categories</p>
        </div>
        {epochs && epochs.length > 0 && (
          <div className="relative">
            <select
              className="appearance-none rounded-md border border-card-border bg-card px-4 py-2 pr-10 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors cursor-pointer"
              value={activeEpochId ?? ''}
              onChange={(e) => setEpochId(e.target.value)}
              data-testid="select-epoch"
            >
              {epochs.map((e) => (
                <option key={e.id} value={e.id}>
                  Epoch #{e.number} {e.status === 'running' ? '[LIVE]' : `[${e.status.toUpperCase()}]`}
                </option>
              ))}
            </select>
            <Activity className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          </div>
        )}
      </div>

      <div className="stagger-2">
        <Tabs value={category} onValueChange={(v) => setCategory(v as typeof category)}>
          <TabsList className="flex-wrap bg-card border border-card-border p-1">
            {CATEGORIES.map((c) => (
              <TabsTrigger 
                key={c} 
                value={c} 
                data-testid={`tab-category-${c}`}
                className="font-mono text-xs uppercase data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
              >
                {CATEGORY_LABELS[c]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="flex items-center gap-2 stagger-2">
        {leaderboard?.live ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary shadow-[0_0_10px_rgba(255,87,34,0.1)]">
            <Radio className="h-3 w-3 animate-pulse" />
            <span>LIVE SCORING</span>
          </div>
        ) : (
          activeEpoch && (
            <div className="inline-flex items-center gap-2 rounded-full border border-muted-foreground/30 bg-muted-foreground/10 px-3 py-1 text-xs font-mono text-muted-foreground">
              <span>FROZEN · EPOCH {activeEpoch.status.toUpperCase()}</span>
            </div>
          )
        )}
      </div>

      <div className="fintech-card overflow-hidden stagger-3">
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-card-border bg-card/50 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="px-6 py-3 font-medium">Rank</th>
              <th className="px-6 py-3 font-medium">Handle</th>
              <th className="px-6 py-3 font-medium text-right">Raw Volume</th>
              <th className="px-6 py-3 font-medium text-right">
                {leaderboard?.live ? 'Yield (pending)' : 'Yield (pts)'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {isLoading && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground font-mono text-xs animate-pulse">
                  Fetching ledger data...
                </td>
              </tr>
            )}
            {!isLoading && !leaderboard?.entries?.length && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <Trophy className="h-6 w-6 text-muted-foreground/50" />
                    <span className="font-mono text-xs">No active volume yet</span>
                  </div>
                </td>
              </tr>
            )}
            {leaderboard?.entries?.map((entry) => (
              <tr
                key={entry.userId}
                className={cn(
                  'transition-colors hover:bg-card-border/50 group',
                  entry.xHandle === user?.xHandle ? 'bg-primary/5' : 'bg-transparent',
                )}
                data-testid={`row-leaderboard-${entry.rank}`}
              >
                <td className="px-6 py-4">
                  <span className={cn(
                    "inline-flex h-6 min-w-[24px] items-center justify-center rounded bg-background font-mono text-xs border",
                    entry.rank <= 3 ? "border-primary/50 text-primary shadow-[0_0_10px_rgba(255,87,34,0.1)]" : "border-card-border text-muted-foreground"
                  )}>
                    {entry.rank}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "font-mono text-sm",
                    entry.xHandle === user?.xHandle ? "text-primary font-bold" : "text-foreground"
                  )}>
                    @{entry.xHandle}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-mono text-muted-foreground group-hover:text-foreground transition-colors">
                  {formatNumber(entry.rawValue)}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className={cn(
                      "font-mono font-medium",
                      entry.xHandle === user?.xHandle ? "text-primary" : "text-foreground"
                    )}>
                      {leaderboard?.live ? '—' : formatPoints(entry.pointsAllocated)}
                    </span>
                    {entry.capped && (
                      <span className="inline-block rounded border border-primary/30 bg-primary/10 px-1 py-0.5 text-[8px] font-bold text-primary">
                        CAP
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}