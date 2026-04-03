import { Link } from "wouter";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="container max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-mono font-medium tracking-tight">Pricing & Profit Control</h1>
          <nav className="flex items-center gap-6 text-sm font-mono">
            <Link href="/quotes" className="text-muted-foreground hover:text-primary transition-colors">Quotes</Link>
            <Link href="/pricing-rules" className="text-muted-foreground hover:text-primary transition-colors">Rules</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container max-w-5xl mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-border mt-auto py-8">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="text-sm text-muted-foreground font-mono space-y-1">
            <p>This shows pricing and margin. It does not control jobs or communication.</p>
            <p>If work needs updating → go to Work Control</p>
            <p>If communication is required → go to Customer Response</p>
            <p>If time assumptions need checking → go to Time Control</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
