import { Link } from 'wouter';
import { BookOpen } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: 'overview',
    title: 'Overview',
    body: (
      <>
        <p>
          Impresio turns real X (Twitter) engagement into on-chain-anchored points, and eventually into IMPRO
          tokens. Instead of manual moderation or discretionary payouts, the whole system runs on published,
          fixed rules: you register a post you authored, the protocol takes periodic engagement snapshots of it,
          and at the end of each epoch (a fixed scoring period) your share of that epoch's points pool is
          calculated automatically from your rank across six engagement categories.
        </p>
        <p>
          Every step (registration, scoring, payouts, and fraud review) is designed to be verifiable: the
          Live Feed and Pool pages are public, the ledger is append-only and hash-chained, and every rejection or
          penalty comes with a plain-language explanation instead of a silent number change.
        </p>
      </>
    ),
  },
  {
    id: 'getting-started',
    title: 'Getting Started',
    body: (
      <>
        <p>
          You sign in with your X account (OAuth). There is no separate password: your identity, handle,
          avatar, and account-creation date all come directly from X, which is also what powers the anti-fraud
          checks described below. Once connected, you land on the Dashboard, which is your home base for the
          current epoch.
        </p>
        <p>
          New accounts (an X account younger than the platform's probation window) start in <strong>Probation</strong>{' '}
          automatically. See "Trust Score &amp; Probation" for what that means and how it lifts.
        </p>
      </>
    ),
  },
  {
    id: 'dashboard',
    title: 'Dashboard',
    body: (
      <>
        <p>The Dashboard is split into three columns:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>Left rail: Identity &amp; system status.</strong> Your handle, avatar, and trust score; the
            current epoch's status (running / scoring / review / finalized), pool size, and countdown; and a
            Notifications panel showing every automated message the system has sent you (probation start, fraud
            review opened/confirmed/dismissed, post disqualifications, etc.).
          </li>
          <li>
            <strong>Center: Registered Posts.</strong> Every post you've registered for the current epoch, with
            its live engagement snapshot (impressions, likes, replies, reposts, bookmarks), its status (active or
            disqualified, with a reason if disqualified), and a <strong>Monetized</strong> badge once it clears
            the minimum-impressions bar.
          </li>
          <li>
            <strong>Right rail: Register a Post &amp; Activity Feed.</strong> The button to register a new post
            (see "My Posts &amp; Registration Rules" below), and a live-updating feed of protocol events: epoch
            finalizations, reward payouts, and leaderboard rank changes across the whole platform.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'live-feed',
    title: 'Live Feed',
    body: (
      <p>
        A public page (no login required) at <code className="text-foreground">/live</code> that lists every
        currently-registered post from every user, each one linking directly to the real post on X. Nothing
        shown here is simulated or mocked. Alongside it, an "All User Activity" panel mirrors the same reward
        and rank events shown on the Dashboard, but for the whole platform. It exists so anyone, participant
        or not, can independently verify that engagement and payouts are real.
      </p>
    ),
  },
  {
    id: 'leaderboards',
    title: 'Leaderboards',
    body: (
      <p>
        Ranks every participant within the selected epoch, one leaderboard per engagement category
        (impressions, likes, replies, reposts, bookmarks, follower growth). While an epoch is <code>running</code>,
        scoring updates live; once it moves to <code>scoring</code>/<code>review</code>/<code>finalized</code>, the
        leaderboard for that epoch is frozen. Entries marked <strong>CAP</strong> show that a user's payout was
        limited by a probation earnings cap rather than their raw rank.
      </p>
    ),
  },
  {
    id: 'pool',
    title: 'Points Pool',
    body: (
      <p>
        The public <code className="text-foreground">/pool</code> page shows exactly how the current epoch's
        points pool is split across the six categories, by fixed published percentages, never discretionary.
        It also shows the minimum impressions a post needs by epoch end to qualify for any payout at all, and a
        live ticker of recent payouts (including negative rows, which represent fraud-reversal deductions).
      </p>
    ),
  },
  {
    id: 'posts',
    title: 'My Posts & Registration Rules',
    body: (
      <>
        <p>
          This is the only place new points enter the system, so its rules are the most strictly enforced in the
          whole protocol. To register a post you paste its X permalink, and the system checks it in this order:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>It must be your own, original post.</strong> The protocol fetches the post's real author ID
            directly from X's API and compares it against the X account you're logged in with (also verified via
            OAuth, not something you type in). Reposting or claiming someone else's post is rejected automatically
            with a clear "doesn't belong to your account" error.
          </li>
          <li><strong>It must belong to the current epoch.</strong> Posts created before the running epoch started are rejected.</li>
          <li><strong>It must not already be registered.</strong> Each post can only be registered once, by one account.</li>
          <li><strong>You must be under your per-epoch quota</strong> (a fixed maximum number of posts per epoch, set by the admin config).</li>
          <li><strong>Your trust score must be high enough to register</strong> (falls if you've had confirmed fraud flags).</li>
        </ul>
        <p>
          There is no follower minimum. Rewards are earned purely from what a post achieves — impressions, likes, replies,
          reposts, bookmarks, and follower growth — so accounts of any size can register and monetize genuine engagement.
        </p>
        <p>
          Once accepted, a post is tracked automatically. If it later violates a rule (deleted, or flagged and
          confirmed fraudulent), it's marked <strong>disqualified</strong> with a reason, and you're notified.
        </p>
      </>
    ),
  },
  {
    id: 'scoring',
    title: 'Scoring & Epochs',
    body: (
      <p>
        Time is divided into epochs, each moving through four stages: <code>running</code> (registration and
        live scoring open), <code>scoring</code> (registration closed, final snapshots being taken),{' '}
        <code>review</code> (fraud checks run against the epoch's full data), and <code>finalized</code>{' '}
        (rewards are written to the ledger). During <code>running</code>, the system periodically snapshots each
        registered post's engagement metrics; your final rank in each category is based on the last snapshot
        before the epoch closes.
      </p>
    ),
  },
  {
    id: 'ledger',
    title: 'Ledger & Settlement',
    body: (
      <p>
        Every points movement (epoch rewards, admin corrections, fraud reversals) is written as an append-only
        row to your ledger. Nothing is ever edited or deleted in place; a correction is always a new row that
        references the original. Rewards start out <strong>pending</strong> (quarantined) for a set period
        after an epoch finalizes, then clear to your <strong>final</strong> balance if no fraud flag is
        confirmed against them in that window. The ledger's hash chain is periodically anchored on-chain (see
        the "Chain Anchor" card on the Ledger page) so the full history is tamper-evident.
      </p>
    ),
  },
  {
    id: 'trust-probation',
    title: 'Trust Score & Probation',
    body: (
      <p>
        Every account has a trust score. New accounts (based on X account age) automatically start in a
        time-limited <strong>Probation</strong> period: their earnings for each epoch are capped at a
        percentage of what they'd otherwise earn, as a safeguard against brand-new accounts being used to farm
        points before the community can build trust in them. Probation lifts automatically once the time
        window passes. A confirmed fraud flag lowers your trust score directly and can extend or reintroduce
        restrictions.
      </p>
    ),
  },
  {
    id: 'fraud',
    title: 'Anti-Fraud System',
    body: (
      <>
        <p>
          A rule-based engine reviews activity automatically; every time it acts, you get a plain-language
          notification instead of a silent penalty. The detectors deliberately avoid stating exact thresholds:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Sudden impression spikes</strong> far outside a post's normal growth curve.</li>
          <li><strong>Late-burst engagement</strong>, where most of a post's growth lands in one short window right before scoring.</li>
          <li><strong>Unusual likes-to-follower ratios</strong> combined with low overall impressions.</li>
          <li><strong>Swarms of new accounts</strong> registering the exact same link in the same epoch.</li>
          <li><strong>Shared-login clusters:</strong> several distinct accounts registering posts from the same login network.</li>
        </ul>
        <p>
          A detected pattern opens a <strong>fraud flag</strong> and puts related pending points on hold while an
          admin reviews it, and you're notified the moment this happens. If <strong>dismissed</strong>, nothing
          changes. If <strong>confirmed</strong>, your trust score drops, pending points tied to that epoch are
          reversed, and, for high-severity flags, your posts for that epoch are disqualified.
        </p>
      </>
    ),
  },
  {
    id: 'wallet',
    title: 'Wallet',
    body: (
      <p>
        To eventually receive IMPRO tokens, you bind an EVM-compatible wallet by signing a standard
        sign-in-with-Ethereum message that proves you control the address: no private key ever leaves your
        wallet app. Once bound, changing the address triggers a security lock period before a new address can
        take effect, to protect against account takeover.
      </p>
    ),
  },
  {
    id: 'boost-redeem',
    title: 'Boost & KOL / Redeem IMPRO',
    body: (
      <p>
        <strong>Boost &amp; KOL</strong> is live: any project or user can self-serve a campaign, fund it with a
        real $IMPRO deposit into an on-chain escrow contract on Robinhood Chain, and manually assign payouts to
        eligible posts (e.g. accounts shilling their CA). Only accounts past probation, not banned, and with no
        confirmed fraud history can receive a payout, and every release is a real on-chain transfer shown on the
        Pool page alongside epoch rewards. <strong>Redeem IMPRO</strong> is still <strong>Coming Soon</strong>{' '}
        &mdash; it will let you convert your finalized (non-pending) points into IMPRO tokens once that flow
        launches.
      </p>
    ),
  },
  {
    id: 'notifications',
    title: 'Notifications',
    body: (
      <p>
        Every automated action that affects your account or points generates a notification with a clear title
        and a plain-language explanation, never just a number change. This covers: probation starting, a fraud
        review opening / being confirmed / being dismissed, and a registered post being disqualified. Review your
        full history in the Notifications panel on the Dashboard.
      </p>
    ),
  },
  {
    id: 'faq',
    title: 'FAQ',
    body: (
      <div className="space-y-5">
        <div>
          <h4 className="text-foreground font-medium mb-1">Can I register someone else's post?</h4>
          <p>No. Ownership is verified against X's own data for the account you're logged in as, not anything you type in. The system rejects it automatically.</p>
        </div>
        <div>
          <h4 className="text-foreground font-medium mb-1">Why was my post rejected?</h4>
          <p>Check the error message shown in the registration dialog: it names the exact rule (ownership, epoch age, quota, or trust) that blocked it.</p>
        </div>
        <div>
          <h4 className="text-foreground font-medium mb-1">Why are my points still "pending"?</h4>
          <p>New rewards are held in a quarantine window after an epoch finalizes, so fraud review has time to run before they become final and spendable.</p>
        </div>
        <div>
          <h4 className="text-foreground font-medium mb-1">My account is on Probation, is that a penalty?</h4>
          <p>No. It's an automatic, temporary safeguard applied to every new or recently-flagged account, not a judgment about you personally. It lifts on its own.</p>
        </div>
      </div>
    ),
  },
];

export default function GuidePage() {
  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-2 stagger-1">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <h1 className="font-display text-3xl font-semibold tracking-tight">Guide</h1>
        </div>
        <p className="text-sm font-mono text-muted-foreground max-w-2xl">
          A complete, plain-language walkthrough of every feature in Impresio. Tap any topic below to expand it.
        </p>
      </div>

      <div className="fintech-card px-4 md:px-6 stagger-2" data-testid="guide-accordion">
        <Accordion type="single" collapsible defaultValue="overview" className="w-full">
          {SECTIONS.map((s) => (
            <AccordionItem key={s.id} value={s.id} id={s.id} className="border-card-border scroll-mt-20">
              <AccordionTrigger
                className="font-display text-base font-semibold text-foreground hover:no-underline"
                data-testid={`trigger-guide-${s.id}`}
              >
                {s.title}
              </AccordionTrigger>
              <AccordionContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                {s.body}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="fintech-card p-4 stagger-3">
        <p className="text-xs font-mono text-muted-foreground">
          Looking for the public, non-technical overview instead? See the{' '}
          <Link href="/how-it-works"><span className="text-primary hover:underline cursor-pointer">How It Works</span></Link>{' '}
          and{' '}
          <Link href="/whitepaper"><span className="text-primary hover:underline cursor-pointer">Whitepaper</span></Link>{' '}
          pages.
        </p>
      </div>
    </div>
  );
}
