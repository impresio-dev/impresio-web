import { useState } from 'react';
import { useGetMyLedger, useGetLatestAnchor, getGetMyLedgerQueryKey } from '@workspace/api-client-react';
import { useMe } from '@/hooks/use-me';
import { QuarantineBadge } from '@/components/quarantine-badge';
import { formatPoints, formatDateTime, truncateAddress, getChainTxExplorerUrl } from '@/lib/format';
import { Coins, Link2, Activity, ArrowRightLeft, ShieldAlert, ExternalLink, Copy, Check } from 'lucide-react';
import { Link } from 'wouter';
import { cn } from '@/lib/utils';

function TxHashLink({ chainId, txHash }: { chainId: number; txHash: string }) {
  const [copied, setCopied] = useState(false);
  const explorerUrl = getChainTxExplorerUrl(chainId, txHash);

  if (explorerUrl) {
    return (
      <a
        href={explorerUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={`View ${txHash} on the block explorer`}
        data-testid="link-anchor-tx-explorer"
        className="text-primary flex items-center gap-1 hover:underline"
      >
        <ArrowRightLeft className="h-3 w-3" /> Tx Confirmed <ExternalLink className="h-3 w-3" />
      </a>
    );
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(txHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={txHash}
      data-testid="button-copy-anchor-tx"
      className="text-primary flex items-center gap-1 hover:underline"
    >
      <ArrowRightLeft className="h-3 w-3" /> Tx Confirmed
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}

const KIND_LABEL: Record<string, string> = {
  epoch_reward: 'Epoch reward',
  correction: 'Admin correction',
  fraud_reversal: 'Fraud reversal',
  finalization_marker: 'Finalization marker',
};

export default function PointsPage() {
  const { isAuthed, isLoading: meLoading } = useMe();
  const { data: ledger, isLoading } = useGetMyLedger({
    query: { queryKey: getGetMyLedgerQueryKey(), enabled: isAuthed },
  });
  const { data: anchors } = useGetLatestAnchor();
  const anchor = anchors?.[0];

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
      <div className="stagger-1">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Ledger & Settlement</h1>
        <p className="text-sm font-mono text-muted-foreground mt-1 max-w-2xl">
          Append-only, hash-chained transaction log. Periodically anchored on-chain for tamper-evidence.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger-2">
        <div className="fintech-card p-6">
          <div className="flex items-center justify-between mb-4 border-b border-dashed border-card-border pb-4">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Finalized Balance</span>
            <Coins className="h-4 w-4 text-primary" />
          </div>
          <p className="font-mono text-4xl font-semibold tracking-tight text-foreground">
            {formatPoints(ledger?.finalBalance ?? 0)}
          </p>
        </div>
        
        <div className="fintech-card p-6">
          <div className="flex items-center justify-between mb-4 border-b border-dashed border-card-border pb-4">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Pending Quarantine</span>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="font-mono text-4xl font-semibold tracking-tight text-muted-foreground">
            {formatPoints(ledger?.pendingBalance ?? 0)}
          </p>
        </div>

        {anchor && (
          <div className="fintech-card p-6 sm:col-span-2 lg:col-span-1" data-testid="card-latest-anchor">
            <div className="flex items-center justify-between mb-4 border-b border-dashed border-card-border pb-4">
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1.5"><Link2 className="h-3 w-3" /> Chain Anchor</span>
            </div>
            <p className="text-[11px] text-muted-foreground/80 mb-3 leading-snug">
              A tamper-evidence checkpoint: this ledger is periodically hashed and that hash is
              written on-chain to Robinhood Chain, so the history above can never be silently altered.
            </p>
            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground shrink-0">Ledger hash (SHA-256):</span>
                <span className="text-foreground truncate" title={anchor.rootHash}>{truncateAddress(anchor.rootHash)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Network:</span>
                <span className="text-foreground">Robinhood Chain (id {anchor.chainId})</span>
              </div>
              <div className="flex justify-between items-center border-t border-dashed border-card-border pt-2 mt-2">
                <span className="text-muted-foreground">Status:</span>
                {anchor.txHash ? (
                  <TxHashLink chainId={anchor.chainId} txHash={anchor.txHash} />
                ) : (
                  <span className="text-muted-foreground/50 animate-pulse">Pending Tx</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="fintech-card overflow-hidden stagger-3">
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-card-border bg-card/50 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="px-6 py-3 font-medium">Timestamp</th>
              <th className="px-6 py-3 font-medium">Type</th>
              <th className="px-6 py-3 font-medium hidden md:table-cell">Provenance</th>
              <th className="px-6 py-3 font-medium text-right">Amount</th>
              <th className="px-6 py-3 font-medium text-right">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {isLoading && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground font-mono text-xs animate-pulse">
                  Querying immutable ledger...
                </td>
              </tr>
            )}
            {!isLoading && !ledger?.rows?.length && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <Activity className="h-6 w-6 text-muted-foreground/50" />
                    <span className="font-mono text-xs">No transaction history</span>
                  </div>
                </td>
              </tr>
            )}
            {ledger?.rows?.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-card-border/50 group" data-testid={`row-ledger-${row.id}`}>
                <td className="px-6 py-4 font-mono text-xs text-muted-foreground whitespace-nowrap group-hover:text-foreground transition-colors">
                  {formatDateTime(row.createdAt)}
                </td>
                <td className="px-6 py-4 font-mono text-xs">
                  <span className="text-foreground">{KIND_LABEL[row.kind] ?? row.kind}</span>
                </td>
                <td className="px-6 py-4 font-mono text-[10px] text-muted-foreground hidden md:table-cell">
                  <div className="flex flex-col">
                    {row.epochId && <span>EPOCH: {row.epochId.slice(0, 8)}</span>}
                    {row.memo && <span className="truncate max-w-[200px]">MEMO: {row.memo}</span>}
                    {!row.epochId && !row.memo && <span>N/A</span>}
                  </div>
                </td>
                <td className={cn(
                  "px-6 py-4 text-right font-mono font-medium",
                  Number(row.amount) < 0 ? 'text-destructive' : 'text-primary'
                )}>
                  {Number(row.amount) > 0 ? '+' : ''}
                  {formatPoints(row.amount)}
                </td>
                <td className="px-6 py-4 text-right">
                  {row.status === 'reversed' ? (
                    <span className="inline-flex items-center gap-1 rounded border border-destructive/30 bg-destructive/10 px-2 py-1 text-[10px] font-bold text-destructive font-mono uppercase">
                      <ShieldAlert className="h-3 w-3" /> Reversed
                    </span>
                  ) : (
                    <QuarantineBadge status={row.status === 'final' ? 'final' : 'pending'} />
                  )}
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