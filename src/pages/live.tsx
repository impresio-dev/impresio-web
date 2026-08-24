import {
  useGetLivePosts,
  getGetLivePostsQueryKey,
  useGetActivityFeed,
  getGetActivityFeedQueryKey,
  useGetCurrentEpoch,
  useGetEpochLeaderboard,
  getGetEpochLeaderboardQueryKey,
  type ActivityItem,
} from '@workspace/api-client-react';
import { Link } from 'wouter';
import { MarketingLayout } from '@/components/marketing-layout';
import { formatPoints, formatNumber, formatTime, CATEGORY_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  Radio,
  ExternalLink,
  Activity,
  Link2,
  ShieldCheck,
  BadgeCheck,
  RefreshCw,
  Users,
  Zap,
  Trophy,
  Megaphone,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';

function renderActivityText(item: ActivityItem) {
  switch (item.kind) {
    case 'epoch_finalized':
      return <><span className="text-primary font-bold">EPOCH #{item.epochNumber}</span> FINALIZED</>;
    case 'reward':
      return <>REWARD: <span className="text-primary font-bold">{formatPoints(item.amount || 0)}</span> TO <span className="text-muted-foreground">@{item.xHandle}</span></>;
    case 'rank':
      return <><span className="text-muted-foreground">@{item.xHandle}</span> RANKED <span className="text-primary font-bold">#{item.rank}</span> ({CATEGORY_LABELS[item.category || ''] || item.category})</>;
    default:
      return <span>PROTOCOL EVENT</span>;
  }
}

function truncateUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//, '');
}

function StatTile({ icon: Icon, label, value }: { icon: typeof Radio; label: string; value: string }) {
  return (
    <div className="fintech-card flex items-center gap-3 px-4 py-3">
      <div className="glowing-icon-badge">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="font-mono text-sm sm:text-lg font-bold text-foreground leading-tight truncate">{value}</p>
      </div>
    </div>
  );
}

function PanelHeader({
  icon: Icon,
  title,
  live,
}: {
  icon: typeof Radio;
  title: string;
  live?: boolean;
}) {
  return (
    <div className="px-4 py-3.5 border-b border-card-border flex items-center justify-between bg-black/30 shrink-0">
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-bold text-foreground uppercase tracking-widest font-mono">{title}</span>
      </div>
      {live && (
        <div className="flex items-center gap-1.5 font-mono text-[9px] text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
          </span>
          LIVE
        </div>
      )}
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-2 py-12 text-center">
      <div className="h-8 w-8 rounded-full border border-dashed border-card-border flex items-center justify-center">
        <Radio className="h-3.5 w-3.5 text-muted-foreground/60" />
      </div>
      <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">{label}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-2 py-12">
      <RefreshCw className="h-4 w-4 animate-spin text-primary/70" />
      <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">Syncing...</span>
    </div>
  );
}

const BOOST_POINTS = [
  'Projects fund a campaign pool so real, verified posters earn extra on top of normal epoch rewards.',
  'Only accounts past probation with a clean fraud history are eligible, so payouts stay genuine.',
  'Every boosted payout will show up right here alongside live posts and leaderboard yield -- nothing hidden.',
];

export default function LiveFeedPage() {
  const { data: liveposts, isLoading: postsLoading } = useGetLivePosts({
    query: { queryKey: getGetLivePostsQueryKey(), refetchInterval: 10000 },
  });
  const { data: activity, isLoading: activityLoading } = useGetActivityFeed(undefined, {
    query: { queryKey: getGetActivityFeedQueryKey(undefined), refetchInterval: 15000 },
  });
  const { data: epoch } = useGetCurrentEpoch();
  const { data: leaderboard, isLoading: leaderboardLoading } = useGetEpochLeaderboard(
    epoch?.id ?? '',
    'impressions',
    {
      query: {
        queryKey: getGetEpochLeaderboardQueryKey(epoch?.id ?? '', 'impressions'),
        enabled: !!epoch?.id,
        refetchInterval: 15000,
      },
    },
  );
  const topEntries = (leaderboard?.entries ?? []).slice(0, 5);

  const items = liveposts?.items ?? [];
  const activeCount = items.filter((p) => p.status === 'active').length;
  const totalImpressions = items.reduce((sum, p) => sum + (p.latestSnapshot?.impressions ?? 0), 0);
  const uniqueCreators = new Set(items.map((p) => p.xHandle)).size;

  return (
    <MarketingLayout wide>
      <div className="glass-panel rounded-[2rem] p-8 md:p-14 relative overflow-hidden text-foreground">
        <div className="absolute inset-0 bg-grid-texture opacity-20 pointer-events-none" />

        <div className="relative z-10 mb-10 border-b border-white/10 pb-8">
          <p className="font-mono text-primary text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Public Ledger, Real-Time
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight">Live Feed</h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-3xl leading-relaxed">
            A public, real-time look at every post being monetized on Impresio right now, and every reward and rank
            event as it happens. Every link below is a verified, live X post from a real participant. Nothing here is simulated.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatTile icon={Link2} label="Live Posts" value={postsLoading ? '—' : String(activeCount)} />
          <StatTile icon={Users} label="Creators" value={postsLoading ? '—' : String(uniqueCreators)} />
          <StatTile icon={Zap} label="Impressions" value={postsLoading ? '—' : formatNumber(totalImpressions)} />
          <StatTile
            icon={Activity}
            label="Epoch"
            value={epoch ? `#${epoch.number} · ${epoch.status.toUpperCase()}` : '—'}
          />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 fintech-card p-0 flex flex-col h-[540px]">
            <PanelHeader icon={Link2} title="Live Monetized Posts" live />
            <div className="flex-1 overflow-y-auto divide-y divide-card-border/60">
              {postsLoading ? (
                <LoadingState />
              ) : items.length > 0 ? (
                items.map((p) => (
                  <a
                    key={p.id}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-primary/5 transition-colors group"
                  >
                    {p.avatarUrl ? (
                      <img src={p.avatarUrl} alt={`@${p.xHandle}`} className="h-9 w-9 rounded-full object-cover border border-card-border shrink-0" />
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-primary/10 border border-card-border flex items-center justify-center font-mono text-[10px] font-bold text-primary shrink-0">
                        {p.xHandle.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 font-mono text-xs mb-0.5">
                        <span className="text-foreground font-bold">@{p.xHandle}</span>
                        {p.epochNumber != null && (
                          <span className="text-[9px] text-muted-foreground uppercase tracking-wider">Epoch #{p.epochNumber}</span>
                        )}
                        <span
                          className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                            p.status === 'active'
                              ? 'text-primary border-primary/30 bg-primary/10'
                              : 'text-destructive border-destructive/30 bg-destructive/10'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="text-muted-foreground text-[11px] truncate group-hover:text-foreground transition-colors">
                        {truncateUrl(p.url)}
                      </p>
                    </div>
                    {p.latestSnapshot && (
                      <div className="hidden sm:flex flex-col items-end shrink-0 font-mono text-[10px] text-muted-foreground">
                        <span className="text-foreground font-bold">{formatNumber(p.latestSnapshot.impressions)}</span>
                        <span className="uppercase tracking-wider">Impr.</span>
                      </div>
                    )}
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary shrink-0" />
                  </a>
                ))
              ) : (
                <EmptyState label="No posts registered yet" />
              )}
            </div>
            <div className="px-4 py-3 border-t border-card-border bg-black/30 flex items-center gap-2 shrink-0">
              <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
              <p className="font-mono text-[10px] text-muted-foreground leading-relaxed">
                Every link opens the real post on X. Nothing here is simulated.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 fintech-card p-0 flex flex-col h-[540px]">
            <PanelHeader icon={Activity} title="All User Activity" />
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activityLoading ? (
                <LoadingState />
              ) : activity && activity.items.length > 0 ? (
                activity.items.map((item) => (
                  <div key={item.id} className="text-xs font-mono group">
                    <div className="flex items-center gap-2 mb-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                      <span className="text-[9px] text-primary tracking-widest">{formatTime(item.occurredAt)}</span>
                      <span className="h-[1px] flex-1 bg-card-border group-hover:bg-primary/30 transition-colors" />
                    </div>
                    <div className="pl-2 border-l border-card-border group-hover:border-primary/50 transition-colors uppercase leading-relaxed text-[11px] text-foreground/80">
                      {renderActivityText(item)}
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState label="No activity yet" />
              )}
            </div>
            <div className="px-4 py-3 border-t border-card-border bg-black/30 flex items-center gap-2 shrink-0">
              <BadgeCheck className="h-3.5 w-3.5 text-primary shrink-0" />
              <p className="font-mono text-[10px] text-muted-foreground leading-relaxed">
                Every event is a real reward, rank, or settlement on the protocol.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          <div className="lg:col-span-7 fintech-card p-0 flex flex-col h-[420px]">
            <PanelHeader icon={Trophy} title="Live Leaderboard · Impressions" live={leaderboard?.live} />
            <div className="flex-1 overflow-y-auto divide-y divide-card-border/60">
              {leaderboardLoading ? (
                <LoadingState />
              ) : topEntries.length > 0 ? (
                topEntries.map((entry) => (
                  <div key={entry.userId} className="flex items-center gap-3 px-4 py-3.5">
                    <span
                      className={cn(
                        'inline-flex h-6 min-w-[24px] items-center justify-center rounded bg-background font-mono text-xs border shrink-0',
                        entry.rank <= 3 ? 'border-primary/50 text-primary' : 'border-card-border text-muted-foreground',
                      )}
                    >
                      {entry.rank}
                    </span>
                    <span className="flex-1 min-w-0 font-mono text-xs font-bold text-foreground truncate">
                      @{entry.xHandle}
                    </span>
                    <div className="flex flex-col items-end shrink-0 font-mono text-[10px] text-muted-foreground">
                      <span className="text-primary font-bold text-xs">{formatPoints(entry.pointsAllocated)}</span>
                      <span className="uppercase tracking-wider">Yield</span>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState label="No active volume yet" />
              )}
            </div>
            <Link href="/leaderboards">
              <div className="px-4 py-3 border-t border-card-border bg-black/30 flex items-center justify-between gap-2 shrink-0 cursor-pointer hover:bg-primary/5 transition-colors group">
                <div className="flex items-center gap-2">
                  <Trophy className="h-3.5 w-3.5 text-primary shrink-0" />
                  <p className="font-mono text-[10px] text-muted-foreground leading-relaxed group-hover:text-foreground transition-colors">
                    View all categories & full rankings
                  </p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary shrink-0" />
              </div>
            </Link>
          </div>

          <div className="lg:col-span-5 fintech-card p-0 flex flex-col h-[420px]">
            <PanelHeader icon={Megaphone} title="Boosted Posts" />
            <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-full">
                <Sparkles className="h-3 w-3" />
                Coming Soon
              </span>
              <p className="font-mono text-[10px] text-muted-foreground leading-relaxed max-w-xs">
                Posts boosted by a project's KOL campaign will appear here in real time, right next to their normal
                epoch rewards.
              </p>
              <div className="text-left space-y-2 w-full max-w-xs">
                {BOOST_POINTS.map((p) => (
                  <div key={p} className="flex items-start gap-2 font-mono text-[10px] text-muted-foreground/90">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-primary shrink-0" />
                    <span className="leading-relaxed">{p}</span>
                  </div>
                ))}
              </div>
            </div>
            <Link href="/boost">
              <div className="px-4 py-3 border-t border-card-border bg-black/30 flex items-center justify-between gap-2 shrink-0 cursor-pointer hover:bg-primary/5 transition-colors group">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-3.5 w-3.5 text-primary shrink-0" />
                  <p className="font-mono text-[10px] text-muted-foreground leading-relaxed group-hover:text-foreground transition-colors">
                    Learn about Boost & KOL
                  </p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary shrink-0" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </MarketingLayout>
  );
}
