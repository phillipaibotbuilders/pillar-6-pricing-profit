import { useListPricingRules, useCreatePricingRule, useUpdatePricingRule, useDeletePricingRule, getListPricingRulesQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { BasisType } from "@workspace/api-client-react";
import { formatCurrency } from "@/components/shared";

const ruleSchema = z.object({
  name: z.string().min(1, "Name required"),
  appliesToCategory: z.string().optional(),
  basisType: z.enum(["fixed", "hourly", "per_unit", "percentage"] as const),
  minimumCharge: z.coerce.number().optional(),
  markupGuidance: z.string().optional(),
  notes: z.string().optional(),
});

function RuleForm({ defaultValues, onSubmit, submitText }: any) {
  const form = useForm<z.infer<typeof ruleSchema>>({
    resolver: zodResolver(ruleSchema),
    defaultValues
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem>
            <FormLabel className="font-mono text-xs">Rule Name</FormLabel>
            <FormControl><Input {...field} className="font-mono text-sm" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="appliesToCategory" render={({ field }) => (
            <FormItem>
              <FormLabel className="font-mono text-xs">Category</FormLabel>
              <FormControl><Input {...field} className="font-mono text-sm" placeholder="Optional" /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="basisType" render={({ field }) => (
            <FormItem>
              <FormLabel className="font-mono text-xs">Basis Type</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="font-mono text-sm"><SelectValue /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="fixed">Fixed</SelectItem>
                  <SelectItem value="hourly">Hourly</SelectItem>
                  <SelectItem value="per_unit">Per Unit</SelectItem>
                  <SelectItem value="percentage">Percentage</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <FormField control={form.control} name="minimumCharge" render={({ field }) => (
          <FormItem>
            <FormLabel className="font-mono text-xs">Minimum Charge</FormLabel>
            <FormControl><Input type="number" {...field} className="font-mono text-sm" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="markupGuidance" render={({ field }) => (
          <FormItem>
            <FormLabel className="font-mono text-xs">Markup Guidance</FormLabel>
            <FormControl><Input {...field} className="font-mono text-sm" placeholder="e.g. 20% on materials" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="notes" render={({ field }) => (
          <FormItem>
            <FormLabel className="font-mono text-xs">Notes</FormLabel>
            <FormControl><Textarea {...field} className="font-mono text-sm h-20" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <Button type="submit" className="w-full font-mono uppercase tracking-wider text-xs">{submitText}</Button>
      </form>
    </Form>
  );
}

export default function PricingRules() {
  const { data: rules, isLoading } = useListPricingRules({ query: { queryKey: getListPricingRulesQueryKey() } });
  const createRule = useCreatePricingRule();
  const updateRule = useUpdatePricingRule();
  const deleteRule = useDeletePricingRule();
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState<number | null>(null);

  const handleCreate = (data: z.infer<typeof ruleSchema>) => {
    createRule.mutate({
      data: {
        ...data,
        appliesToCategory: data.appliesToCategory || null,
        minimumCharge: data.minimumCharge || null,
        markupGuidance: data.markupGuidance || null,
        notes: data.notes || null,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPricingRulesQueryKey() });
        toast({ title: "Rule created" });
        setCreateOpen(false);
      }
    });
  };

  const handleUpdate = (id: number, data: z.infer<typeof ruleSchema>) => {
    updateRule.mutate({
      id,
      data: {
        ...data,
        appliesToCategory: data.appliesToCategory || null,
        minimumCharge: data.minimumCharge || null,
        markupGuidance: data.markupGuidance || null,
        notes: data.notes || null,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPricingRulesQueryKey() });
        toast({ title: "Rule updated" });
        setEditOpen(null);
      }
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this pricing rule?")) {
      deleteRule.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPricingRulesQueryKey() });
          toast({ title: "Rule deleted" });
        }
      });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-serif">Pricing Rules</h1>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-mono uppercase tracking-wider text-xs">Add Rule</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-serif">New Pricing Rule</DialogTitle>
            </DialogHeader>
            <RuleForm 
              defaultValues={{ name: "", appliesToCategory: "", basisType: "fixed", minimumCharge: 0, markupGuidance: "", notes: "" }}
              onSubmit={handleCreate}
              submitText="Create Rule"
            />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center font-mono py-12">Loading...</div>
      ) : rules?.length === 0 ? (
        <div className="text-center py-12 border border-border border-dashed rounded-sm">
          <p className="text-muted-foreground font-mono mb-4">No pricing rules defined.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rules?.map((rule) => (
            <div key={rule.id} className="bg-card border border-border p-5 rounded-sm">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-medium font-serif text-lg">{rule.name}</h3>
                <span className="text-xs bg-secondary px-2 py-1 rounded font-mono uppercase text-muted-foreground border border-border">{rule.basisType}</span>
              </div>
              
              <div className="space-y-2 mt-4 text-sm font-mono text-muted-foreground">
                {rule.appliesToCategory && (
                  <div className="flex justify-between">
                    <span>Category:</span>
                    <span className="text-foreground">{rule.appliesToCategory}</span>
                  </div>
                )}
                {rule.minimumCharge !== null && (
                  <div className="flex justify-between">
                    <span>Min Charge:</span>
                    <span className="text-foreground">{formatCurrency(rule.minimumCharge)}</span>
                  </div>
                )}
                {rule.markupGuidance && (
                  <div className="pt-2 border-t border-border/50">
                    <span className="block mb-1">Guidance:</span>
                    <span className="text-foreground">{rule.markupGuidance}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-6 pt-4 border-t border-border">
                <Dialog open={editOpen === rule.id} onOpenChange={(open) => setEditOpen(open ? rule.id : null)}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="flex-1 font-mono text-xs uppercase tracking-wider">Edit</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="font-serif">Edit Pricing Rule</DialogTitle>
                    </DialogHeader>
                    <RuleForm 
                      defaultValues={{ 
                        name: rule.name, 
                        appliesToCategory: rule.appliesToCategory || "", 
                        basisType: rule.basisType, 
                        minimumCharge: rule.minimumCharge || 0, 
                        markupGuidance: rule.markupGuidance || "", 
                        notes: rule.notes || "" 
                      }}
                      onSubmit={(data: z.infer<typeof ruleSchema>) => handleUpdate(rule.id, data)}
                      submitText="Save Changes"
                    />
                  </DialogContent>
                </Dialog>
                <Button variant="outline" size="sm" onClick={() => handleDelete(rule.id)} className="font-mono text-xs uppercase tracking-wider text-destructive hover:bg-destructive/10 hover:text-destructive border-border">
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
