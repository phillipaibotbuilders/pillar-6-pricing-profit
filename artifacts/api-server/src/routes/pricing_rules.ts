import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, pricingRulesTable } from "@workspace/db";
import {
  CreatePricingRuleBody,
  UpdatePricingRuleBody,
  GetPricingRuleParams,
  UpdatePricingRuleParams,
  DeletePricingRuleParams,
} from "@workspace/api-zod";

const router = Router();

function formatRule(row: typeof pricingRulesTable.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    appliesToCategory: row.appliesToCategory ?? null,
    basisType: row.basisType,
    minimumCharge:
      row.minimumCharge != null ? parseFloat(row.minimumCharge) : null,
    markupGuidance: row.markupGuidance ?? null,
    notes: row.notes ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

router.get("/pricing-rules", async (req, res) => {
  const rows = await db.select().from(pricingRulesTable);
  res.json(rows.map(formatRule));
});

router.post("/pricing-rules", async (req, res) => {
  const parsed = CreatePricingRuleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const data = parsed.data;
  const [row] = await db
    .insert(pricingRulesTable)
    .values({
      name: data.name,
      appliesToCategory: data.appliesToCategory ?? null,
      basisType: data.basisType,
      minimumCharge:
        data.minimumCharge != null ? String(data.minimumCharge) : null,
      markupGuidance: data.markupGuidance ?? null,
      notes: data.notes ?? null,
    })
    .returning();

  res.status(201).json(formatRule(row));
});

router.get("/pricing-rules/:id", async (req, res) => {
  const params = GetPricingRuleParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [row] = await db
    .select()
    .from(pricingRulesTable)
    .where(eq(pricingRulesTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatRule(row));
});

router.put("/pricing-rules/:id", async (req, res) => {
  const params = UpdatePricingRuleParams.safeParse({
    id: Number(req.params.id),
  });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdatePricingRuleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const data = parsed.data;
  const updates: Partial<typeof pricingRulesTable.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (data.name !== undefined) updates.name = data.name;
  if (data.appliesToCategory !== undefined)
    updates.appliesToCategory = data.appliesToCategory ?? null;
  if (data.basisType !== undefined) updates.basisType = data.basisType;
  if (data.minimumCharge !== undefined)
    updates.minimumCharge =
      data.minimumCharge != null ? String(data.minimumCharge) : null;
  if (data.markupGuidance !== undefined)
    updates.markupGuidance = data.markupGuidance ?? null;
  if (data.notes !== undefined) updates.notes = data.notes ?? null;

  const [row] = await db
    .update(pricingRulesTable)
    .set(updates)
    .where(eq(pricingRulesTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatRule(row));
});

router.delete("/pricing-rules/:id", async (req, res) => {
  const params = DeletePricingRuleParams.safeParse({
    id: Number(req.params.id),
  });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db
    .delete(pricingRulesTable)
    .where(eq(pricingRulesTable.id, params.data.id));
  res.status(204).end();
});

export default router;
