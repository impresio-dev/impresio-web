import { useListMyPosts, useGetCurrentPool, getListMyPostsQueryKey, getGetCurrentPoolQueryKey } from '@workspace/api-client-react';
import { useMe } from '@/hooks/use-me';
import { PostSubmitDialog } from '@/components/post-submit-dialog';
import { PostPreviewCard } from '@/components/post-preview-card';
import { MonetizedBadge } from '@/components/monetized-badge';
import { formatDate, formatNumber } from '@/lib/format';
import { FileText, ArrowUpRight, Activity } from 'lucide-react';
import { Link } from 'wouter';
import { cn } from '@/lib/utils';

const STATUS_STYLE: Record<string, string> = {
  active: 'text-primary border-primary/30 bg-primary/10',
  disqualified: 'text-destructive border-destructive/30 bg-destructive/10',
  deleted_upstream: 'text-muted-foreground border-muted-foreground/30 bg-muted-foreground/10',
};

export default function PostsPage() {
  const { isAuthed, isLoading: meLoading } = useMe();
  const { data: posts, isLoading } = useListMyPosts(undefined, {
    query: {
      queryKey: getListMyPostsQueryKey(undefined),
      enabled: isAuthed,
      // Keep impressions / monetized status live without a manual refresh.
      refetchInterval: 15000,
    },
  });
  const { data: pool } = useGetCurrentPool({
    query: { queryKey: getGetCurrentPoolQueryKey(), refetchInterval: 10000 },
  });
  const minImpressionsToQualify = pool?.minImpressionsToQualify ?? 0;

  if (meLoading) return null;
  if (!isAuthed) {
    return (
      <div className="flex h-full flex-col items-center justify-center space-y-4 p-8 text-center stagger-1">
        <Activity className="h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">Terminal access requires authentication.</p>
        <Link href="/" className="text-primary hover:underline font-medium">Return to Gateway</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between stagger-1">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Registered Posts</h1>
          <p className="text-sm font-mono text-muted-foreground mt-1 max-w-xl">
            Tracked X posts and their associated metadata snapshots. A post shows a <span className="text-emerald-400 font-bold">Monetized</span> badge
            once it clears the minimum-impressions bar. From that point it's earning points toward $IMPRO token redemption.
          </p>
        </div>
        <PostSubmitDialog />
      </div>

      <div className="fintech-card overflow-hidden stagger-2">
        <div className="divide-y divide-card-border">
          {isLoading && (
            <div className="px-6 py-12 text-center text-muted-foreground font-mono text-xs animate-pulse">
              Fetching registered posts...
            </div>
          )}
          {!isLoading && !posts?.length && (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-muted-foreground/30 bg-muted-foreground/10 text-muted-foreground">
                <FileText className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-foreground">No posts registered</p>
              <p className="text-xs text-muted-foreground mt-1">Submit a post to begin tracking.</p>
            </div>
          )}
          {posts?.map((post) => (
            <div key={post.id} className="group px-6 py-5 transition-colors hover:bg-card-border/50" data-testid={`row-post-${post.id}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 font-mono text-sm text-foreground hover:text-primary transition-colors"
                  >
                    {post.url}
                    <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                  <p className="mt-1 text-xs font-mono text-muted-foreground">
                    Initialized {formatDate(post.postCreatedAt)}
                    {post.disqualifyReason && ` // ERROR: ${post.disqualifyReason}`}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <div className={cn(
                    "inline-flex items-center justify-center rounded border px-2 py-1 text-[10px] font-bold uppercase tracking-wider font-mono",
                    STATUS_STYLE[post.status] ?? ''
                  )}>
                    {post.status.replace('_', ' ')}
                  </div>
                  {post.status === 'active' && (
                    <MonetizedBadge
                      impressions={post.latestSnapshot?.impressions ?? 0}
                      threshold={minImpressionsToQualify}
                    />
                  )}
                </div>
              </div>

              {post.latestSnapshot ? (
                <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2 border-t border-dashed border-card-border pt-4">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">Impressions</span>
                    <span className="font-mono text-foreground font-medium">{formatNumber(post.latestSnapshot.impressions ?? 0)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">Likes</span>
                    <span className="font-mono text-foreground font-medium">{formatNumber(post.latestSnapshot.likes ?? 0)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">Replies</span>
                    <span className="font-mono text-foreground font-medium">{formatNumber(post.latestSnapshot.replies ?? 0)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">Reposts</span>
                    <span className="font-mono text-foreground font-medium">{formatNumber(post.latestSnapshot.reposts ?? 0)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">Bookmarks</span>
                    <span className="font-mono text-foreground font-medium">{formatNumber(post.latestSnapshot.bookmarks ?? 0)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">Followers</span>
                    <span className="font-mono text-foreground font-medium">{formatNumber(post.latestSnapshot.followerCount ?? 0)}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 border-t border-dashed border-card-border pt-4">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground bg-background/50 rounded px-2 py-1 border border-border">
                    <Activity className="h-3 w-3 animate-spin" />
                    Awaiting first snapshot
                  </div>
                </div>
              )}

              <div className="mt-4">
                <PostPreviewCard postId={post.id} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}