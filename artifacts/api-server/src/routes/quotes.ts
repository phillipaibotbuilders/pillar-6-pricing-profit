import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, quotesTable } from "@workspace/db";
import {
  CreateQuoteBody,
  UpdateQuoteBody,
  UpdateQuoteStatusBody,
  GetQuoteParams,
  UpdateQuoteParams,
  DeleteQuoteParams,
  UpdateQuoteStatusParams,
  ListQuotesQueryParams,
} from "@workspace/api-zod";

const router = Router();

function calcMargins(row: {
  labourEstimate: string;
  materialsEstimate: string;
  otherCosts: string;
  finalQuotePrice: string | null;
  targetSellPrice: string | null;
}) {
  const labour = parseFloat(row.labourEstimate) || 0;
  const materials = parseFloat(row.materialsEstimate) || 0;
  const other = parseFloat(row.otherCosts) || 0;
  const cost = labour + materials + other;

  const quotePrice =
    row.finalQuotePrice != null
      ? parseFloat(row.finalQuotePrice)
      : row.targetSellPrice != null
        ? parseFloat(row.targetSellPrice)
        : null;

  const grossProfit = quotePrice != null ? quotePrice - cost : 0;
  const grossMarginPercent =
    quotePrice != null && quotePrice > 0
      ? (grossProfit / quotePrice) * 100
      : 0;

  return {
    expectedCostTotal: cost,
    expectedGrossProfit: grossProfit,
    expectedGrossMarginPercent: grossMarginPercent,
  };
}

function formatQuote(row: typeof quotesTable.$inferSelect) {
  const margins = calcMargins(row);
  return {
    id: row.id,
    title: row.title,
    linkedJobId: row.linkedJobId ?? null,
    category: row.category,
    labourEstimate: parseFloat(row.labourEstimate),
    materialsEstimate: parseFloat(row.materialsEstimate),
    otherCosts: parseFloat(row.otherCosts),
    targetSellPrice:
      row.targetSellPrice != null ? parseFloat(row.targetSellPrice) : null,
    finalQuotePrice:
      row.finalQuotePrice != null ? parseFloat(row.finalQuotePrice) : null,
    expectedCostTotal: margins.expectedCostTotal,
    expectedGrossProfit: margins.expectedGrossProfit,
    expectedGrossMarginPercent: margins.expectedGrossMarginPercent,
    status: row.status,
    notes: row.notes ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

router.get("/quotes", async (req, res) => {
  const query = ListQuotesQueryParams.safeParse(req.query);
  const status = query.success ? query.data.status : undefined;

  const rows = status
    ? await db.select().from(quotesTable).where(eq(quotesTable.status, status))
    : await db.select().from(quotesTable);

  res.json(rows.map(formatQuote));
});

router.post("/quotes", async (req, res) => {
  const parsed = CreateQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const data = parsed.data;
  const [row] = await db
    .insert(quotesTable)
    .values({
      title: data.title,
      linkedJobId: data.linkedJobId ?? null,
      category: data.category,
      labourEstimate: String(data.labourEstimate),
      materialsEstimate: String(data.materialsEstimate),
      otherCosts: String(data.otherCosts),
      targetSellPrice:
        data.targetSellPrice != null ? String(data.targetSellPrice) : null,
      finalQuotePrice:
        data.finalQuotePrice != null ? String(data.finalQuotePrice) : null,
      notes: data.notes ?? null,
    })
    .returning();

  res.status(201).json(formatQuote(row));
});

router.get("/quotes/summary", async (req, res) => {
  const rows = await db.select().from(quotesTable);

  const byStatusMap: Record<
    string,
    { count: number; totalValue: number }
  > = {};

  let totalValue = 0;
  let totalWonValue = 0;
  let totalCostValue = 0;
  let marginSum = 0;
  let marginCount = 0;

  for (const row of rows) {
    const fmt = formatQuote(row);
    const quotePrice = fmt.finalQuotePrice ?? fmt.targetSellPrice ?? 0;

    totalValue += quotePrice;
    totalCostValue += fmt.expectedCostTotal;

    if (fmt.status === "won") {
      totalWonValue += quotePrice;
    }

    if (quotePrice > 0) {
      marginSum += fmt.expectedGrossMarginPercent;
      marginCount++;
    }

    if (!byStatusMap[fmt.status]) {
      byStatusMap[fmt.status] = { count: 0, totalValue: 0 };
    }
    byStatusMap[fmt.status].count++;
    byStatusMap[fmt.status].totalValue += quotePrice;
  }

  const statuses = [
    "draft",
    "reviewed",
    "ready_to_send",
    "sent",
    "won",
    "lost",
  ] as const;

  const byStatus = statuses.map((s) => ({
    status: s,
    count: byStatusMap[s]?.count ?? 0,
    totalValue: byStatusMap[s]?.totalValue ?? 0,
  }));

  res.json({
    totalQuotes: rows.length,
    totalValue,
    totalWonValue,
    totalCostValue,
    averageMargin: marginCount > 0 ? marginSum / marginCount : 0,
    byStatus,
  });
});

router.get("/quotes/:id", async (req, res) => {
  const params = GetQuoteParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [row] = await db
    .select()
    .from(quotesTable)
    .where(eq(quotesTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatQuote(row));
});

router.put("/quotes/:id", async (req, res) => {
  const params = UpdateQuoteParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const data = parsed.data;
  const updates: Partial<typeof quotesTable.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (data.title !== undefined) updates.title = data.title;
  if (data.linkedJobId !== undefined)
    updates.linkedJobId = data.linkedJobId ?? null;
  if (data.category !== undefined) updates.category = data.category;
  if (data.labourEstimate !== undefined)
    updates.labourEstimate = String(data.labourEstimate);
  if (data.materialsEstimate !== undefined)
    updates.materialsEstimate = String(data.materialsEstimate);
  if (data.otherCosts !== undefined)
    updates.otherCosts = String(data.otherCosts);
  if (data.targetSellPrice !== undefined)
    updates.targetSellPrice =
      data.targetSellPrice != null ? String(data.targetSellPrice) : null;
  if (data.finalQuotePrice !== undefined)
    updates.finalQuotePrice =
      data.finalQuotePrice != null ? String(data.finalQuotePrice) : null;
  if (data.status !== undefined) updates.status = data.status;
  if (data.notes !== undefined) updates.notes = data.notes ?? null;

  const [row] = await db
    .update(quotesTable)
    .set(updates)
    .where(eq(quotesTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatQuote(row));
});

router.delete("/quotes/:id", async (req, res) => {
  const params = DeleteQuoteParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(quotesTable).where(eq(quotesTable.id, params.data.id));
  res.status(204).end();
});

router.patch("/quotes/:id/status", async (req, res) => {
  const params = UpdateQuoteStatusParams.safeParse({
    id: Number(req.params.id),
  });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateQuoteStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [row] = await db
    .update(quotesTable)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(quotesTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatQuote(row));
});

export default router;
