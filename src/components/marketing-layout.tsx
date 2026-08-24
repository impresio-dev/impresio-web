import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useMe } from '@/hooks/use-me';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, Menu } from 'lucide-react';
import { Footer } from '@/components/footer';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import blob1Url from '../assets/chrome_blob_1.png';
import blob2Url from '../assets/chrome_blob_2.png';
import logoUrl from '@/assets/brand-logo.png';

function BrandLogo() {
  return <img src={logoUrl} alt="Impresio" className="h-8 w-8 object-contain shrink-0" />;
}

const NAV_LINKS = [
  { href: '/live', label: 'Live Feed' },
  { href: '/whitepaper', label: 'Whitepaper' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/docs', label: 'Documentation' },
];

export function MarketingLayout({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const { isAuthed } = useMe();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-grid-texture bg-radial-copper bg-fixed relative overflow-hidden font-sans text-foreground">
      {/* 3D Chrome Blobs */}
      <img src={blob1Url} alt="" className="absolute -top-32 -left-32 w-96 h-96 object-contain opacity-80 pointer-events-none mix-blend-screen" />
      <img src={blob2Url} alt="" className="absolute top-48 -right-32 w-[30rem] h-[30rem] object-contain opacity-80 pointer-events-none mix-blend-screen" />
      <img src={blob1Url} alt="" className="absolute bottom-24 -right-24 w-80 h-80 object-contain opacity-40 pointer-events-none mix-blend-screen rotate-180" />

      <div className={cn('mx-auto px-4 pt-8 pb-24 relative z-10', wide ? 'max-w-[1800px]' : 'max-w-5xl')}>
        
        {/* Simple Shared Header */}
        <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 glass-panel rounded-full mb-8 stagger-1">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer min-w-0">
              <BrandLogo />
              <span className="font-display text-lg font-bold tracking-widest uppercase truncate">Impresio</span>
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider text-muted-foreground">
            {NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href}>
                <span className={`hover:text-foreground cursor-pointer transition-colors ${location === item.href ? 'text-primary' : ''}`}>{item.label}</span>
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isAuthed ? (
              <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-4 sm:px-6 shadow-lg shadow-primary/20" asChild>
                <Link href="/dashboard">
                  <span className="hidden sm:inline">Enter Terminal</span>
                  <span className="sm:hidden">Terminal</span>
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-4 sm:px-6 shadow-lg shadow-primary/20" asChild>
                <Link href="/#terminal">
                  Connect <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden text-muted-foreground" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 bg-background border-border p-0 flex flex-col">
                <div className="flex h-16 items-center px-6 border-b border-border">
                  <BrandLogo />
                  <span className="ml-3 font-display text-sm font-bold tracking-widest">IMPRESIO</span>
                </div>
                <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
                  {NAV_LINKS.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <span
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          'block rounded-md px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                          location === item.href
                            ? 'bg-primary/10 text-primary border border-primary/20'
                            : 'text-muted-foreground hover:bg-card-border hover:text-foreground border border-transparent',
                        )}
                      >
                        {item.label}
                      </span>
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Content Area */}
        <main className="stagger-2">
          {children}
        </main>
      </div>
      
      <Footer />
    </div>
  );
}