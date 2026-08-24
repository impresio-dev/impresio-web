import {
  useGetCurrentEpoch,
  useGetMyLedger,
  useListMyPosts,
  useGetActivityFeed,
  useListNotifications,
  useGetCurrentPool,
  useGetLivePosts,
  useGetCurrentEpochEstimate,
  getGetMyLedgerQueryKey,
  getListMyPostsQueryKey,
  getGetActivityFeedQueryKey,
  getListNotificationsQueryKey,
  getGetCurrentPoolQueryKey,
  getGetLivePostsQueryKey,
  getGetCurrentEpochEstimateQueryKey,
  type ActivityItem
} from '@workspace/api-client-react';
import { useMe } from '@/hooks/use-me';
import { PostSubmitDialog } from '@/components/post-submit-dialog';
import { PostPreviewCard } from '@/components/post-preview-card';
import { ProbationBanner } from '@/components/probation-banner';
import { MonetizedBadge } from '@/components/monetized-badge';
import { formatCountdown, formatPoints, formatDate, formatTime, formatNumber, CATEGORY_LABELS } from '@/lib/format';
import { 
  Coins, Clock, FileText, Activity, 
  Target, Radio, Bell, ExternalLink, ShieldAlert, RefreshCw, Link2
} from 'lucide-react';
import { Link } from 'wouter';

const MAX_POSTS_PER_EPOCH = 7; // mirrors default admin config

function truncateUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//, '');
}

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

export default function DashboardPage() {
  const { user, isAuthed, isLoading: meLoading } = useMe();
  const { data: epoch } = useGetCurrentEpoch();
  const { data: ledger } = useGetMyLedger({
    query: { queryKey: getGetMyLedgerQueryKey(), enabled: isAuthed },
  });
  const { data: posts } = useListMyPosts(
    epoch ? { epochId: epoch.id } : undefined,
    {
      query: {
        queryKey: getListMyPostsQueryKey(epoch ? { epochId: epoch.id } : undefined),
        enabled: isAuthed && !!epoch,
        // Keep impressions / monetized status live without a manual refresh.
        // The backend snapshot worker itself only pulls fresh X data every
        // 15 min, so polling faster than that would not surface anything new.
        refetchInterval: 15000,
      },
    },
  );
  
  const { data: activityFeed } = useGetActivityFeed(undefined, {
    query: { queryKey: getGetActivityFeedQueryKey(undefined), enabled: isAuthed, refetchInterval: 15000 }
  });

  const { data: pool } = useGetCurrentPool({
    query: { queryKey: getGetCurrentPoolQueryKey(), refetchInterval: 10000 },
  });
  const minImpressionsToQualify = pool?.minImpressionsToQualify ?? 0;

  const { data: notifications } = useListNotifications({
    query: { queryKey: getListNotificationsQueryKey(), enabled: isAuthed, refetchInterval: 30000 }
  });

  const { data: liveposts } = useGetLivePosts({
    query: { queryKey: getGetLivePostsQueryKey(), refetchInterval: 15000 },
  });
  const liveItems = (liveposts?.items ?? []).filter((p) => p.status === 'active').slice(0, 6);

  const { data: estimate } = useGetCurrentEpochEstimate({
    query: {
      queryKey: getGetCurrentEpochEstimateQueryKey(),
      enabled: isAuthed && epoch?.status === 'running',
      refetchInterval: 15000,
    },
  });

  if (meLoading) return null;

  if (!isAuthed || !user) {
    return (
      <div className="flex h-[calc(100vh-10rem)] flex-col items-center justify-center space-y-4 p-8 text-center stagger-1 glass-panel rounded-xl">
        <ShieldAlert className="h-12 w-12 text-primary/50" />
        <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Terminal access requires authentication.</p>
        <Link href="/" className="text-primary hover:underline font-mono text-xs uppercase font-bold tracking-wider">Return to Gateway</Link>
      </div>
    );
  }

  const quotaLeft = posts ? Math.max(0, MAX_POSTS_PER_EPOCH - posts.length) : undefined;
  const onProbation = user.probationUntil && new Date(user.probationUntil).getTime() > Date.now();

  return (
    <div className="min-h-[calc(100vh-8rem)] pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT RAIL: COMMAND MODULES */}
        <div className="lg:col-span-3 flex flex-col gap-6 stagger-1">
          {/* IDENT */}
          <div className="fintech-card p-4 relative overflow-hidden bg-gradient-to-br from-card to-background border-card-border">
            <div className="absolute top-0 right-0 p-2 opacity-[0.03] pointer-events-none">
               <ShieldAlert className="h-24 w-24" />
            </div>
            <div className="flex items-center gap-3 mb-1">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={`@${user.xHandle}`}
                  className="h-11 w-11 rounded-full object-cover border border-primary/30 shadow-[0_0_12px_rgba(255,87,34,0.15)]"
                  data-testid="img-profile-avatar"
                />
              ) : (
                <div className="h-11 w-11 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center font-mono text-sm font-bold text-primary">
                  {user.xHandle.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="font-display text-base font-bold tracking-tight text-foreground uppercase truncate">Your Profile</h1>
                <a
                  href={`https://x.com/${user.xHandle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-primary/80 hover:text-primary transition-colors truncate block"
                >
                  @{user.xHandle}
                </a>
              </div>
            </div>
            <div className="space-y-1 mt-4">
              <div className="flex justify-between items-center font-mono text-xs pt-0.5">
                <span className="text-[10px] text-muted-foreground tracking-widest">TRUST RATING</span>
                <span className={user.trustScore >= 80 ? "text-green-500 font-bold" : "text-primary font-bold"}>{user.trustScore}%</span>
              </div>
            </div>
          </div>

          {onProbation && user.probationUntil && (
            <ProbationBanner
              probationUntil={user.probationUntil}
              capPct={pool?.probationEarnCapPct ?? 15}
              trustScore={user.trustScore}
            />
          )}

          {/* BALANCES */}
          <div className="fintech-card p-0 flex flex-col divide-y divide-card-border">
            <div className="p-4 bg-black/20" data-testid="card-final-balance">
              <div className="flex items-center gap-2 mb-2">
                <Coins className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono">Cleared Balance</span>
              </div>
              <p className="font-mono text-2xl font-bold text-foreground tracking-tight">
                {formatPoints(ledger?.finalBalance ?? 0)}
              </p>
            </div>
            <div className="p-4 bg-muted/5" data-testid="card-pending-balance">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono">Quarantined</span>
              </div>
              <p className="font-mono text-xl font-bold text-muted-foreground tracking-tight">
                {formatPoints(ledger?.pendingBalance ?? 0)}
              </p>
            </div>
            {epoch?.status === 'running' && (
              <div className="p-4 bg-primary/5 border-t border-dashed border-card-border" data-testid="card-estimated-balance">
                <div className="flex items-center gap-2 mb-2">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
                  </span>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest font-mono">Estimated (Live)</span>
                </div>
                <p className="font-mono text-xl font-bold text-primary tracking-tight">
                  {formatPoints(estimate?.estimatedPoints ?? 0)}
                  {estimate?.capped && (
                    <span className="ml-2 align-middle text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Capped</span>
                  )}
                </p>
                <p className="mt-1.5 text-[10px] leading-relaxed text-muted-foreground/70 font-mono">
                  Live preview based on current standing in Epoch #{epoch.number} — not final. It moves as engagement and other participants change, and becomes a real, quarantined balance only once the epoch settles.
                </p>
              </div>
            )}
          </div>

          {/* EPOCH ENGINE */}
          <div className="fintech-card p-4" data-testid="card-current-epoch">
             <div className="flex items-center justify-between mb-4">
               <div className="flex items-center gap-2">
                 <Activity className="h-4 w-4 text-primary" />
                 <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono">Current Epoch</span>
               </div>
               {epoch?.status === 'running' && (
                 <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(255,87,34,0.8)]"></span>
               )}
             </div>
             {epoch ? (
               <div className="space-y-2.5 font-mono text-xs">
                 <div className="flex justify-between items-center border-b border-dashed border-card-border pb-2">
                   <span className="text-[10px] text-muted-foreground tracking-widest">ID</span>
                   <span className="text-foreground font-bold">#{epoch.number}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-dashed border-card-border pb-2">
                   <span className="text-[10px] text-muted-foreground tracking-widest">STATUS</span>
                   <span className="text-primary font-bold uppercase tracking-wider">{epoch.status}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-dashed border-card-border pb-2">
                   <span className="text-[10px] text-muted-foreground tracking-widest">POOL</span>
                   <span className="text-foreground">{formatPoints(epoch.pointsPoolTotal)}</span>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-[10px] text-muted-foreground tracking-widest">ENDS IN</span>
                   <span className="text-foreground">{formatCountdown(epoch.endsAt)}</span>
                 </div>
               </div>
             ) : (
               <div className="py-6 text-center font-mono text-xs text-muted-foreground uppercase tracking-widest border border-dashed border-card-border rounded">
                 System Idle
               </div>
             )}
          </div>

          {/* SYSTEM ALERTS */}
          <div className="fintech-card flex flex-col h-48 border-card-border">
            <div className="p-3 border-b border-card-border flex items-center gap-2 bg-muted/10">
              <Bell className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono">Notifications</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {notifications && notifications.length > 0 ? (
                notifications.map(n => (
                  <div key={n.id} className="text-xs font-mono border-l-2 border-primary/40 pl-2 bg-gradient-to-r from-primary/5 to-transparent py-1 rounded-r">
                    <span className="text-[9px] text-primary block mb-0.5 tracking-widest">{formatDate(n.createdAt)}</span>
                    <span className="text-foreground/90 block leading-tight font-bold">{n.title}</span>
                    <span className="text-muted-foreground block leading-relaxed mt-0.5 text-[10px] normal-case">{n.body}</span>
                    {n.link && (
                      <Link href={n.link} className="text-primary hover:underline text-[10px] normal-case mt-1 inline-block">
                        View details &rarr;
                      </Link>
                    )}
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
                  No notifications yet
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CENTER FEED: ASSET TRACKING */}
        <div className="lg:col-span-6 flex flex-col gap-4 stagger-2">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <h2 className="font-display text-lg font-bold tracking-wider flex items-center gap-2 uppercase text-foreground">
              <Target className="h-5 w-5 text-primary" />
              Registered Posts
            </h2>
            <div className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              <span className="text-primary font-bold">{posts?.length || 0}</span> / {MAX_POSTS_PER_EPOCH} POSTS REGISTERED
            </div>
          </div>
          
          <div className="flex flex-col gap-4 max-h-[720px] overflow-y-auto pr-1">
            {posts?.length ? (
              posts.map((post) => (
                <div key={post.id} className="fintech-card group relative bg-card/80 hover:bg-card transition-colors" data-testid={`row-post-${post.id}`}>
                  {/* Status Indicator Strip */}
                  <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${post.status === 'active' ? 'bg-primary shadow-[0_0_10px_rgba(255,87,34,0.5)]' : 'bg-destructive shadow-[0_0_10px_rgba(255,0,0,0.5)]'}`} />
                  
                  <div className="p-4 pl-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-mono text-[10px] bg-muted/50 px-2 py-0.5 rounded text-muted-foreground uppercase tracking-widest border border-card-border">
                            POST #{post.id.slice(0,8)}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground tracking-widest">
                            {formatDate(post.postCreatedAt)}
                          </span>
                        </div>
                        <a
                          href={post.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-sm text-foreground/90 hover:text-primary transition-colors flex items-center gap-2 truncate font-medium"
                        >
                          <span className="truncate">{truncateUrl(post.url)}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-50 group-hover:opacity-100" />
                        </a>
                      </div>
                      
                      <div className="shrink-0 pt-1 sm:pt-0 flex flex-col items-end gap-1.5">
                        <span className={`inline-flex font-mono text-[10px] px-2 py-1 rounded-[3px] uppercase tracking-widest font-bold border ${post.status === 'active' ? 'border-primary/30 text-primary bg-primary/10 shadow-[0_0_10px_rgba(255,87,34,0.1)]' : 'border-destructive/30 text-destructive bg-destructive/10 shadow-[0_0_10px_rgba(255,0,0,0.1)]'}`}>
                          {post.status.replace('_', ' ')}
                        </span>
                        {post.status === 'active' && (
                          <MonetizedBadge
                            impressions={post.latestSnapshot?.impressions ?? 0}
                            threshold={minImpressionsToQualify}
                          />
                        )}
                      </div>
                    </div>
                    
                    {/* Snapshots Grid */}
                    <div className="bg-black/40 border border-card-border/60 rounded-md p-3">
                      {post.latestSnapshot ? (
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-y-4 gap-x-2">
                          <div className="flex flex-col">
                            <span className="font-mono text-[9px] text-muted-foreground/70 uppercase tracking-widest mb-1">IMPR</span>
                            <span className="font-mono text-[13px] font-bold text-foreground">{formatNumber(post.latestSnapshot.impressions ?? 0)}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="font-mono text-[9px] text-muted-foreground/70 uppercase tracking-widest mb-1">LIKE</span>
                            <span className="font-mono text-[13px] font-bold text-foreground">{formatNumber(post.latestSnapshot.likes ?? 0)}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="font-mono text-[9px] text-muted-foreground/70 uppercase tracking-widest mb-1">REP</span>
                            <span className="font-mono text-[13px] font-bold text-foreground">{formatNumber(post.latestSnapshot.reposts ?? 0)}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="font-mono text-[9px] text-muted-foreground/70 uppercase tracking-widest mb-1">REPL</span>
                            <span className="font-mono text-[13px] font-bold text-foreground">{formatNumber(post.latestSnapshot.replies ?? 0)}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="font-mono text-[9px] text-muted-foreground/70 uppercase tracking-widest mb-1">BMARK</span>
                            <span className="font-mono text-[13px] font-bold text-foreground">{formatNumber(post.latestSnapshot.bookmarks ?? 0)}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center py-3 text-[10px] font-mono text-primary/70 uppercase tracking-widest animate-pulse gap-2 bg-primary/5 rounded border border-primary/10">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Awaiting first snapshot...
                        </div>
                      )}
                    </div>
                    
                    {post.disqualifyReason && (
                      <div className="mt-3 font-mono text-[10px] text-destructive flex items-start gap-2 bg-destructive/5 p-2.5 rounded border border-destructive/10">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span className="uppercase leading-relaxed tracking-wider">{post.disqualifyReason}</span>
                      </div>
                    )}

                    <div className="mt-3">
                      <PostPreviewCard postId={post.id} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="fintech-card p-12 flex flex-col items-center justify-center text-center border-dashed border-card-border/80">
                <div className="mb-5 relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                  <FileText className="h-10 w-10 text-primary relative z-10" />
                </div>
                <h3 className="font-mono text-sm font-bold uppercase tracking-widest mb-2 text-foreground">No Posts Registered</h3>
                <p className="font-mono text-xs text-muted-foreground max-w-xs leading-relaxed">
                  Register an X post to start tracking its performance. You earn points based on impressions, likes, replies, reposts, and bookmarks.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT RAIL: LIVE INTEL & ACTIONS */}
        <div className="lg:col-span-3 flex flex-col gap-6 stagger-3">
          
          {/* ACTION PANEL */}
          <div className="fintech-card p-5 border-primary/30 bg-primary/5 shadow-[0_0_20px_rgba(255,87,34,0.05)] text-center relative overflow-hidden group">
             <div className="absolute inset-0 bg-grid-texture opacity-30 mix-blend-overlay" />
             <div className="relative z-10">
               <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-primary mb-1">Register a Post</h3>
               <p className="font-mono text-[9px] text-muted-foreground mb-4 tracking-widest">TRACK A NEW X POST TO EARN POINTS</p>
               <div className="[&>button]:w-full [&>button]:py-5 [&>button]:text-xs [&>button]:shadow-xl [&>button]:shadow-primary/20">
                 <PostSubmitDialog quotaLeft={quotaLeft} disabled={!epoch || epoch.status !== 'running'} />
               </div>
             </div>
          </div>

          {/* LIVE FEED */}
          <div className="fintech-card flex flex-col h-[400px] border-card-border">
            <div className="p-3 border-b border-card-border flex items-center justify-between bg-black/40">
              <div className="flex items-center gap-2">
                <Radio className="h-3.5 w-3.5 text-primary animate-pulse" />
                <span className="text-[10px] font-bold text-foreground uppercase tracking-widest font-mono">Activity Feed</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[9px] text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
                </span>
                LIVE
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-transparent to-black/20">
              {activityFeed?.items && activityFeed.items.length > 0 ? (
                activityFeed.items.map((item) => (
                  <div key={item.id} className="text-xs font-mono group">
                    <div className="flex items-center gap-2 mb-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                      <span className="text-[9px] text-primary tracking-widest">
                        {formatTime(item.occurredAt)}
                      </span>
                      <span className="h-[1px] flex-1 bg-card-border group-hover:bg-primary/30 transition-colors" />
                    </div>
                    <div className="pl-2 border-l border-card-border group-hover:border-primary/50 transition-colors uppercase leading-relaxed text-[11px] text-foreground/80">
                      {renderActivityText(item)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center flex-col gap-3 opacity-50">
                  <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
                  <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">Waiting for activity...</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* SITE-WIDE LIVE FEED */}
      <div className="mt-6 fintech-card p-0 flex flex-col border-card-border stagger-3">
        <div className="p-3 border-b border-card-border flex items-center justify-between bg-black/40">
          <div className="flex items-center gap-2">
            <Link2 className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-bold text-foreground uppercase tracking-widest font-mono">Live Monetized Posts, Site-Wide</span>
          </div>
          <Link
            href="/live"
            className="font-mono text-[9px] text-primary hover:underline uppercase tracking-widest font-bold"
            data-testid="link-view-full-live-feed"
          >
            View Full Feed →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y divide-card-border/60 sm:divide-y-0 lg:[&>*:not(:nth-child(3n+1))]:border-l lg:[&>*]:border-card-border/60">
          {liveItems.length > 0 ? (
            liveItems.map((p) => (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-primary/5 transition-colors group"
                data-testid={`row-live-post-${p.id}`}
              >
                {p.avatarUrl ? (
                  <img src={p.avatarUrl} alt={`@${p.xHandle}`} className="h-8 w-8 rounded-full object-cover border border-card-border shrink-0" />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-primary/10 border border-card-border flex items-center justify-center font-mono text-[9px] font-bold text-primary shrink-0">
                    {p.xHandle.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-[11px] font-bold text-foreground truncate">@{p.xHandle}</p>
                  <p className="font-mono text-[10px] text-muted-foreground truncate group-hover:text-foreground/80 transition-colors">
                    {truncateUrl(p.url)}
                  </p>
                </div>
                {p.latestSnapshot && (
                  <span className="font-mono text-[10px] text-primary font-bold shrink-0">
                    {formatNumber(p.latestSnapshot.impressions)}
                  </span>
                )}
                <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary shrink-0" />
              </a>
            ))
          ) : (
            <div className="col-span-full flex items-center justify-center py-8 font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
              No live posts yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
