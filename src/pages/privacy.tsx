import { MarketingLayout } from '@/components/marketing-layout';

const LAST_UPDATED = 'August 17, 2026';

export default function PrivacyPage() {
  return (
    <MarketingLayout>
      <div className="glass-panel rounded-[2rem] p-10 md:p-16 relative overflow-hidden text-foreground">
        <div className="mb-16 border-b border-white/10 pb-8">
          <p className="font-mono text-primary text-xs uppercase tracking-widest mb-4">Legal</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight">Privacy Policy</h1>
          <p className="mt-6 text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
        </div>

        <div className="space-y-12 max-w-3xl">
          <Section title="1. Overview">
            <p>
              This Privacy Policy explains how Impresio Protocol ("Impresio", "we", "us") collects,
              uses, and shares information when you use our website and terminal interface
              (the "Service"). It applies to all visitors and connected users of the Service.
            </p>
          </Section>

          <Section title="2. Information We Collect">
            <p>When you connect your X account or wallet, we collect and store:</p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li>Basic profile information from X, such as your handle, display name, avatar, follower count, and account creation date.</li>
              <li>URLs of posts you register with the Service, along with public engagement metrics (impressions, likes, replies, reposts, bookmarks) that we retrieve to calculate points.</li>
              <li>Your connected EVM wallet address, if you choose to bind one via Sign-In with Ethereum (SIWE).</li>
              <li>Usage data such as pages visited, actions taken in the terminal, and device or browser information, used for analytics and abuse prevention.</li>
              <li>Session and authentication tokens necessary to keep you signed in securely.</li>
            </ul>
          </Section>

          <Section title="3. How We Use Information">
            <p>We use the information above to:</p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li>Operate core features: scoring, leaderboards, epoch settlement, and points allocation.</li>
              <li>Detect and prevent fraud, sybil behavior, and other abuse of the Service.</li>
              <li>Maintain the security and integrity of accounts and on-chain anchoring.</li>
              <li>Improve the Service, diagnose technical issues, and understand aggregate usage patterns.</li>
              <li>Communicate with you about your account, epoch results, or material changes to the Service.</li>
            </ul>
          </Section>

          <Section title="4. Data We Do Not Collect">
            <p>
              We do not request or store your private keys, seed phrases, or X account password. Wallet
              interactions are authorized through your own wallet extension using standard signing
              flows, and social authentication is handled through X's official OAuth process.
            </p>
          </Section>

          <Section title="5. Sharing of Information">
            <p>
              We do not sell your personal information. We may share limited information with:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-3">
              <li>Service providers who help us operate infrastructure, such as hosting and database providers, under confidentiality obligations.</li>
              <li>Public blockchains, when you choose to anchor points or bind a wallet, since blockchain transactions are inherently public and permanent.</li>
              <li>Authorities, where required to comply with applicable law, regulation, or valid legal process.</li>
            </ul>
          </Section>

          <Section title="6. Data Retention">
            <p>
              We retain account and activity data for as long as your account is active and as needed
              to maintain accurate epoch history, leaderboards, and fraud records. You may request
              deletion of your account data as described in Section 8, subject to records we are
              required to retain for legal or security purposes.
            </p>
          </Section>

          <Section title="7. Security">
            <p>
              We use industry-standard safeguards, including encrypted connections and access controls,
              to protect the information we hold. No system is completely secure, and we encourage you
              to use unique credentials and enable available security features on your connected
              accounts and wallets.
            </p>
          </Section>

          <Section title="8. Your Rights and Choices">
            <p>
              Depending on your location, you may have the right to access, correct, or request deletion
              of your personal information, or to object to certain processing. You can disconnect your
              account at any time from within the Service, and you may contact us to request removal of
              your data using the channels listed in the site footer.
            </p>
          </Section>

          <Section title="9. Children's Privacy">
            <p>
              The Service is not directed to individuals under 18, and we do not knowingly collect
              personal information from children.
            </p>
          </Section>

          <Section title="10. International Data Transfers">
            <p>
              We may process and store information in countries other than your own. Where required, we
              rely on appropriate safeguards to ensure your information receives an adequate level of
              protection wherever it is processed.
            </p>
          </Section>

          <Section title="11. Changes to This Policy">
            <p>
              We may update this Privacy Policy from time to time. We will revise the "Last updated"
              date above when we do, and, for material changes, provide additional notice within the
              Service.
            </p>
          </Section>

          <Section title="12. Contact">
            <p>
              Questions about this Privacy Policy can be directed to our team through the channels
              listed in the site footer.
            </p>
          </Section>
        </div>
      </div>
    </MarketingLayout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-xl md:text-2xl font-medium mb-4 text-foreground">{title}</h2>
      <div className="text-muted-foreground leading-relaxed space-y-3">{children}</div>
    </div>
  );
}
