# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Product: Pricing & Profit Control (Pillar 6)

A dark-mode, mobile-first commercial control system for independent business owners to make pricing and profit visible. Not accounting, not invoicing — pure commercial control.

### Features
- Quote Scenarios: create, view, edit with live margin/profit calculations
- Status flow: Draft → Reviewed → Ready to Send → Sent → Won/Lost
- Quote Board grouped by status with summary (total value, won value, avg margin)
- Pricing Rules: reusable rules per category with basis type and markup guidance
- Completion Bridge: intentional boundary language screen
- Connection Footer: links to Work Control, Customer Response, Time Control
- Dark mode only, monospace accent typography, teal accent color

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, Tailwind CSS, wouter, React Query, shadcn/ui

## DB Schema
- `quotes` table (quote_status enum): title, category, labour/materials/other costs, target/final price, status, notes
- `pricing_rules` table (basis_type enum): name, category, basis type, minimum charge, markup guidance

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
