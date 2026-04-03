import { Badge } from "@/components/ui/badge";

const statusConfig = {
  draft: { label: "Draft", className: "bg-muted text-muted-foreground border-transparent" },
  reviewed: { label: "Reviewed", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  ready_to_send: { label: "Ready to Send", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  sent: { label: "Sent", className: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
  won: { label: "Won", className: "bg-primary/10 text-primary border-primary/20" },
  lost: { label: "Lost", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

export function StatusBadge({ status }: { status: keyof typeof statusConfig }) {
  const config = statusConfig[status];
  return (
    <Badge variant="outline" className={`font-mono text-xs ${config.className}`}>
      {config.label}
    </Badge>
  );
}

export function MarginDisplay({ margin }: { margin: number }) {
  let colorClass = "text-destructive";
  if (margin > 20) colorClass = "text-green-500";
  else if (margin >= 10) colorClass = "text-yellow-500";

  return (
    <span className={`font-mono ${colorClass}`}>
      {margin.toFixed(1)}%
    </span>
  );
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}
