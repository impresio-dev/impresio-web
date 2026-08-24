import { useState, cloneElement, isValidElement } from 'react';
import { useGetCurrentEpoch, useHealthCheck } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { useMe } from '@/hooks/use-me';
import { Link } from 'wouter';
import { formatCountdown, formatPoints } from '@/lib/format';
import { ArrowUpRight, Activity, Trophy, Link as LinkIcon, ShieldCheck, Square, FileText, Fingerprint, Lock, Cpu, Coins, Loader2, HelpCircle, ShieldAlert, Scale } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Footer } from '@/components/footer';
import blob1Url from '../assets/chrome_blob_1.png';
import blob2Url from '../assets/chrome_blob_2.png';
import logoUrl from '@/assets/brand-logo.png';

function BrandLogo() {
  return <img src={logoUrl} alt="Impresio" className="h-8 w-8 object-contain" />;
}

export default function LandingPage() {
  const { isAuthed } = useMe();
  const { data: epoch } = useGetCurrentEpoch();
  const { data: health, isLoading: isHealthLoading } = useHealthCheck();
  const [engineEngaged, setEngineEngaged] = useState(false);

  return (
    <div className="min-h-screen bg-grid-texture bg-radial-copper bg-fixed relative overflow-hidden font-sans text-foreground">
      
      {/* 3D Chrome Blobs */}
      <img src={blob1Url} alt="" className="absolute -top-32 -left-32 w-96 h-96 object-contain opacity-80 pointer-events-none mix-blend-screen" />
      <img src={blob2Url} alt="" className="absolute top-48 -right-32 w-[30rem] h-[30rem] object-contain opacity-80 pointer-events-none mix-blend-screen" />
      <img src={blob1Url} alt="" className="absolute bottom-24 -right-24 w-80 h-80 object-contain opacity-40 pointer-events-none mix-blend-screen rotate-180" />

      {/* Hero Section Container */}
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-24 relative z-10">
        
        {/* Glass Hero Card */}
        <div className="glass-panel rounded-[2rem] overflow-hidden flex flex-col min-h-[600px] stagger-1 relative">
          
          {/* Internal Nav */}
          <header className="flex items-center justify-between px-8 py-6">
            <div className="flex items-center gap-3">
              <BrandLogo />
              <span className="font-display text-lg font-bold tracking-widest uppercase">Impresio</span>
            </div>
            <div className="hidden lg:flex items-center gap-8 text-xs font-semibold tracking-wider text-muted-foreground whitespace-nowrap">
              <Link href="/live"><span className="hover:text-foreground cursor-pointer transition-colors">Live Feed</span></Link>
              <Link href="/whitepaper"><span className="hover:text-foreground cursor-pointer transition-colors">Whitepaper</span></Link>
              <Link href="/how-it-works"><span className="hover:text-foreground cursor-pointer transition-colors">How It Works</span></Link>
              <Link href="/docs"><span className="hover:text-foreground cursor-pointer transition-colors">Documentation</span></Link>
            </div>
            <div>
              {isAuthed ? (
                <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-6 shadow-lg shadow-primary/20" asChild>
                  <Link href="/dashboard">
                    Enter Terminal <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-6 shadow-lg shadow-primary/20" asChild>
                  <a href="#terminal">
                    Connect with X <ArrowUpRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              )}
            </div>
          </header>

          {/* Hero Content */}
          <div className="flex-1 flex flex-col justify-center px-10 md:px-20 pb-16 pt-12">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[5.5rem] leading-[1.1] lg:leading-[1.05] tracking-tight font-medium max-w-[1200px] text-foreground break-words text-balance">
              IMPRESIO PROTOCOL CAPTURES VALUE <span className="text-primary tracking-[-0.2em] inline-block -translate-y-1 mx-2">--&gt;</span> FOR <span className="text-primary">CREATORS</span> AND <span className="text-primary">WEB3 COMMUNITIES</span>
            </h1>
            
            <div className="mt-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-12">
              <div className="flex flex-wrap gap-4 w-full md:w-auto">
                <div className="flex-1 min-w-[140px] sm:w-44 sm:flex-none bg-white/5 border border-white/10 rounded-lg p-5 backdrop-blur-md">
                  <div className="w-1.5 h-1.5 bg-primary rounded-sm mb-3" />
                  <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1.5">Empowers</p>
                  <p className="text-xs font-medium text-foreground leading-tight">Social Influence &<br />Value Creation</p>
                </div>
                <div className="flex-1 min-w-[140px] sm:w-44 sm:flex-none bg-white/5 border border-white/10 rounded-lg p-5 backdrop-blur-md">
                  <div className="w-1.5 h-1.5 bg-primary rounded-sm mb-3" />
                  <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1.5">Secures</p>
                  <p className="text-xs font-medium text-foreground leading-tight">Tamper-evident<br />Ledger States</p>
                </div>
              </div>
              
              <div className="flex flex-col items-start md:items-end gap-6 max-w-sm md:text-right">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We process millions of social data points into an immutable ledger, converting attention into verifiable on-chain equity.
                </p>
                <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 font-semibold shadow-[0_0_30px_rgba(255,87,34,0.3)]" asChild>
                  <Link href="/docs">
                    READ THE DOCS <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Token Info */}
        <div className="mt-16 stagger-2">
          <div className="glass-panel rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center gap-8 border border-white/10">
            <div className="flex items-center gap-4 shrink-0">
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <Coins className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1">Official Token</p>
                <p className="font-display text-2xl font-medium text-white">$IMPRO <span className="text-sm text-muted-foreground font-mono font-normal">on Robinhood Chain</span></p>
              </div>
            </div>
            <div className="flex-1 w-full min-w-0">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1.5">Contract Address</p>
              <div className="flex items-center gap-2 rounded-lg bg-black/40 border border-white/10 px-4 py-3 overflow-x-auto">
                <code className="font-mono text-xs sm:text-sm text-primary whitespace-nowrap">
                  0xd356bf0061a129d8b5ac2ba3e947bae054d97777
                </code>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Always verify this address before trading. Impresio never shares its CA anywhere else.
              </p>
            </div>
          </div>
        </div>

        {/* Marketing Section: Who We Are */}
        <div className="mt-32 grid md:grid-cols-12 gap-12 stagger-2">
          <div className="md:col-span-3 flex items-start gap-2 pt-2">
            <Square className="h-3 w-3 text-primary fill-primary mt-1" />
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground font-semibold">The Engine</span>
          </div>
          <div className="md:col-span-9">
            <h2
              onClick={() => setEngineEngaged((v) => !v)}
              className="text-3xl md:text-5xl font-display font-medium leading-tight cursor-pointer select-none"
              title="Click to highlight"
            >
              <span className={cn('transition-colors duration-700 ease-out', engineEngaged ? 'text-primary' : 'text-foreground')}>
                Impresio operates a rigorous SocialFi terminal to
              </span>{' '}
              <span className={cn('transition-colors duration-700 ease-out', engineEngaged ? 'text-foreground' : 'text-muted-foreground')}>
                measure, rank, and reward content creation with uncapped performance potential.
              </span>
            </h2>
            <div
              onClick={() => setEngineEngaged((v) => !v)}
              className={cn(
                'mt-12 inline-flex items-center justify-center w-16 h-16 rounded-xl border cursor-pointer transition-all duration-700 ease-out',
                engineEngaged
                  ? 'bg-primary text-black border-primary shadow-[0_0_30px_rgba(255,87,34,0.5)] rotate-90'
                  : 'bg-primary/20 text-primary border-primary/30 shadow-[0_0_20px_rgba(255,87,34,0.2)]'
              )}
            >
              <ArrowUpRight className="h-8 w-8" />
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-32 stagger-3">
          <div className="flex items-start gap-2 mb-12">
            <Square className="h-3 w-3 text-primary fill-primary mt-1" />
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground font-semibold">Protocol Architecture</span>
          </div>
          
          <div className="grid md:grid-cols-3 gap-[1px] bg-white/5 rounded-2xl overflow-hidden border border-white/10 p-[1px]">
            <FeatureCard 
              icon={<FileText className="h-5 w-5 text-primary" />}
              title="Post Registration"
              desc="Submit X content to the scoring engine. Real-time tracking of metadata snapshots."
            />
            <FeatureCard 
              icon={<Trophy className="h-5 w-5 text-primary" />}
              title="Live Scoring"
              desc="Compete in 6 live categories: impressions, likes, replies, reposts, bookmarks, and growth."
            />
            <FeatureCard 
              icon={<Cpu className="h-5 w-5 text-primary" />}
              title="Immutable Ledger"
              desc="Every points allocation is recorded in an append-only, hash-chained ledger."
            />
            <FeatureCard 
              icon={<LinkIcon className="h-5 w-5 text-primary" />}
              title="On-Chain Anchoring"
              desc="Periodic cryptographic proofs anchored to EVM chains ensuring tamper-evident history."
            />
            <FeatureCard 
              icon={<ShieldCheck className="h-5 w-5 text-primary" />}
              title="Fraud Protection"
              desc="Automated quarantine periods and heuristic flagging protect the pool from sybil attacks."
            />
            <FeatureCard 
              icon={<Fingerprint className="h-5 w-5 text-primary" />}
              title="Identity Binding"
              desc="Secure SIWE (Sign-In with Ethereum) binds EVM wallets to verified social identities."
            />
          </div>
        </div>

        {/* Terminal Access (Login) */}
        <div id="terminal" className="mt-32 stagger-4">
          <div className="flex items-start gap-2 mb-12">
            <Square className="h-3 w-3 text-primary fill-primary mt-1" />
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground font-semibold">System Access</span>
          </div>

          <div className="glass-panel rounded-[2rem] p-10 md:p-16 flex flex-col md:flex-row items-center gap-16 relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_right,var(--tw-gradient-stops))] from-primary/10 to-transparent pointer-events-none" />
            
            <div className="flex-1 space-y-8">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                  <Lock className="h-6 w-6" />
                </div>
                <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-white">
                  Terminal <span className="text-primary">Authentication</span>
                </h2>
              </div>
              <p className="text-lg text-muted-foreground max-w-md">
                {isHealthLoading
                  ? "Checking system status..."
                  : "Connect your real X account to enter the terminal and start registering posts."}
              </p>
              
              {epoch && (
                <div className="inline-flex flex-col gap-2 rounded-xl bg-black/40 border border-white/5 p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-12 border-b border-white/5 pb-2">
                    <span className="text-xs font-mono text-muted-foreground uppercase">Current Epoch</span>
                    <span className="text-sm font-mono text-foreground">#{epoch.number}</span>
                  </div>
                  <div className="flex items-center justify-between gap-12 border-b border-white/5 pb-2">
                    <span className="text-xs font-mono text-muted-foreground uppercase">Active Pool</span>
                    <span className="text-sm font-mono text-primary font-bold">{formatPoints(epoch.pointsPoolTotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-12">
                    <span className="text-xs font-mono text-muted-foreground uppercase">Settlement In</span>
                    <span className="text-sm font-mono text-foreground">{formatCountdown(epoch.endsAt)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="w-full md:w-[420px] shrink-0 relative z-10">
              {/* Terminal window chrome */}
              <div className="rounded-xl border border-white/10 bg-black/80 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-white/[0.03]">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-primary/60" />
                  <span className="ml-3 font-mono text-[11px] tracking-wider text-muted-foreground">impresio://auth-terminal</span>
                </div>

                <div className="p-5 space-y-1">
                  <p className="font-mono text-xs text-muted-foreground">
                    <span className="text-primary">$</span> whoami --select-identity
                  </p>
                  <p className="font-mono text-xs text-muted-foreground mb-4">
                    {'>'} awaiting identity selection<span className="blink-cursor text-primary">_</span>
                  </p>

                  {isHealthLoading ? (
                    <div className="flex justify-center items-center h-32">
                      <Loader2 className="h-5 w-5 text-primary animate-spin" />
                    </div>
                  ) : (
                    <a
                      href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/api/auth/x/login`}
                      className="block group"
                    >
                      <div className="rounded-lg border border-white/10 bg-white/[0.03] hover:border-primary/50 hover:bg-primary/10 transition-all duration-300 p-6 flex items-center justify-between hover:scale-[1.01] active:scale-[0.99]">
                        <div className="flex flex-col">
                          <span className="font-mono text-xs text-primary/70 group-hover:text-primary transition-colors mb-1">$ auth --provider=x</span>
                          <span className="font-display text-lg font-medium text-white group-hover:text-primary transition-colors">Continue with X</span>
                          <span className="text-xs text-muted-foreground mt-1">Secure SIWE bindings supported after login.</span>
                        </div>
                        <div className="w-11 h-11 shrink-0 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:text-black transition-all">
                          <ArrowUpRight className="h-5 w-5" />
                        </div>
                      </div>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-32 stagger-5 mb-16">
          <div className="flex items-start gap-2 mb-12">
            <Square className="h-3 w-3 text-primary fill-primary mt-1" />
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground font-semibold">Protocol FAQs</span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <FaqCard 
              icon={<ShieldAlert className="h-5 w-5" />}
              question="What happens if my post is flagged?"
              answer="Flagged posts are quarantined and excluded from the live scoring pool until reviewed. Repeated flags may lower your account's trust score and extend probation periods."
            />
            <FaqCard 
              icon={<LinkIcon className="h-5 w-5" />}
              question="How often does the ledger anchor on-chain?"
              answer="The protocol settles epochs on a predefined schedule. At settlement, the final points distribution is cryptographically hashed and anchored to an EVM-compatible chain to ensure tamper-evident history."
            />
            <FaqCard 
              icon={<Fingerprint className="h-5 w-5" />}
              question="What if I only have a new X account?"
              answer="New accounts or accounts with low initial trust scores are placed on probation. Their points may be heavily discounted until they build a history of legitimate participation without being flagged for sybil behavior."
            />
            <FaqCard 
              icon={<Lock className="h-5 w-5" />}
              question="Can I unbind or change my wallet?"
              answer="Once an EVM wallet is bound to your social identity via SIWE, it acts as the canonical destination for your on-chain equity. Unbinding or changing the wallet requires administrative overrides."
            />
            <FaqCard 
              icon={<Scale className="h-5 w-5" />}
              question="How are the six leaderboard categories weighted?"
              answer="Scoring evaluates impressions, likes, replies, reposts, bookmarks, and follower growth. Each category contributes to your total epoch score based on dynamic weights designed to reward genuine engagement."
            />
          </div>
        </div>

      </div>
      
      <Footer />
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  const [active, setActive] = useState(false);
  const styledIcon = isValidElement(icon)
    ? cloneElement(icon as React.ReactElement<{ className?: string }>, {
        className: cn(
          (icon.props as { className?: string }).className?.replace(/text-\S+/g, ''),
          active ? 'text-black' : 'text-primary'
        ),
      })
    : icon;
  return (
    <div
      onClick={() => setActive((v) => !v)}
      className={cn(
        'p-8 md:p-10 flex flex-col cursor-pointer select-none transition-colors duration-300',
        active ? 'bg-primary text-black' : 'bg-[#0a0a0a] text-foreground hover:bg-[#111]'
      )}
    >
      <div className="mb-16 flex justify-between items-start">
        <h3 className={cn('font-display text-xl font-medium max-w-[150px] transition-colors duration-300', active ? 'text-black' : 'text-foreground')}>{title}</h3>
        <div
          className={cn(
            'w-10 h-10 flex items-center justify-center rounded-full border transition-colors duration-300',
            active ? 'bg-black/10 border-black/20 text-black' : 'bg-white/5 border-white/10 text-primary'
          )}
        >
          {styledIcon}
        </div>
      </div>
      <div className="mt-auto">
        <p className={cn('text-sm leading-relaxed transition-colors duration-300', active ? 'text-black/70' : 'text-muted-foreground')}>{desc}</p>
        <div className="mt-8 flex justify-between items-end">
          <div className="flex items-center gap-1 opacity-20">
             <div className="w-4 h-1 bg-current rounded-full"></div>
             <div className="w-1 h-1 bg-current rounded-full"></div>
             <div className="w-1 h-1 bg-current rounded-full"></div>
          </div>
          <div className="opacity-20 flex gap-1">
             <div className="w-1.5 h-1.5 rounded-full border border-current"></div>
             <div className="w-1.5 h-1.5 rounded-full border border-current"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ArrowRightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function FaqCard({ icon, question, answer }: { icon: React.ReactNode, question: string, answer: string }) {
  return (
    <div className="group glass-panel p-8 flex flex-col justify-start rounded-2xl hover:border-primary/30 transition-all duration-300 border border-white/5 bg-black/40 hover:-translate-y-0.5">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-10 h-10 shrink-0 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-black group-hover:scale-110 transition-all duration-300">
          {icon}
        </div>
        <h3 className="font-display text-xl md:text-2xl font-medium leading-snug pt-1">
          <span className="text-white">{question}</span>
        </h3>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{answer}</p>
    </div>
  );
}