import { useMe } from '@/hooks/use-me';
import { WalletBindCard } from '@/components/wallet-bind-card';
import { Wallet, Activity } from 'lucide-react';
import { Link } from 'wouter';

export default function WalletPage() {
  const { user, isAuthed, isLoading } = useMe();

  if (isLoading) return null;
  if (!isAuthed || !user) {
    return (
      <div className="flex h-full flex-col items-center justify-center space-y-4 p-8 text-center stagger-1">
        <Activity className="h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">Terminal access requires authentication.</p>
        <Link href="/" className="text-primary hover:underline font-medium">Return to Gateway</Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-8 pb-10 pt-4">
      <div className="flex flex-col gap-4 text-center items-center stagger-1">
        <div className="glowing-icon-badge !w-12 !h-12 !rounded-xl mb-2">
          <Wallet className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Identity Binding</h1>
          <p className="text-sm font-mono text-muted-foreground mt-2 leading-relaxed">
            Attach an Ethereum wallet to your social identity. Uses SIWE signature to ensure dual-control of both the X account and the EVM address. Required for settlement.
          </p>
        </div>
      </div>
      
      <div className="stagger-2">
        <WalletBindCard user={user} />
      </div>
    </div>
  );
}