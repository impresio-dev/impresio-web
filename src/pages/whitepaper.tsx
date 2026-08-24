import { MarketingLayout } from '@/components/marketing-layout';

export default function WhitepaperPage() {
  return (
    <MarketingLayout>
      <div className="glass-panel rounded-[2rem] p-10 md:p-16 relative overflow-hidden text-foreground">
        
        <div className="mb-16 border-b border-white/10 pb-8">
          <p className="font-mono text-primary text-xs uppercase tracking-widest mb-4">Official Documentation</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight">Protocol Whitepaper</h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-3xl leading-relaxed">
            Impresio is a decentralized SocialFi protocol engineered to measure, rank, and reward content creation with uncapped performance potential, secured by cryptographic proofs.
          </p>
        </div>

        <div className="space-y-16 prose prose-invert prose-headings:font-display prose-headings:font-medium prose-a:text-primary max-w-none">
          
          <section>
            <h2 className="text-3xl text-foreground">1. Executive Summary</h2>
            <p className="text-muted-foreground leading-loose">
              The attention economy currently isolates value capture within centralized platform silos. Impresio introduces a SocialFi points protocol that democratizes this value. By allowing X (Twitter) creators to register their posts, the protocol evaluates performance across six live leaderboard categories. Creators compete for a proportionate share of each epoch's points pool. Every interaction and reward distribution is transparently recorded on an append-only, hash-chained ledger, ensuring absolute fidelity of the reward state.
            </p>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">2. The Epoch Engine</h2>
            <p className="text-muted-foreground leading-loose">
              Value is distributed through discrete, time-bound intervals known as Epochs. At the commencement of an Epoch, a predefined points pool is allocated. During this period, the protocol's indexers capture metadata snapshots of registered assets (X posts) at regular intervals. 
              <br/><br/>
              Scoring is calculated dynamically based on relative performance rather than absolute metrics. This creates a zero-sum competitive environment where quality and viral reach directly dictate the yield percentage a creator secures from the total epoch pool. At Epoch completion, the state freezes, and the engine automatically calculates final distributions.
            </p>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">3. Cryptographic State & Settlement</h2>
            <p className="text-muted-foreground leading-loose">
              Trust in the protocol is maintained through an internal append-only ledger. Every points allocation, deduction, or administrative correction generates a new ledger row. Each row cryptographically references the hash of the preceding row, creating an unbroken chain of custody.
              <br/><br/>
              This hash-chained architecture guarantees tamper-evidence. Any retroactive modification to a historical row would invalidate all subsequent hashes, immediately alerting the network to state manipulation.
            </p>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">4. On-Chain Anchoring</h2>
            <p className="text-muted-foreground leading-loose">
              While the high-frequency scoring engine operates off-chain for scalability, security is enforced through periodic on-chain anchoring. The protocol periodically aggregates the latest ledger state and submits the root hash to the Robinhood Chain, a high-performance Arbitrum-based Layer 2 network.
              <br/><br/>
              This bridging mechanism allows users to mathematically verify that their internal ledger balances exactly match the immutable state committed to the blockchain, solving the transparency problem of traditional centralized reward systems.
            </p>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">5. Network Integrity & Fraud Prevention</h2>
            <p className="text-muted-foreground leading-loose">
              To protect the points pool from sybil attacks, botting, and engagement farming, Impresio employs a multi-layered defense mechanism.
              <br/><br/>
              New accounts or accounts exhibiting anomalous behavior are automatically placed into a <strong>Probation Protocol</strong>. During probation, maximum yield is strictly capped (e.g., 15% of standard rate). Furthermore, all rewards enter a mandatory <strong>Quarantine Window</strong> before finalization. If heuristic flags detect fraudulent engagement during this window, points are reversed and returned to the treasury, safeguarding the yields of legitimate creators.
            </p>
          </section>

          <section>
            <h2 className="text-3xl text-foreground">6. Identity Binding</h2>
            <p className="text-muted-foreground leading-loose">
              To participate in on-chain settlement, a Web2 identity must be inextricably linked to a Web3 identity. Impresio utilizes SIWE (Sign-In with Ethereum) to bind EVM wallets to verified X accounts.
              <br/><br/>
              The user's wallet signs a cryptographically secure message containing their X user ID and a single-use server nonce. This dual-control verification prevents unauthorized addresses from claiming a creator's points, establishing a secure bridge between social influence and on-chain equity.
            </p>
          </section>

        </div>
      </div>
    </MarketingLayout>
  );
}