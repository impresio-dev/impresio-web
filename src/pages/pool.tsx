import { useGetCurrentPool, getGetCurrentPoolQueryKey } from '@workspace/api-client-react';
import { formatPoints, formatCountdown, formatTime, formatDate, CATEGORY_LABELS } from '@/lib/format';
import { Coins, PieChart, Radio, ShieldCheck, Megaphone } from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  impressions: 'bg-primary',
  likes: 'bg-pink-500',
  replies: 'bg-blue-500',
  reposts: 'bg-green-500',
  bookmarks: 'bg-yellow-500',
  follower_growth: 'bg-purple-500',
};

export default function PoolPage() {
  const { data, isLoading } = useGetCurrentPool({
    query: { queryKey: getGetCurrentPoolQueryKey(), refetchInterval: 10000 },
  });

  return (
    <div className="min-h-[calc(100vh-8rem)] pb-10 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground uppercase flex items-center gap-2">
          <PieChart className="h-6 w-6 text-primary" />
          Points Pool
        </h1>
        <p className="font-mono text-xs text-muted-foreground max-w-2xl">
          Every epoch's pool is split across categories by fixed, published percentages: no discretionary payouts.
          This page updates live so anyone can verify how points are being distributed, in real time.
        </p>
      </div>

      {isLoading || !data ? (
        <div className="fintech-card p-12 text-center font-mono text-xs text-muted-foreground uppercase tracking-widest">
          Loading pool data...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="fintech-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Coins className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono">
                  {data.epoch ? `Epoch #${data.epoch.number} Pool` : 'Epoch Pool'}
                </span>
                {data.epoch?.status === 'running' && (
                  <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse ml-auto" />
                )}
              </div>
              <p className="font-mono text-3xl font-bold text-foreground tracking-tight">
                {formatPoints(data.poolTotal)}
              </p>
              {data.epoch && (
                <div className="mt-4 space-y-2 font-mono text-xs border-t border-dashed border-card-border pt-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground tracking-widest text-[10px]">STATUS</span>
                    <span className="text-primary font-bold uppercase">{data.epoch.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground tracking-widest text-[10px]">PARTICIPANTS</span>
                    <span className="text-foreground font-bold">{data.epoch.participantCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground tracking-widest text-[10px]">ENDS IN</span>
                    <span className="text-foreground font-bold">{formatCountdown(data.epoch.endsAt)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="fintech-card p-4 flex items-start gap-3 border-primary/20 bg-primary/5">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <p className="font-mono text-[11px] text-muted-foreground leading-relaxed">
                Posts need at least <span className="text-foreground font-bold">{formatPoints(data.minImpressionsToQualify)}</span> impressions
                by epoch end to qualify for a share of this pool.
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 fintech-card p-5">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono block mb-4">
              Category Split
            </span>
            <div className="space-y-4">
              {data.categories.map((c) => (
                <div key={c.category}>
                  <div className="flex justify-between font-mono text-xs mb-1.5">
                    <span className="text-foreground">{CATEGORY_LABELS[c.category] ?? c.category}</span>
                    <span className="text-muted-foreground">
                      {c.percentage}% &middot; <span className="text-primary font-bold">{formatPoints(c.amount)}</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-black/40 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${CATEGORY_COLORS[c.category] ?? 'bg-primary'}`}
                      style={{ width: `${Math.min(100, c.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 fintech-card flex flex-col h-[360px] border-card-border">
            <div className="p-3 border-b border-card-border flex items-center justify-between bg-black/40">
              <div className="flex items-center gap-2">
                <Radio className="h-3.5 w-3.5 text-primary animate-pulse" />
                <span className="text-[10px] font-bold text-foreground uppercase tracking-widest font-mono">Live Payouts</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[9px] text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                LIVE
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {data.recentPayouts.length > 0 ? (
                data.recentPayouts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between font-mono text-xs border-b border-dashed border-card-border/60 pb-2">
                    <div className="flex flex-col">
                      <span className="text-foreground/90">@{p.xHandle}</span>
                      <span className="text-[9px] text-muted-foreground">{formatTime(p.createdAt)}</span>
                    </div>
                    <span className={`font-bold ${Number(p.amount) < 0 ? 'text-destructive' : 'text-primary'}`}>
                      {Number(p.amount) > 0 ? '+' : ''}{formatPoints(p.amount)}
                      <span className="text-[9px] text-muted-foreground uppercase ml-1">{p.status}</span>
                    </span>
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
                  No payouts yet this epoch
                </div>
              )}
            </div>
          </div>

          {(data.recentCampaignPayouts?.length ?? 0) > 0 && (
            <div className="lg:col-span-12 fintech-card overflow-hidden border-card-border">
              <div className="p-3 border-b border-card-border flex items-center gap-2 bg-black/40">
                <Megaphone className="h-3.5 w-3.5 text-primary" />
                <span className="text-[10px] font-bold text-foreground uppercase tracking-widest font-mono">Boost & KOL Payouts</span>
              </div>
              <div className="divide-y divide-card-border">
                {data.recentCampaignPayouts!.map((p) => (
                  <div key={p.id} className="px-4 py-3 flex items-center justify-between gap-3 font-mono text-xs" data-testid={`row-campaign-payout-${p.id}`}>
                    <div className="flex flex-col min-w-0">
                      <span className="text-foreground/90">@{p.xHandle} &middot; <span className="text-muted-foreground">{p.campaignTitle}</span></span>
                      <span className="text-[9px] text-muted-foreground">{p.paidAt ? formatDate(p.paidAt) : ''}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-primary">+{formatPoints(p.amount)} $IMPRO</span>
                      {p.txHash && (
                        <span className="text-muted-foreground flex items-center gap-1" title={p.txHash}>
                          {p.txHash.slice(0, 6)}…{p.txHash.slice(-4)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
