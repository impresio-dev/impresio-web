import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { encodeFunctionData, parseAbi, parseUnits, formatUnits, type Hex } from 'viem';
import {
  useMe,
} from '@/hooks/use-me';
import {
  useGetCampaignConfig,
  getGetCampaignConfigQueryKey,
  useListMyCampaigns,
  getListMyCampaignsQueryKey,
  useCreateCampaign,
  useGetCampaign,
  getGetCampaignQueryKey,
  useConfirmCampaignFunding,
  useAddCampaignRecipient,
  useRemoveCampaignRecipient,
  useReleaseCampaignPayout,
  useCloseCampaign,
  useConfirmCampaignWithdraw,
  useListCampaignFailures,
  getListCampaignFailuresQueryKey,
  useSearchPosts,
  getSearchPostsQueryKey,
  type Campaign,
  type ApiError,
  type ErrorResponse,
} from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  Megaphone,
  Plus,
  Loader2,
  AlertCircle,
  Wallet,
  Coins,
  Users,
  Lock,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Link, useSearch } from 'wouter';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

const ERC20_ABI = parseAbi([
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
]);
const ESCROW_ABI = parseAbi([
  'function fundCampaign(uint256 campaignId, uint256 amount)',
  'function withdrawRemainder(uint256 campaignId)',
]);

const STATUS_STYLE: Record<string, string> = {
  pending_funding: 'text-muted-foreground border-muted-foreground/30 bg-muted-foreground/10',
  active: 'text-primary border-primary/30 bg-primary/10',
  closed: 'text-destructive border-destructive/30 bg-destructive/10',
};

function errorMessage(err: unknown, fallback: string): string {
  const apiErr = err as ApiError<ErrorResponse>;
  return apiErr?.data?.error?.message ?? (err instanceof Error ? err.message : fallback);
}

async function sendTx(to: string, data: Hex, from: string): Promise<Hex> {
  if (!window.ethereum) throw new Error('No wallet extension detected.');
  const hash = (await window.ethereum.request({
    method: 'eth_sendTransaction',
    params: [{ to, data, from }],
  })) as Hex;
  return hash;
}

function CreateCampaignDialog() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const createCampaign = useCreateCampaign({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMyCampaignsQueryKey() });
        setOpen(false);
        setTitle('');
        setDescription('');
        setError(null);
      },
      onError: (err) => setError(errorMessage(err, 'Could not create campaign.')),
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="font-mono uppercase tracking-wider text-xs" data-testid="button-new-campaign">
          <Plus className="mr-2 h-4 w-4" /> New Campaign
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Boost & KOL Campaign</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. $IMPRO CA Shilling Round 1"
              data-testid="input-campaign-title"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Description (optional)</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What should recipients post about, and how much you plan to pay per post."
              data-testid="input-campaign-description"
            />
          </div>
          {error && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-mono text-destructive">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}
          <Button
            className="w-full font-mono uppercase tracking-wider text-xs"
            disabled={createCampaign.isPending || title.trim().length < 3}
            onClick={() => createCampaign.mutate({ data: { title: title.trim(), description: description.trim() || undefined } })}
            data-testid="button-submit-campaign"
          >
            {createCampaign.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Campaign
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FundCampaignCard({
  campaign,
  walletAddress,
  tokenAddress,
  escrowAddress,
  tokenDecimals,
}: {
  campaign: Campaign;
  walletAddress: string;
  tokenAddress: string;
  escrowAddress: string;
  tokenDecimals: number;
}) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmFunding = useConfirmCampaignFunding({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(String(campaign.id)) });
        queryClient.invalidateQueries({ queryKey: getListMyCampaignsQueryKey() });
      },
      onError: (err) => setError(errorMessage(err, 'Could not verify funding.')),
    },
  });

  async function handleFund() {
    setError(null);
    const amountNum = Number(amount);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setError('Enter a valid $IMPRO amount.');
      return;
    }
    setPending(true);
    try {
      const amountWei = parseUnits(amount, tokenDecimals);

      const approveData = encodeFunctionData({
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [escrowAddress as Hex, amountWei],
      });
      await sendTx(tokenAddress, approveData, walletAddress);

      const fundData = encodeFunctionData({
        abi: ESCROW_ABI,
        functionName: 'fundCampaign',
        args: [BigInt(campaign.id), amountWei],
      });
      const txHash = await sendTx(escrowAddress, fundData, walletAddress);

      await confirmFunding.mutateAsync({ id: String(campaign.id), data: { txHash } });
      setAmount('');
    } catch (err) {
      setError(errorMessage(err, 'Funding transaction failed.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fintech-card p-5 space-y-3 border-primary/20">
      <div className="flex items-center gap-2">
        <Coins className="h-4 w-4 text-primary" />
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono">
          Fund Campaign (real $IMPRO)
        </span>
      </div>
      <p className="text-xs font-mono text-muted-foreground">
        Two wallet prompts: approve the escrow contract, then deposit. Funds are held on-chain and only released to
        recipients you assign below.
      </p>
      <div className="flex gap-2">
        <Input
          type="number"
          min="0"
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount in $IMPRO"
          data-testid="input-fund-amount"
        />
        <Button onClick={handleFund} disabled={pending} className="font-mono uppercase text-xs shrink-0" data-testid="button-fund-campaign">
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Fund
        </Button>
      </div>
      {error && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-mono text-destructive">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}

function AddRecipientForm({ campaignId, remaining }: { campaignId: number; remaining: number }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedPost, setSelectedPost] = useState<{ id: string; xHandle: string; url: string } | null>(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data: searchResults, isFetching: isSearching } = useSearchPosts(
    { q: debouncedSearch || undefined },
    { query: { queryKey: getSearchPostsQueryKey({ q: debouncedSearch || undefined }), enabled: open } },
  );
  const results = searchResults?.items ?? [];

  const addRecipient = useAddCampaignRecipient({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(String(campaignId)) });
        setSelectedPost(null);
        setSearch('');
        setAmount('');
        setError(null);
      },
      onError: (err) => setError(errorMessage(err, 'Could not add recipient.')),
    },
  });

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="flex-1 h-9 justify-start font-mono text-xs font-normal"
              data-testid="button-recipient-post-search"
            >
              {selectedPost ? (
                <span className="truncate">
                  @{selectedPost.xHandle} &middot; {selectedPost.url}
                </span>
              ) : (
                <span className="text-muted-foreground">Search by @handle or post URL...</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
            <Command shouldFilter={false}>
              <CommandInput
                placeholder="Search by @handle or post URL..."
                value={search}
                onValueChange={setSearch}
                data-testid="input-recipient-post-search"
              />
              <CommandList>
                {isSearching && (
                  <div className="flex items-center justify-center py-4 text-xs font-mono text-muted-foreground">
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                    Searching...
                  </div>
                )}
                {!isSearching && <CommandEmpty className="py-4 text-center text-xs font-mono text-muted-foreground">No eligible posts found.</CommandEmpty>}
                <CommandGroup>
                  {results.map((p) => (
                    <CommandItem
                      key={p.id}
                      value={p.id}
                      onSelect={() => {
                        if (!p.eligibleRecipient) return;
                        setSelectedPost({ id: p.id, xHandle: p.xHandle, url: p.url });
                        setOpen(false);
                      }}
                      disabled={!p.eligibleRecipient}
                      className="font-mono text-xs flex-col items-start gap-0.5"
                      data-testid={`option-recipient-post-${p.id}`}
                    >
                      <span className={!p.eligibleRecipient ? 'text-muted-foreground line-through' : undefined}>
                        @{p.xHandle} &middot; {p.url}
                      </span>
                      {!p.eligibleRecipient && p.ineligibleReason && (
                        <span className="flex items-center gap-1 text-[10px] text-destructive normal-case">
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          {p.ineligibleReason}
                        </span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <Input
          type="number"
          min="0"
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
          className="sm:w-32"
          data-testid="input-recipient-amount"
        />
        <Button
          disabled={addRecipient.isPending || !selectedPost || Number(amount) <= 0}
          onClick={() =>
            selectedPost &&
            addRecipient.mutate({ id: String(campaignId), data: { registeredPostId: selectedPost.id, amount: Number(amount) } })
          }
          className="font-mono uppercase text-xs shrink-0"
          data-testid="button-add-recipient"
        >
          {addRecipient.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Assign
        </Button>
      </div>
      <p className="text-[10px] font-mono text-muted-foreground">
        {formatUnits2(remaining)} $IMPRO unallocated. Only accounts past probation with a clean fraud history can be assigned.
      </p>
      {error && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-mono text-destructive">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}

function formatUnits2(n: number): string {
  return Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 4 }) : '0';
}

function CampaignDetail({ campaignId, walletAddress, tokenAddress, escrowAddress, tokenDecimals }: {
  campaignId: number;
  walletAddress: string | null;
  tokenAddress: string | null;
  escrowAddress: string | null;
  tokenDecimals: number | null;
}) {
  const queryClient = useQueryClient();
  const { data: campaign, isLoading } = useGetCampaign(String(campaignId), {
    query: { queryKey: getGetCampaignQueryKey(String(campaignId)), refetchInterval: 10000 },
  });
  const { data: failures } = useListCampaignFailures(String(campaignId), {
    query: { queryKey: getListCampaignFailuresQueryKey(String(campaignId)), refetchInterval: 10000 },
  });
  const [actionError, setActionError] = useState<string | null>(null);
  const [withdrawPending, setWithdrawPending] = useState(false);

  const removeRecipient = useRemoveCampaignRecipient({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(String(campaignId)) }),
      onError: (err) => setActionError(errorMessage(err, 'Could not remove recipient.')),
    },
  });
  const releasePayout = useReleaseCampaignPayout({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(String(campaignId)) });
        queryClient.invalidateQueries({ queryKey: getListMyCampaignsQueryKey() });
      },
      onError: (err) => setActionError(errorMessage(err, 'Release failed.')),
    },
  });
  const closeCampaign = useCloseCampaign({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(String(campaignId)) });
        queryClient.invalidateQueries({ queryKey: getListMyCampaignsQueryKey() });
      },
      onError: (err) => setActionError(errorMessage(err, 'Close failed.')),
    },
  });
  const confirmWithdraw = useConfirmCampaignWithdraw({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(String(campaignId)) });
      },
      onError: (err) => setActionError(errorMessage(err, 'Withdraw verification failed.')),
    },
  });

  async function handleWithdraw() {
    setActionError(null);
    if (!walletAddress || !escrowAddress) return;
    setWithdrawPending(true);
    try {
      const data = encodeFunctionData({ abi: ESCROW_ABI, functionName: 'withdrawRemainder', args: [BigInt(campaignId)] });
      const txHash = await sendTx(escrowAddress, data, walletAddress);
      await confirmWithdraw.mutateAsync({ id: String(campaignId), data: { txHash } });
    } catch (err) {
      setActionError(errorMessage(err, 'Withdraw transaction failed.'));
    } finally {
      setWithdrawPending(false);
    }
  }

  if (isLoading || !campaign) {
    return <div className="p-6 text-center font-mono text-xs text-muted-foreground animate-pulse">Loading campaign...</div>;
  }

  const remaining = Number(campaign.budgetRemaining);

  return (
    <div className="space-y-4">
      {actionError && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-mono text-destructive">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {actionError}
        </div>
      )}

      {campaign.status === 'pending_funding' && walletAddress && tokenAddress && escrowAddress && tokenDecimals !== null && (
        <FundCampaignCard
          campaign={campaign}
          walletAddress={walletAddress}
          tokenAddress={tokenAddress}
          escrowAddress={escrowAddress}
          tokenDecimals={tokenDecimals}
        />
      )}
      {campaign.status === 'pending_funding' && !walletAddress && (
        <div className="fintech-card p-4 flex items-center gap-3 border-destructive/20 bg-destructive/5">
          <Wallet className="h-4 w-4 text-destructive shrink-0" />
          <p className="text-xs font-mono text-muted-foreground">
            Bind a wallet on the <Link href="/wallet" className="text-primary hover:underline">Wallet page</Link> before funding.
          </p>
        </div>
      )}

      {campaign.status === 'active' && (
        <div className="fintech-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono">Assign Recipients</span>
          </div>
          <AddRecipientForm campaignId={campaign.id} remaining={remaining} />
        </div>
      )}

      <div className="fintech-card overflow-hidden">
        <div className="p-3 border-b border-card-border bg-black/40 flex items-center justify-between">
          <span className="text-[10px] font-bold text-foreground uppercase tracking-widest font-mono">Recipients</span>
          {campaign.status === 'active' && (
            <Button
              size="sm"
              variant="outline"
              className="font-mono uppercase text-[10px] h-7"
              onClick={() => closeCampaign.mutate({ id: String(campaign.id) })}
              disabled={closeCampaign.isPending}
              data-testid="button-close-campaign"
            >
              {closeCampaign.isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
              <Lock className="mr-1 h-3 w-3" /> Close Campaign
            </Button>
          )}
        </div>
        <div className="divide-y divide-card-border">
          {campaign.recipients.length === 0 && (
            <div className="p-6 text-center text-xs font-mono text-muted-foreground">No recipients assigned yet.</div>
          )}
          {campaign.recipients.map((r) => (
            <div key={r.id} className="px-4 py-3 flex items-center justify-between gap-3" data-testid={`row-recipient-${r.id}`}>
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-sm text-foreground truncate">@{r.xHandle ?? 'unknown'}</span>
                {r.postUrl && (
                  <a href={r.postUrl} target="_blank" rel="noreferrer" className="text-[10px] font-mono text-muted-foreground hover:text-primary truncate flex items-center gap-1">
                    {r.postUrl} <ArrowUpRight className="h-2.5 w-2.5" />
                  </a>
                )}
                {r.failureReason && <span className="text-[10px] font-mono text-destructive">{r.failureReason}</span>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-xs text-foreground font-bold">{r.amount} $IMPRO</span>
                {r.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      className="h-7 font-mono uppercase text-[10px]"
                      onClick={() => releasePayout.mutate({ id: String(campaign.id), recipientId: r.id })}
                      disabled={releasePayout.isPending}
                      data-testid={`button-release-${r.id}`}
                    >
                      Release
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 font-mono uppercase text-[10px] text-destructive"
                      onClick={() => removeRecipient.mutate({ id: String(campaign.id), recipientId: r.id })}
                      disabled={removeRecipient.isPending}
                      data-testid={`button-remove-${r.id}`}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                    </Button>
                  </>
                )}
                {r.status === 'paid' && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-primary uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                  </span>
                )}
                {r.status === 'failed' && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-destructive uppercase">
                    <XCircle className="h-3.5 w-3.5" /> Failed
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {failures && failures.length > 0 && (
        <div className="fintech-card border-card-border overflow-hidden" data-testid="section-failure-history">
          <div className="px-4 py-3 border-b border-card-border bg-muted/10">
            <h3 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Failure history</h3>
          </div>
          <div className="divide-y divide-card-border">
            {failures.map((f) => (
              <div key={f.id} className="px-4 py-3 flex items-start justify-between gap-3" data-testid={`row-failure-${f.id}`}>
                <div className="flex flex-col min-w-0">
                  <span className="font-mono text-xs text-destructive">
                    {f.kind === 'release' ? `Release to @${f.recipientXHandle ?? 'unknown'}` : 'Campaign close'} failed
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground break-words">{f.reason}</span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground shrink-0">{formatDate(f.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {campaign.autoResolveReason === 'inactivity_timeout' && (
        <div className="fintech-card p-4 flex items-start gap-3 border-amber-500/30 bg-amber-500/5" data-testid="banner-auto-resolved">
          <AlertCircle className="mt-0.5 h-4 w-4 text-amber-500 shrink-0" />
          <p className="text-xs font-mono text-muted-foreground">
            This campaign sat funded and inactive for too long, so it was automatically closed
            {campaign.autoResolveRefundTxHash
              ? ` and its unspent remainder (${formatUnits2(Number(campaign.autoResolveRefundAmount ?? '0'))} $IMPRO) was refunded on-chain to your funding wallet`
              : ''}
            {campaign.autoResolvedAt ? ` on ${formatDate(campaign.autoResolvedAt)}` : ''}. No withdrawal is needed.
          </p>
        </div>
      )}
      {campaign.status === 'closed' && !campaign.withdrawnAt && campaign.autoResolveReason !== 'inactivity_timeout' && (
        <div className="fintech-card p-5 flex items-center justify-between gap-3">
          <p className="text-xs font-mono text-muted-foreground">
            Campaign closed. Withdraw the unspent remainder ({formatUnits2(remaining)} $IMPRO) back to your wallet.
          </p>
          <Button onClick={handleWithdraw} disabled={withdrawPending || !walletAddress} className="font-mono uppercase text-xs shrink-0" data-testid="button-withdraw-remainder">
            {withdrawPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Withdraw
          </Button>
        </div>
      )}
      {campaign.withdrawnAt && (
        <p className="text-[10px] font-mono text-muted-foreground text-center">Remainder withdrawn {formatDate(campaign.withdrawnAt)}.</p>
      )}
    </div>
  );
}

export default function BoostPage() {
  const { user, isAuthed, isLoading: meLoading } = useMe();
  const { data: escrowConfig } = useGetCampaignConfig({ query: { queryKey: getGetCampaignConfigQueryKey() } });
  const { data: campaignList, isLoading } = useListMyCampaigns({
    query: { queryKey: getListMyCampaignsQueryKey(), enabled: isAuthed },
  });
  const search = useSearch();
  const deepLinkedId = (() => {
    const raw = new URLSearchParams(search).get('campaignId');
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) ? parsed : null;
  })();
  const [selectedId, setSelectedId] = useState<number | null>(deepLinkedId);

  if (meLoading) return null;
  if (!isAuthed) {
    return (
      <div className="flex h-full flex-col items-center justify-center space-y-4 p-8 text-center stagger-1">
        <Megaphone className="h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">Terminal access requires authentication.</p>
        <Link href="/" className="text-primary hover:underline font-medium">Return to Gateway</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between stagger-1">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight flex items-center gap-2">
            <Megaphone className="h-7 w-7 text-primary" /> Boost & KOL Campaigns
          </h1>
          <p className="text-sm font-mono text-muted-foreground mt-1 max-w-xl">
            Fund a campaign with real $IMPRO in an on-chain escrow, then manually assign payouts to eligible posts.
            Every release is a real on-chain transfer, and every payout shows up publicly on the Pool page.
          </p>
        </div>
        <CreateCampaignDialog />
      </div>

      {escrowConfig && !escrowConfig.configured && (
        <div className="fintech-card p-4 flex items-center gap-3 border-destructive/20 bg-destructive/5 stagger-2">
          <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
          <p className="text-xs font-mono text-muted-foreground">
            The campaign escrow contract has not been deployed yet. You can create a campaign draft now, but funding will be unavailable until it's live.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 stagger-2">
        <div className="lg:col-span-4 fintech-card overflow-hidden">
          <div className="p-3 border-b border-card-border bg-black/40">
            <span className="text-[10px] font-bold text-foreground uppercase tracking-widest font-mono">My Campaigns</span>
          </div>
          <div className="divide-y divide-card-border max-h-[520px] overflow-y-auto">
            {isLoading && <div className="p-6 text-center font-mono text-xs text-muted-foreground animate-pulse">Loading...</div>}
            {!isLoading && !campaignList?.length && (
              <div className="p-6 text-center font-mono text-xs text-muted-foreground">No campaigns yet. Create one to get started.</div>
            )}
            {campaignList?.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={cn(
                  'w-full text-left px-4 py-3 transition-colors hover:bg-card-border/50',
                  selectedId === c.id && 'bg-card-border/50',
                )}
                data-testid={`row-campaign-${c.id}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm text-foreground truncate">{c.title}</span>
                  <span className={cn('inline-flex items-center rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase font-mono shrink-0', STATUS_STYLE[c.status])}>
                    {c.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                  {c.budgetSpent}/{c.budgetTotal} $IMPRO spent
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8">
          {selectedId ? (
            <CampaignDetail
              campaignId={selectedId}
              walletAddress={user?.walletAddress ?? null}
              tokenAddress={escrowConfig?.tokenAddress ?? null}
              escrowAddress={escrowConfig?.escrowAddress ?? null}
              tokenDecimals={escrowConfig?.tokenDecimals ?? null}
            />
          ) : (
            <div className="fintech-card p-12 text-center font-mono text-xs text-muted-foreground uppercase tracking-widest">
              Select a campaign to manage funding and recipients
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
