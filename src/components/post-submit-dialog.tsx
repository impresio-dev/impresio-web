import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useRegisterPost,
  getListMyPostsQueryKey,
  getGetAdminOverviewQueryKey,
  type ErrorResponse,
} from '@workspace/api-client-react';
import { ApiError } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, Loader2, XCircle, FilePlus2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const ERROR_COPY: Record<string, string> = {
  NOT_YOUR_POST: "That post isn't authored by your synced X account: you can only register your own original posts. This is required so we can verify authentic engagement and keep the pool fraud-free.",
  TOO_OLD: 'That post is older than this epoch: only posts from the current epoch qualify.',
  QUOTA_EXCEEDED: "You've hit the max registered posts for this epoch.",
  DUPLICATE: 'That post is already registered.',
  NOT_FOUND: "We couldn't find that post (it may be deleted or private).",
  INVALID_URL: 'That link is not a valid X/Twitter post URL.',
  UNSUPPORTED_HOST: 'Only x.com/twitter.com links are accepted.',
  TRUST_TOO_LOW: 'Your trust score is too low to register posts right now.',
};

export function PostSubmitDialog({ quotaLeft, disabled }: { quotaLeft?: number; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<{ ok: true } | { ok: false; message: string } | null>(null);
  const queryClient = useQueryClient();

  const registerPost = useRegisterPost({
    mutation: {
      onSuccess: () => {
        setResult({ ok: true });
        queryClient.invalidateQueries({ queryKey: getListMyPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminOverviewQueryKey() });
      },
      onError: (err) => {
        const apiErr = err as ApiError<ErrorResponse>;
        const code = apiErr?.data?.error?.code;
        setResult({
          ok: false,
          message: (code && ERROR_COPY[code]) || apiErr?.data?.error?.message || 'Could not register that post.',
        });
      },
    },
  });

  function reset() {
    setUrl('');
    setResult(null);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button 
          disabled={disabled} 
          data-testid="button-register-post"
          className="font-mono uppercase tracking-wider text-xs gap-2 shadow-[0_0_15px_rgba(255,87,34,0.2)]"
        >
          <FilePlus2 className="h-4 w-4" />
          Register Post
        </Button>
      </DialogTrigger>
      <DialogContent className="border-card-border bg-card sm:max-w-md" data-testid="dialog-register-post">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <FilePlus2 className="h-5 w-5 text-primary" />
            Register a Post
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">
            Submit a permalink to a post from your own synced X account only. Reposting or claiming someone else's post is rejected automatically.
            {quotaLeft !== undefined ? ` [${quotaLeft} slots available]` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="post-url" className="font-mono text-[10px] tracking-wider uppercase text-muted-foreground">
              Target URL
            </Label>
            <Input
              id="post-url"
              placeholder="https://x.com/handle/status/..."
              className="font-mono text-foreground border-card-border bg-background focus-visible:ring-primary/50"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setResult(null);
              }}
              data-testid="input-post-url"
            />
          </div>

          {result?.ok === true && (
            <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="font-mono text-xs font-medium">Tracking initialized. Snapshots pending.</span>
            </div>
          )}
          {result?.ok === false && (
            <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <XCircle className="h-5 w-5 shrink-0" />
              <span className="font-mono text-xs font-medium">{result.message}</span>
            </div>
          )}
        </div>

        <DialogFooter>
          {result?.ok ? (
            <Button 
              onClick={() => setOpen(false)} 
              data-testid="button-close-dialog"
              className="font-mono uppercase tracking-wider text-xs"
            >
              Close
            </Button>
          ) : (
            <Button
              onClick={() => registerPost.mutate({ data: { url } })}
              disabled={!url.trim() || registerPost.isPending}
              data-testid="button-submit-post"
              className="font-mono uppercase tracking-wider text-xs"
            >
              {registerPost.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Initiate Tracking
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}