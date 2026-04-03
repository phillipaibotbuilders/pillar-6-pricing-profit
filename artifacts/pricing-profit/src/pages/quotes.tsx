import { useGetQuoteSummary, useListQuotes, getListQuotesQueryKey, getGetQuoteSummaryQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { StatusBadge, MarginDisplay, formatCurrency } from "@/components/shared";

export default function QuoteBoard() {
  const { data: summary } = useGetQuoteSummary({ query: { queryKey: getGetQuoteSummaryQueryKey() } });
  const { data: quotes, isLoading } = useListQuotes({}, { query: { queryKey: getListQuotesQueryKey({}) } });

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-serif">Quote Board</h1>
        <Button asChild className="font-mono uppercase tracking-wider text-xs">
          <Link href="/quotes/new">New Quote</Link>
        </Button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
          <div className="bg-card border border-border p-4 rounded-sm">
            <div className="text-xs text-muted-foreground font-mono uppercase mb-2">Total Quotes</div>
            <div className="text-2xl font-mono">{summary.totalQuotes}</div>
          </div>
          <div className="bg-card border border-border p-4 rounded-sm">
            <div className="text-xs text-muted-foreground font-mono uppercase mb-2">Pipeline Value</div>
            <div className="text-2xl font-mono">{formatCurrency(summary.totalValue)}</div>
          </div>
          <div className="bg-card border border-border p-4 rounded-sm">
            <div className="text-xs text-muted-foreground font-mono uppercase mb-2">Won Value</div>
            <div className="text-2xl font-mono">{formatCurrency(summary.totalWonValue)}</div>
          </div>
          <div className="bg-card border border-border p-4 rounded-sm">
            <div className="text-xs text-muted-foreground font-mono uppercase mb-2">Avg Margin</div>
            <div className="text-2xl font-mono"><MarginDisplay margin={summary.averageMargin} /></div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center text-muted-foreground font-mono py-12">Loading scenarios...</div>
      ) : quotes?.length === 0 ? (
        <div className="text-center py-12 border border-border border-dashed rounded-sm">
          <p className="text-muted-foreground font-mono mb-4">No quote scenarios exist.</p>
          <Button asChild variant="outline" className="font-mono uppercase text-xs">
            <Link href="/quotes/new">Create First Scenario</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quotes?.map((quote) => (
            <Link key={quote.id} href={`/quotes/${quote.id}`}>
              <div className="bg-card border border-border p-5 rounded-sm hover:border-primary/50 transition-colors cursor-pointer group">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-medium font-serif text-lg group-hover:text-primary transition-colors line-clamp-1">{quote.title}</h3>
                  <StatusBadge status={quote.status} />
                </div>
                <div className="space-y-2 text-sm font-mono text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Value:</span>
                    <span className="text-foreground">{formatCurrency(quote.finalQuotePrice || quote.targetSellPrice || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Margin:</span>
                    <MarginDisplay margin={quote.expectedGrossMarginPercent} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
