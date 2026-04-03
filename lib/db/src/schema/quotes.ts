import { pgTable, serial, text, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const quoteStatusEnum = pgEnum("quote_status", [
  "draft",
  "reviewed",
  "ready_to_send",
  "sent",
  "won",
  "lost",
]);

export const quotesTable = pgTable("quotes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  linkedJobId: text("linked_job_id"),
  category: text("category").notNull(),
  labourEstimate: numeric("labour_estimate", { precision: 12, scale: 2 }).notNull().default("0"),
  materialsEstimate: numeric("materials_estimate", { precision: 12, scale: 2 }).notNull().default("0"),
  otherCosts: numeric("other_costs", { precision: 12, scale: 2 }).notNull().default("0"),
  targetSellPrice: numeric("target_sell_price", { precision: 12, scale: 2 }),
  finalQuotePrice: numeric("final_quote_price", { precision: 12, scale: 2 }),
  status: quoteStatusEnum("status").notNull().default("draft"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertQuoteSchema = createInsertSchema(quotesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotesTable.$inferSelect;
