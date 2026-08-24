import { Link } from 'wouter';
import { Square, ArrowUpRight, Github, Twitter } from 'lucide-react';

const X_URL = 'https://x.com/impresio_';
const GITHUB_URL = 'https://github.com/impresio-dev';
import { useHealthCheck } from '@workspace/api-client-react';
import logoUrl from '@/assets/brand-logo.png';

export function Footer() {
  const { data: health, isLoading: isHealthLoading } = useHealthCheck();
  const isOperational = !isHealthLoading && health?.status === 'ok';

  return (
    <footer className="relative border-t border-white/10 bg-black/50 backdrop-blur-xl mt-24 z-20">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
          
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img src={logoUrl} alt="Impresio" className="h-8 w-8 object-contain" />
              <span className="font-display text-lg font-bold tracking-widest uppercase text-foreground">Impresio</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mt-4">
              The on-chain protocol for measuring, ranking, and rewarding social influence. Converting attention into verifiable equity.
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-6">
              <Square className="h-2 w-2 text-primary fill-primary" />
              <h4 className="font-mono text-xs uppercase tracking-widest text-foreground font-semibold">Product</h4>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/whitepaper"><span className="hover:text-primary cursor-pointer transition-colors">Whitepaper</span></Link></li>
              <li><Link href="/docs"><span className="hover:text-primary cursor-pointer transition-colors">Documentation</span></Link></li>
              <li><Link href="/how-it-works"><span className="hover:text-primary cursor-pointer transition-colors">How It Works</span></Link></li>
            </ul>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-6">
              <Square className="h-2 w-2 text-primary fill-primary" />
              <h4 className="font-mono text-xs uppercase tracking-widest text-foreground font-semibold">Connect</h4>
            </div>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/api/auth/x/login`}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  Connect with X <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={X_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Twitter className="h-3.5 w-3.5" /> Follow on X
                </a>
              </li>
              <li>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground pt-1">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isOperational ? 'bg-primary animate-pulse' : 'bg-muted-foreground/40'}`}
                />
                <span className="font-mono text-xs uppercase tracking-wide">
                  {isHealthLoading ? 'Checking status...' : isOperational ? 'Systems Operational' : 'Degraded Performance'}
                </span>
              </li>
            </ul>
          </div>

        </div>
        
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().toLocaleDateString("en-US", { year: "numeric", timeZone: "UTC" })} Impresio Protocol. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/terms"><span className="hover:text-foreground cursor-pointer transition-colors">Terms of Service</span></Link>
            <Link href="/privacy"><span className="hover:text-foreground cursor-pointer transition-colors">Privacy Policy</span></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
