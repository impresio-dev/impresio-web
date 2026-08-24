import { useGetPostPreview } from '@workspace/api-client-react';
import { Heart, MessageCircle, Repeat2, Loader2 } from 'lucide-react';
import { formatNumber } from '@/lib/format';

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

/** Renders a live preview of a registered X post: text, author, media, and
 * engagement counts, styled to resemble the real X (Twitter) post card. */
export function PostPreviewCard({ postId }: { postId: string }) {
  const { data: preview, isLoading, isError } = useGetPostPreview(postId);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground bg-background/50 rounded px-3 py-2 border border-border">
        <Loader2 className="h-3 w-3 animate-spin" />
        Loading post preview...
      </div>
    );
  }

  if (isError || !preview) {
    return (
      <div className="text-xs font-mono text-muted-foreground bg-background/50 rounded px-3 py-2 border border-border">
        Preview unavailable: the post may be private, deleted, or not yet indexed.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-background overflow-hidden">
      <div className="p-3">
        <div className="flex items-start gap-2.5">
          {preview.authorAvatarUrl ? (
            <img
              src={preview.authorAvatarUrl}
              alt={`@${preview.authorHandle}`}
              className="h-10 w-10 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center font-mono text-xs font-bold text-primary shrink-0">
              {preview.authorHandle.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-sm">
              <span className="font-semibold text-foreground truncate">{preview.authorName || preview.authorHandle}</span>
              <span className="text-muted-foreground truncate">@{preview.authorHandle}</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{timeAgo(preview.createdAt)}</span>
            </div>
            <p className="mt-0.5 text-sm text-foreground whitespace-pre-wrap break-words">{preview.text}</p>
          </div>
        </div>

        {preview.mediaUrls.length > 0 && (
          <div className={`mt-3 grid gap-1 rounded-xl overflow-hidden border border-border ${preview.mediaUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {preview.mediaUrls.slice(0, 4).map((url, i) => (
              <img key={i} src={url} alt="" className="w-full h-full max-h-72 object-cover" />
            ))}
          </div>
        )}

        <div className="mt-3 flex items-center gap-6 text-muted-foreground">
          <div className="flex items-center gap-1.5 text-xs">
            <MessageCircle className="h-3.5 w-3.5" />
            {formatNumber(preview.replies)}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <Repeat2 className="h-3.5 w-3.5" />
            {formatNumber(preview.reposts)}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <Heart className="h-3.5 w-3.5" />
            {formatNumber(preview.likes)}
          </div>
        </div>
      </div>
    </div>
  );
}
