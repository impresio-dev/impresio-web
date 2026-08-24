import { type LucideIcon, Sparkles } from 'lucide-react';

export function ComingSoon({
  icon: Icon,
  title,
  tagline,
  points,
}: {
  icon: LucideIcon;
  title: string;
  tagline: string;
  points: string[];
}) {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center pb-10">
      <div className="fintech-card max-w-2xl w-full p-8 md:p-10 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-texture opacity-[0.04] pointer-events-none" />
        <div className="relative z-10">
          <div className="mx-auto mb-5 h-14 w-14 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
            <Icon className="h-7 w-7 text-primary" />
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 px-3 py-1 rounded-full mb-4">
            <Sparkles className="h-3 w-3" />
            Coming Soon
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground uppercase mb-2">{title}</h1>
          <p className="font-mono text-sm text-muted-foreground max-w-lg mx-auto mb-6 leading-relaxed">{tagline}</p>
          <div className="text-left space-y-2.5 max-w-md mx-auto">
            {points.map((p) => (
              <div key={p} className="flex items-start gap-2.5 font-mono text-xs text-muted-foreground/90">
                <span className="mt-1.5 h-1 w-1 rounded-full bg-primary shrink-0" />
                <span className="leading-relaxed">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
