import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateQuote, getListQuotesQueryKey, getGetQuoteSummaryQueryKey } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { MarginDisplay, formatCurrency } from "@/components/shared";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.string().min(1, "Category is required"),
  linkedJobId: z.string().optional(),
  labourEstimate: z.coerce.number().min(0),
  materialsEstimate: z.coerce.number().min(0),
  otherCosts: z.coerce.number().min(0),
  targetSellPrice: z.coerce.number().optional(),
  finalQuotePrice: z.coerce.number().optional(),
  notes: z.string().optional(),
});

export default function CreateQuote() {
  const [_, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      category: "",
      linkedJobId: "",
      labourEstimate: 0,
      materialsEstimate: 0,
      otherCosts: 0,
      targetSellPrice: 0,
      finalQuotePrice: 0,
      notes: "",
    }
  });

  const labour = form.watch("labourEstimate") || 0;
  const materials = form.watch("materialsEstimate") || 0;
  const other = form.watch("otherCosts") || 0;
  const targetSell = form.watch("targetSellPrice") || 0;
  const finalPrice = form.watch("finalQuotePrice") || 0;

  const totalCost = labour + materials + other;
  const revenue = finalPrice > 0 ? finalPrice : targetSell;
  const grossProfit = revenue - totalCost;
  const marginPercent = revenue > 0 ? (grossProfit / revenue) * 100 : 0;

  const createQuote = useCreateQuote();

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createQuote.mutate({
      data: {
        ...data,
        targetSellPrice: data.targetSellPrice || null,
        finalQuotePrice: data.finalQuotePrice || null,
        linkedJobId: data.linkedJobId || null,
        notes: data.notes || null,
      }
    }, {
      onSuccess: (quote) => {
        queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey({}) });
        queryClient.invalidateQueries({ queryKey: getGetQuoteSummaryQueryKey() });
        toast({ title: "Quote scenario created", description: "Scenario has been saved." });
        setLocation(`/quotes/${quote.id}`);
      },
      onError: () => {
        toast({ title: "Error", description: "Could not create quote scenario", variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-serif mb-8">Create Quote Scenario</h1>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="space-y-6">
                <div className="bg-card border border-border p-6 rounded-sm space-y-4">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-4">Details</h2>
                  
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs">Scenario Title</FormLabel>
                      <FormControl><Input {...field} className="font-mono text-sm" placeholder="e.g. Acme Corp HVAC Install" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="category" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs">Category</FormLabel>
                        <FormControl><Input {...field} className="font-mono text-sm" placeholder="e.g. Commercial" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="linkedJobId" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs">Job ID (Optional)</FormLabel>
                        <FormControl><Input {...field} className="font-mono text-sm" placeholder="e.g. JOB-123" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                <div className="bg-card border border-border p-6 rounded-sm space-y-4">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-4">Cost Inputs</h2>
                  
                  <FormField control={form.control} name="labourEstimate" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs">Labour Estimate</FormLabel>
                      <FormControl><Input type="number" {...field} className="font-mono text-sm" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="materialsEstimate" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs">Materials Estimate</FormLabel>
                        <FormControl><Input type="number" {...field} className="font-mono text-sm" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="otherCosts" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs">Other Costs</FormLabel>
                        <FormControl><Input type="number" {...field} className="font-mono text-sm" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-card border border-border p-6 rounded-sm space-y-4">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-4">Pricing</h2>
                  
                  <FormField control={form.control} name="targetSellPrice" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs">Target Sell Price</FormLabel>
                      <FormControl><Input type="number" {...field} className="font-mono text-sm" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="finalQuotePrice" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-primary">Final Quote Price</FormLabel>
                      <FormControl><Input type="number" {...field} className="font-mono text-sm border-primary/50 focus-visible:ring-primary" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="bg-secondary/50 border border-border p-6 rounded-sm">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground border-b border-border/50 pb-2 mb-4">Live Calculation</h2>
                  
                  <div className="space-y-3 font-mono text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Cost</span>
                      <span>{formatCurrency(totalCost)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground border-b border-border/50 pb-3">
                      <span>Revenue</span>
                      <span>{formatCurrency(revenue)}</span>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-muted-foreground">Gross Profit</span>
                      <span className={grossProfit >= 0 ? "text-green-500" : "text-destructive"}>{formatCurrency(grossProfit)}</span>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-muted-foreground">Margin %</span>
                      <MarginDisplay margin={marginPercent} />
                    </div>
                  </div>
                </div>

                <div className="bg-card border border-border p-6 rounded-sm">
                  <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs">Notes & Assumptions</FormLabel>
                      <FormControl><Textarea {...field} className="font-mono text-sm min-h-[100px] resize-y" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-border">
              <Button type="submit" disabled={createQuote.isPending} className="font-mono uppercase tracking-wider text-xs">
                {createQuote.isPending ? "Saving..." : "Save Scenario"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </Layout>
  );
}
