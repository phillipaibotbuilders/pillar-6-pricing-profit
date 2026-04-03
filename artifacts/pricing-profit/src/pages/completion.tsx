import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Completion() {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto mt-20 text-center">
        <h1 className="text-3xl font-serif tracking-tight mb-4">Now pricing is visible.</h1>
        <p className="text-lg text-muted-foreground mb-12 font-mono">
          You've seen what this piece of work costs, what it earns, and what it risks. 
          This does not decide what to charge. It shows you what your decision means.
        </p>

        <Button asChild size="lg" className="font-mono uppercase tracking-wider">
          <Link href="/quotes">Return to Quote Board</Link>
        </Button>
      </div>
    </Layout>
  );
}
