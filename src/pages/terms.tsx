import { MarketingLayout } from '@/components/marketing-layout';

const LAST_UPDATED = 'August 17, 2026';

export default function TermsPage() {
  return (
    <MarketingLayout>
      <div className="glass-panel rounded-[2rem] p-10 md:p-16 relative overflow-hidden text-foreground">
        <div className="mb-16 border-b border-white/10 pb-8">
          <p className="font-mono text-primary text-xs uppercase tracking-widest mb-4">Legal</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight">Terms of Service</h1>
          <p className="mt-6 text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
        </div>

        <div className="space-y-12 max-w-3xl">
          <Section title="1. Agreement to Terms">
            <p>
              These Terms of Service ("Terms") govern your access to and use of Impresio Protocol
              (the "Service"), including our website, terminal interface, and any related applications.
              By connecting an account, registering a post, or otherwise using the Service, you agree
              to be bound by these Terms. If you do not agree, do not use the Service.
            </p>
          </Section>

          <Section title="2. Eligibility">
            <p>
              You must be at least 18 years old, or the age of legal majority in your jurisdiction, to
              use the Service. By using Impresio, you represent that you meet this requirement and that
              your use of the Service does not violate any law or regulation applicable to you.
            </p>
          </Section>

          <Section title="3. Account Connection and Identity">
            <p>
              The Service requires you to authenticate with a supported social account (currently X)
              and, optionally, bind a compatible Web3 wallet using Sign-In with Ethereum (SIWE). You are
              responsible for maintaining the security of the accounts and wallets you connect to
              Impresio, and for all activity that occurs under your connected identity.
            </p>
          </Section>

          <Section title="4. Points, Epochs, and Rewards">
            <p>
              Impresio measures social engagement on registered posts and allocates points across
              defined scoring periods ("Epochs"). Points, leaderboard rankings, and any associated
              rewards are calculated using automated systems and are provisional until an Epoch
              settles. Impresio reserves the right to adjust, withhold, or reverse points or rewards
              that result from fraudulent activity, manipulated engagement, technical error, or
              violations of these Terms.
            </p>
            <p>
              Nothing in the Service constitutes an offer, solicitation, or guarantee of financial
              return. Any on-chain settlement of points is subject to network conditions and the rules
              described in our documentation, which may be updated from time to time.
            </p>
          </Section>

          <Section title="5. Fraud, Abuse, and Trust Scoring">
            <p>
              Impresio applies automated and manual review, including trust scoring and quarantine
              periods, to detect sybil behavior, bot-driven engagement, and other forms of abuse. We may
              suspend or ban accounts, void points, or restrict access to the Service at our discretion
              where we reasonably believe these Terms or applicable law have been violated.
            </p>
          </Section>

          <Section title="6. Acceptable Use">
            <p>You agree not to:</p>
            <ul className="list-disc pl-6 space-y-2 mt-3 text-muted-foreground">
              <li>Use bots, scripts, or coordinated networks to artificially inflate engagement metrics.</li>
              <li>Attempt to gain unauthorized access to the Service, other accounts, or our infrastructure.</li>
              <li>Interfere with or disrupt the integrity or performance of the Service.</li>
              <li>Use the Service for any unlawful purpose or in violation of X's or any other platform's terms.</li>
            </ul>
          </Section>

          <Section title="7. Intellectual Property">
            <p>
              The Service, including its software, design, and branding, is owned by Impresio Protocol
              and its licensors. These Terms do not grant you any rights to our trademarks, logos, or
              other brand assets except as necessary to use the Service as intended.
            </p>
          </Section>

          <Section title="8. Disclaimers">
            <p>
              The Service is provided "as is" and "as available" without warranties of any kind, express
              or implied. We do not warrant that the Service will be uninterrupted, error-free, or that
              scoring, ranking, or reward calculations will be free from defect.
            </p>
          </Section>

          <Section title="9. Limitation of Liability">
            <p>
              To the fullest extent permitted by law, Impresio Protocol and its contributors will not be
              liable for any indirect, incidental, special, consequential, or punitive damages, or any
              loss of points, tokens, or digital assets, arising out of or related to your use of the
              Service.
            </p>
          </Section>

          <Section title="10. Changes to These Terms">
            <p>
              We may update these Terms from time to time. If we make material changes, we will update
              the "Last updated" date above and, where appropriate, provide additional notice within the
              Service. Continued use of the Service after changes take effect constitutes acceptance of
              the revised Terms.
            </p>
          </Section>

          <Section title="11. Contact">
            <p>
              Questions about these Terms can be directed to our team through the channels listed in the
              site footer.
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
