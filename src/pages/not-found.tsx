import { AlertCircle } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex h-full min-h-[80vh] flex-col items-center justify-center space-y-6 p-8 text-center stagger-1">
      <div className="glowing-icon-badge !w-16 !h-16 !rounded-2xl">
        <AlertCircle className="h-8 w-8 text-primary" />
      </div>
      <div>
        <h1 className="font-display text-4xl font-semibold tracking-tight">404 // Signal Lost</h1>
        <p className="mt-2 font-mono text-sm text-muted-foreground">
          The requested terminal address could not be resolved.
        </p>
      </div>
      <Link href="/">
        <Button variant="outline" className="font-mono uppercase tracking-wider text-xs border-primary/30 text-primary hover:bg-primary/10">
          Return to Gateway
        </Button>
      </Link>
    </div>
  );
}