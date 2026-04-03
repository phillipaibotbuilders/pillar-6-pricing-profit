import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useGetQuote, useUpdateQuote, useUpdateQuoteStatus, useDeleteQuote, getGetQuoteQueryKey, getListQuotesQueryKey, getGetQuoteSummaryQueryKey } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { MarginDisplay, formatCurrency, StatusBadge } from "@/components/shared";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useRef, useState } from "react";
import { QuoteStatus } from "@workspace/api-client-react";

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

export default function QuoteDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [_, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: quote, isLoading } = useGetQuote(id, { query: { enabled: !!id, queryKey: getGetQuoteQueryKey(id) } });
  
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

  const initializedForId = useRef<number | null>(null);

  useEffect(() => {
    if (quote && initializedForId.current !== id) {
      initializedForId.current = id;
      form.reset({
        title: quote.title,
        category: quote.category,
        linkedJobId: quote.linkedJobId || "",
        labourEstimate: quote.labourEstimate,
        materialsEstimate: quote.materialsEstimate,
        otherCosts: quote.otherCosts,
        targetSellPrice: quote.targetSellPrice || 0,
        finalQuotePrice: quote.finalQuotePrice || 0,
        notes: quote.notes || "",
      });
    }
  }, [quote, id, form]);

  const updateQuote = useUpdateQuote();
  const updateStatus = useUpdateQuoteStatus();
  const deleteQuote = useDeleteQuote();

  const labour = form.watch("labourEstimate") || 0;
  const materials = form.watch("materialsEstimate") || 0;
  const other = form.watch("otherCosts") || 0;
  const targetSell = form.watch("targetSellPrice") || 0;
  const finalPrice = form.watch("finalQuotePrice") || 0;

  const totalCost = labour + materials + other;
  const revenue = finalPrice > 0 ? finalPrice : targetSell;
  const grossProfit = revenue - totalCost;
  const marginPercent = revenue > 0 ? (grossProfit / revenue) * 100 : 0;

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    updateQuote.mutate({
      id,
      data: {
        ...data,
        targetSellPrice: data.targetSellPrice || null,
        finalQuotePrice: data.finalQuotePrice || null,
        linkedJobId: data.linkedJobId || null,
        notes: data.notes || null,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey({}) });
        queryClient.invalidateQueries({ queryKey: getGetQuoteQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetQuoteSummaryQueryKey() });
        toast({ title: "Quote scenario updated", description: "Changes have been saved." });
      },
      onError: () => {
        toast({ title: "Error", description: "Could not update quote scenario", variant: "destructive" });
      }
    });
  };

  const handleStatusChange = (status: string) => {
    updateStatus.mutate({
      id,
      data: { status: status as QuoteStatus }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey({}) });
        queryClient.invalidateQueries({ queryKey: getGetQuoteQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetQuoteSummaryQueryKey() });
        toast({ title: "Status updated" });
      }
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this scenario?")) {
      deleteQuote.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey({}) });
          queryClient.invalidateQueries({ queryKey: getGetQuoteSummaryQueryKey() });
          toast({ title: "Quote scenario deleted" });
          setLocation("/quotes");
        }
      });
    }
  };

  if (isLoading || !quote) {
    return <Layout><div className="text-center font-mono py-12">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-serif">{quote.title}</h1>
            <p className="text-sm text-muted-foreground font-mono mt-1">
              "This is where pricing and profit become visible. It does not schedule, assign, or control work. It makes margin and quoting visible."
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={quote.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-[180px] font-mono text-sm">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="reviewed">Reviewed</SelectItem>
                <SelectItem value="ready_to_send">Ready to Send</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="won">Won</SelectItem>
                <SelectItem value="lost">Lost</SelectItem>
              </SelectContent>
            </Select>
            <StatusBadge status={quote.status} />
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="space-y-6">
                <div className="bg-card border border-border p-6 rounded-sm space-y-4">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mb-4">Details</h2>
                  
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs">Scenario Title</FormLabel>
                      <FormControl><Input {...field} className="font-mono text-sm" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="category" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs">Category</FormLabel>
                        <FormControl><Input {...field} className="font-mono text-sm" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="linkedJobId" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs">Job ID (Optional)</FormLabel>
                        <FormControl><Input {...field} className="font-mono text-sm" /></FormControl>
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

            <div className="flex justify-between pt-4 border-t border-border">
              <Button type="button" variant="destructive" onClick={handleDelete} className="font-mono uppercase tracking-wider text-xs">
                Delete
              </Button>
              <Button type="submit" disabled={updateQuote.isPending} className="font-mono uppercase tracking-wider text-xs">
                {updateQuote.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </Layout>
  );
}
