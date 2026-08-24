import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { useMe } from '@/hooks/use-me';
import { useLogout, getGetMeQueryKey } from '@workspace/api-client-react';
import {
  LayoutDashboard,
  Trophy,
  List,
  Wallet,
  LogOut,
  Activity,
  Menu,
  PieChart,
  Megaphone,
  Coins,
  Radio,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import logoUrl from '@/assets/brand-logo.png';

function BrandLogo() {
  return <img src={logoUrl} alt="Impresio" className="h-8 w-8 object-contain" />;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/live', label: 'Live Feed', icon: Radio },
  { href: '/leaderboards', label: 'Leaderboards', icon: Trophy },
  { href: '/pool', label: 'Pool', icon: PieChart },
  { href: '/posts', label: 'My Posts', icon: List },
  { href: '/points', label: 'Ledger', icon: Activity },
  { href: '/wallet', label: 'Wallet', icon: Wallet },
  { href: '/boost', label: 'Boost & KOL', icon: Megaphone },
  { href: '/redeem', label: 'Redeem IMPRO', icon: Coins, badge: 'Soon' },
  { href: '/guide', label: 'Guide', icon: BookOpen },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [location, navigate] = useLocation();
  const { user, isAuthed } = useMe();
  const queryClient = useQueryClient();
  const logout = useLogout({
    mutation: {
      onSuccess: () => {
        // Clear the cached session so isAuthed flips immediately instead of
        // waiting out the getMe staleTime, then drop back to the gateway.
        queryClient.setQueryData(getGetMeQueryKey(), undefined);
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        navigate('/');
      },
    },
  });

  const isPublicPage = location === '/' || location.startsWith('/whitepaper') || location.startsWith('/docs') || location.startsWith('/how-it-works') || location.startsWith('/live') || location.startsWith('/terms') || location.startsWith('/privacy');

  if (isPublicPage) {
    return <div className="min-h-[100dvh] bg-background selection:bg-primary/30">{children}</div>;
  }

  const NavLinks = () => (
    <>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = location.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-primary/10 text-primary border border-primary/20'
                : 'text-muted-foreground hover:bg-card-border hover:text-foreground border border-transparent'
            )}
          >
            <Icon className={cn('h-4 w-4', isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground/70 border border-card-border rounded px-1.5 py-0.5">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="flex min-h-[100dvh] bg-background selection:bg-primary/30">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-border bg-card/50 md:flex">
        <div className="flex h-16 items-center px-6 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-3 transition-opacity hover:opacity-80">
            <BrandLogo />
            <span className="font-display text-sm font-bold tracking-widest text-foreground">IMPRESIO</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="space-y-1">
            <NavLinks />
          </div>
        </div>

        {isAuthed && user && (
          <div className="border-t border-border p-4">
            <div className="flex items-center justify-between gap-2 rounded-md bg-card border border-card-border p-3">
              <div className="flex items-center gap-3 overflow-hidden">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={`@${user.xHandle}`}
                    className="h-8 w-8 shrink-0 rounded-full object-cover border border-primary/30"
                    data-testid="img-sidebar-avatar"
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-xs font-mono font-medium text-primary">
                    {user.xHandle.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col overflow-hidden">
                  <span className="truncate text-sm font-medium text-foreground">@{user.xHandle}</span>
                  <span className="truncate text-[10px] uppercase font-mono text-muted-foreground">Trust: {user.trustScore}%</span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                onClick={() => logout.mutate()}
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Header & Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/50 px-4 md:hidden">
          <Link href="/dashboard" className="flex items-center gap-3">
            <BrandLogo />
            <span className="font-display text-sm font-bold tracking-widest text-foreground">IMPRESIO</span>
          </Link>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 bg-background border-border p-0 flex flex-col">
              <div className="flex h-16 items-center px-6 border-b border-border">
                <BrandLogo />
                <span className="ml-3 font-display text-sm font-bold tracking-widest">IMPRESIO</span>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
                <NavLinks />
              </div>
              {isAuthed && user && (
                <div className="border-t border-border p-4">
                  <div className="flex items-center justify-between gap-2 rounded-md bg-card border border-card-border p-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={`@${user.xHandle}`}
                          className="h-8 w-8 shrink-0 rounded-full object-cover border border-primary/30"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-xs font-mono font-medium text-primary">
                          {user.xHandle.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="flex flex-col overflow-hidden">
                        <span className="truncate text-sm font-medium text-foreground">@{user.xHandle}</span>
                        <span className="truncate text-[10px] uppercase font-mono text-muted-foreground">Trust: {user.trustScore}%</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                      onClick={() => logout.mutate()}
                      title="Sign Out"
                      data-testid="button-logout-mobile"
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 overflow-y-auto bg-background p-4 md:p-8">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}