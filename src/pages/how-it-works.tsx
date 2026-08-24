import { MarketingLayout } from '@/components/marketing-layout';
import { Square } from 'lucide-react';

export default function HowItWorksPage() {
  return (
    <MarketingLayout>
      <div className="glass-panel rounded-[2rem] p-10 md:p-16 relative overflow-hidden text-foreground">
        
        <div className="mb-16 border-b border-white/10 pb-8">
          <p className="font-mono text-primary text-xs uppercase tracking-widest mb-4">Quick Start</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight">Onboarding Guide</h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-3xl leading-relaxed">
            From connection to on-chain settlement: learn how to navigate the Impresio terminal in six steps.
          </p>
        </div>

        <div className="space-y-12">
          
          <Step 
            num="01"
            title="Connect Your Social Identity"
            desc="Authenticate with your X account through the gateway. Impresio indexes your account history and follower metrics to establish your initial trust tier."
          />

          <Step 
            num="02"
            title="Register an Asset"
            desc="Navigate to the Dashboard. Enter the URL of an X post you've published since the current Epoch began. The indexer will verify ownership and begin tracking."
          />

          <Step 
            num="03"
            title="Track Your Performance"
            desc="Open the Leaderboards panel. The system continuously polls X to update your rank across Impressions, Likes, Replies, Reposts, Bookmarks, and Follower Growth."
          />

          <Step 
            num="04"
            title="Analyze the Epoch Pool"
            desc="Monitor the current Epoch's remaining time and total points pool. Your final yield is determined by your overall leaderboard positioning when the clock hits zero."
          />

          <Step 
            num="05"
            title="Claim Your Allocation"
            desc="At Epoch finalization, points are deposited into your Ledger. They initially enter a 'Quarantine' state for fraud review before clearing to your Final Balance."
          />

          <Step 
            num="06"
            title="Secure On-Chain Provenance"
            desc="Access the Wallet panel. Use your EVM wallet extension to sign a SIWE message, securely binding your Web3 address to your Web2 identity to enable on-chain anchoring."
          />

        </div>
      </div>
    </MarketingLayout>
  );
}

function Step({ num, title, desc }: { num: string, title: string, desc: string }) {
  return (
    <div className="flex flex-col md:flex-row gap-6 md:gap-10 border border-white/5 bg-black/40 p-8 rounded-2xl">
      <div className="shrink-0 flex items-center justify-center w-16 h-16 rounded-xl bg-primary/10 border border-primary/20 text-primary font-display text-2xl font-bold">
        {num}
      </div>
      <div>
        <h3 className="font-display text-2xl font-medium mb-3 text-foreground">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}