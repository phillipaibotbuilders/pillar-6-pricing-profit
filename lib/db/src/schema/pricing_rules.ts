import { pgTable, serial, text, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const basisTypeEnum = pgEnum("basis_type", [
  "fixed",
  "hourly",
  "per_unit",
  "percentage",
]);

export const pricingRulesTable = pgTable("pricing_rules", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  appliesToCategory: text("applies_to_category"),
  basisType: basisTypeEnum("basis_type").notNull(),
  minimumCharge: numeric("minimum_charge", { precision: 12, scale: 2 }),
  markupGuidance: text("markup_guidance"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertPricingRuleSchema = createInsertSchema(pricingRulesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPricingRule = z.infer<typeof insertPricingRuleSchema>;
export type PricingRule = typeof pricingRulesTable.$inferSelect;
