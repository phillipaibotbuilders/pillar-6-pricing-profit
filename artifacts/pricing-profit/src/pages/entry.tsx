import { useEffect } from "react";
import { useListQuotes, getListQuotesQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";

export default function EntryScreen() {
  const [_, setLocation] = useLocation();
  const { data: quotes, isLoading } = useListQuotes({}, { query: { queryKey: getListQuotesQueryKey({}) } });

  useEffect(() => {
    if (!isLoading && quotes && quotes.length > 0) {
      setLocation("/quotes");
    }
  }, [isLoading, quotes, setLocation]);

  if (isLoading) return null;
  if (quotes && quotes.length > 0) return null;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto mt-20">
        <h1 className="text-3xl font-serif tracking-tight mb-4">Your Pricing & Profit Control System</h1>
        <p className="text-lg text-muted-foreground mb-12 font-mono">This is where pricing becomes controlled and visible.</p>

        <div className="bg-card border border-border p-8 rounded-md mb-8">
          <h2 className="text-lg font-medium font-mono mb-6 uppercase tracking-wider text-muted-foreground">Setup Checklist</h2>
          <ul className="space-y-4 font-mono">
            <li className="flex items-start gap-3">
              <div className="w-5 h-5 border border-border rounded flex items-center justify-center mt-0.5" />
              <span>Create one real quote scenario</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-5 h-5 border border-border rounded flex items-center justify-center mt-0.5" />
              <span>Review one margin</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-5 h-5 border border-border rounded flex items-center justify-center mt-0.5" />
              <span>Mark one quote as ready</span>
            </li>
          </ul>
        </div>

        <p className="text-sm text-muted-foreground font-mono mb-8">This is not accounting. This is commercial control.</p>

        <Button asChild size="lg" className="font-mono uppercase tracking-wider w-full sm:w-auto">
          <Link href="/quotes">Go to Quote Board</Link>
        </Button>
      </div>
    </Layout>
  );
}
