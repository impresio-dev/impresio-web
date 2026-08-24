import { MarketingLayout } from '@/components/marketing-layout';

export default function DocsPage() {
  return (
    <MarketingLayout>
      <div className="glass-panel rounded-[2rem] p-10 md:p-16 relative overflow-hidden text-foreground">
        
        <div className="mb-16 border-b border-white/10 pb-8">
          <p className="font-mono text-primary text-xs uppercase tracking-widest mb-4">Reference Guide</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight">Documentation</h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-3xl leading-relaxed">
            Technical specifications, operational mechanics, and integration guides for the Impresio terminal.
          </p>
        </div>

        <div className="space-y-16 prose prose-invert prose-headings:font-display prose-headings:font-medium prose-a:text-primary max-w-none">
          
          <section>
            <h2 className="text-3xl text-foreground">Authentication & Connection</h2>
            <p className="text-muted-foreground leading-loose">
              Access to the Impresio terminal requires OAuth authentication via X (Twitter). The protocol indexes your historical trust score and follower metrics to determine your initial system clearance.
              <br/>
              <em>Note: When the deployment is running in demo mode, a persona selector on the gateway lets you explore the terminal with simulated identities instead of a real OAuth handshake.</em>
            </p>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">Asset Registration</h2>
            <div className="text-muted-foreground leading-loose">
              <p>To begin accumulating points, you must manually register your assets (X posts) via the dashboard.</p>
              <p className="mt-4"><strong>Requirements:</strong></p>
              <ul className="list-disc pl-6 space-y-2 mt-4">
                <li>The post must be authored by the connected account.</li>
                <li>The post must have been published after the current Epoch started.</li>
                <li>Your account must not have exceeded the active Epoch's registration quota (default: 7 posts).</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">Scoring Mechanics</h2>
            <div className="text-muted-foreground leading-loose">
              <p>Registered assets are evaluated across six concurrent leaderboards. The protocol takes periodic snapshots of your asset's metadata and calculates yield based on your rank relative to all other participants.</p>
              <p className="mt-4"><strong>The Six Vectors:</strong></p>
              <ul className="list-disc pl-6 space-y-2 mt-4">
                <li><strong>Impressions:</strong> Total reach and view count.</li>
                <li><strong>Likes:</strong> Direct positive sentiment.</li>
                <li><strong>Replies:</strong> Conversational engagement and debate.</li>
                <li><strong>Reposts:</strong> Virality and network amplification.</li>
                <li><strong>Bookmarks:</strong> Long-term content retention and value.</li>
                <li><strong>Follower Growth:</strong> Delta in audience size during the Epoch.</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">Epoch Settlement</h2>
            <p className="text-muted-foreground leading-loose">
              When the countdown reaches zero, the Epoch engine transitions from <code>RUNNING</code> to <code>SCORING</code>, and finally to <code>FINALIZED</code>.
              During finalization, the protocol calculates your total yield across all six categories, applies any necessary probation caps, and writes a reward row to your ledger. These points enter a mandatory quarantine period before clearing to your final balance.
            </p>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">Wallet Binding</h2>
            <p className="text-muted-foreground leading-loose">
              To participate in on-chain anchoring, you must bind an EVM-compatible wallet. Navigate to the Wallet panel and initiate the bonding process. You will be prompted to sign a standard SIWE message proving control of the address. Modifying this bond later triggers a strict 7-day security lock.
            </p>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">Ledger Integrity</h2>
            <p className="text-muted-foreground leading-loose">
              If an administrative correction is required, or if fraud is confirmed during the quarantine window, the protocol does not delete history. Instead, a <code>correction</code> or <code>fraud_reversal</code> row is appended to the ledger. This maintains the unbroken hash-chain, ensuring all state changes are permanently verifiable.
            </p>
          </section>

          <section className="border-t border-white/10 pt-16">
            <h2 className="text-3xl text-foreground mb-8">Frequently Asked Questions</h2>
            
            <div className="space-y-8">
              <div>
                <h4 className="text-xl text-foreground font-medium mb-2">What happens if my account is flagged?</h4>
                <p className="text-muted-foreground">If heuristic analysis detects anomalous engagement, a flag is raised for admin review. Pending points associated with the flagged asset will remain quarantined. If confirmed, a reversal row is written to your ledger.</p>
              </div>
              
              <div>
                <h4 className="text-xl text-foreground font-medium mb-2">Why was my post rejected during registration?</h4>
                <p className="text-muted-foreground">The engine rejects posts that are older than the current Epoch, authored by a different account, or submitted after your Epoch quota is exhausted. Check the error code in the terminal UI for specifics.</p>
              </div>

              <div>
                <h4 className="text-xl text-foreground font-medium mb-2">How often does on-chain anchoring happen?</h4>
                <p className="text-muted-foreground">The master ledger hash is submitted to the Robinhood Chain network on a periodic cron schedule (typically daily, or at the exact moment of Epoch finalization). You can monitor the latest transaction hash in the Ledger panel.</p>
              </div>
            </div>
          </section>

        </div>
      </div>
    </MarketingLayout>
  );
}