import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useGetWalletNonce,
  useGetWalletNetwork,
  useVerifyWallet,
  getGetMeQueryKey,
  type MeResponse,
  ApiError,
  type ErrorResponse,
} from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, Link as LinkIcon, ShieldCheck, Network } from 'lucide-react';
import { truncateAddress, formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

function buildSiweMessage(opts: {
  domain: string;
  address: string;
  chainId: number;
  nonce: string;
  xUserId: string;
}): string {
  const issuedAt = new Date().toISOString();
  return [
    `${opts.domain} wants you to sign in with your Ethereum account:`,
    opts.address,
    '',
    'Bind this wallet to your Impresio account to receive rewards.',
    '',
    `URI: https://${opts.domain}`,
    'Version: 1',
    `Chain ID: ${opts.chainId}`,
    `Nonce: ${opts.nonce}`,
    `Issued At: ${issuedAt}`,
    `Resources:`,
    `- x-user-id:${opts.xUserId}`,
  ].join('\n');
}

export function WalletBindCard({ user }: { user: MeResponse }) {
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { data: network } = useGetWalletNetwork();
  const getNonce = useGetWalletNonce();
  const verifyWallet = useVerifyWallet({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      },
      onError: (err) => {
        const apiErr = err as ApiError<ErrorResponse>;
        setError(apiErr?.data?.error?.message ?? 'Wallet verification failed.');
      },
    },
  });

  const cooldownActive = Boolean(
    user.walletBoundAt && new Date(user.walletBoundAt).getTime() > Date.now(),
  );

  async function handleBind() {
    setError(null);
    if (!window.ethereum) {
      setError('No wallet extension detected (e.g. MetaMask). Install one to bind a wallet.');
      return;
    }
    try {
      const accounts = (await window.ethereum.request({
        method: 'eth_requestAccounts',
      })) as string[];
      const address = accounts[0];
      if (!address) throw new Error('No account returned by wallet.');

      const { nonce, chainId, rpcUrl } = await getNonce.mutateAsync();
      if (!chainId) {
        throw new Error('Robinhood Chain is not configured on the server yet.');
      }

      // Ask the wallet to switch to Robinhood Chain before signing.
      const chainIdHex = `0x${chainId.toString(16)}`;
      const SWITCH_REJECTED = 4001;
      const CHAIN_NOT_ADDED = 4902;
      const SWITCH_PROMPT = 'You must switch to Robinhood Chain to bind your wallet. Please approve the network switch and try again.';

      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: chainIdHex }],
        });
      } catch (switchErr: unknown) {
        const errCode = (switchErr as { code?: number })?.code;

        if (errCode === SWITCH_REJECTED) {
          // User declined the network switch — do not proceed.
          throw new Error(SWITCH_PROMPT);
        }

        if (errCode === CHAIN_NOT_ADDED) {
          // Robinhood Chain is not yet registered in the wallet — add it first.
          if (!rpcUrl) {
            throw new Error('Robinhood Chain is not yet added to your wallet and no RPC URL is available to add it automatically. Please add the network manually and try again.');
          }
          try {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: chainIdHex,
                  chainName: 'Robinhood Chain',
                  rpcUrls: [rpcUrl],
                  nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                },
              ],
            });
          } catch (addErr: unknown) {
            const addErrCode = (addErr as { code?: number })?.code;
            // Translate a user rejection of the add-network prompt to a clear message.
            if (addErrCode === SWITCH_REJECTED) {
              throw new Error(SWITCH_PROMPT);
            }
            throw addErr;
          }

          // EIP-3085 does not guarantee the wallet selects the newly added chain,
          // so explicitly switch after a successful add.
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: chainIdHex }],
            });
          } catch (switchAfterAddErr: unknown) {
            const switchAfterAddCode = (switchAfterAddErr as { code?: number })?.code;
            if (switchAfterAddCode === SWITCH_REJECTED) {
              throw new Error(SWITCH_PROMPT);
            }
            throw switchAfterAddErr;
          }
        } else {
          // Any other switch error (e.g. authorization failure, invalid request) —
          // re-throw as-is; don't present an add-network prompt.
          throw switchErr;
        }
      }

      const message = buildSiweMessage({
        domain: window.location.host,
        address,
        chainId,
        nonce,
        xUserId: user.xUserId,
      });

      const signature = (await window.ethereum.request({
        method: 'personal_sign',
        params: [message, address],
      })) as string;

      await verifyWallet.mutateAsync({ data: { message, signature } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Wallet binding failed.');
    }
  }

  const pending = getNonce.isPending || verifyWallet.isPending;

  return (
    <div className="fintech-card p-6 relative overflow-hidden" data-testid="card-wallet-bind">
      {/* Decorative bg lines */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-[radial-gradient(circle_at_bottom_left,var(--tw-gradient-stops))] from-primary/10 to-transparent pointer-events-none" />

      <div className="space-y-6 relative z-10">
        
        {user.walletAddress ? (
          <div className="flex flex-col items-center text-center p-6 border border-primary/20 bg-primary/5 rounded-lg border-dashed">
            <div className="h-10 w-10 rounded-full bg-primary/20 text-primary flex items-center justify-center mb-3">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="font-mono text-xl font-medium text-foreground tracking-tight" data-testid="text-wallet-address">
              {truncateAddress(user.walletAddress)}
            </p>
            <p className="text-[10px] text-primary uppercase font-mono tracking-widest mt-2">Active Bond</p>
            {user.walletBoundAt && (
              <p className="text-xs text-muted-foreground mt-4 border-t border-card-border/50 pt-4 w-full">
                Secured {formatDate(user.walletBoundAt)}
                {cooldownActive ? <span className="block mt-1 text-destructive">Rebind locked by security protocol</span> : ''}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center text-center p-6 border border-card-border bg-background/50 rounded-lg border-dashed">
            <div className="h-10 w-10 rounded-full bg-muted-foreground/10 text-muted-foreground flex items-center justify-center mb-3">
              <LinkIcon className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">Awaiting Bond</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">Securely link an Ethereum address to receive protocol rewards.</p>
          </div>
        )}

        {network && (
          <div className="flex items-center justify-center gap-2 text-[11px] font-mono uppercase tracking-widest text-muted-foreground" data-testid="text-wallet-network">
            <Network className="h-3 w-3" />
            Network: <span className="text-foreground">{network.chainName}</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-mono text-destructive">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </div>
        )}

        <Button
          onClick={handleBind}
          disabled={pending || cooldownActive}
          className={cn(
            "w-full font-mono uppercase tracking-wider text-xs h-12 shadow-[0_0_15px_rgba(255,87,34,0.2)]",
            user.walletAddress ? "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-card-border" : ""
          )}
          data-testid="button-bind-wallet"
        >
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {user.walletAddress ? 'Break & Rebind (7d Lock)' : 'Initiate Bond'}
        </Button>
      </div>
    </div>
  );
}