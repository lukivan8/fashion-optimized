# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

<!-- convex-ai-start -->
This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read `convex/_generated/ai/guidelines.md` first** for important guidelines on how to correctly use Convex APIs and patterns. The file contains rules that override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running `npx convex ai-files install`.
<!-- convex-ai-end -->

## External Libraries & Documentation

Before writing code that uses any external library, SDK, or framework (Expo, React Native, Convex, expo-router, react-native-reanimated, etc.) — **always fetch current docs via context7 first**:

1. Resolve the library ID: `mcp__context7__resolve-library-id` with the library name
2. Fetch relevant docs: `mcp__context7__query-docs` with the resolved ID and a topic query

This applies even to well-known APIs — training data may be outdated. Do not rely on memory alone for any library-specific syntax, configuration, or version-specific behavior.

## Workflow Orchestration

Read `.ai/workflow_orchestration.md` before starting any non-trivial task. Key rules:
- Enter plan mode for tasks with 3+ steps or architectural decisions
- Use subagents for research and parallel analysis
- After any user correction, update `.ai/lessons.md`
- Never mark a task complete without proving it works

## Project: AVISHU Superapp

A fashion franchise management superapp (hackathon MVP) with three roles:
- **Client** — browses catalog, places orders, tracks status
- **Franchisee** — manages orders via kanban dashboard
- **Production (Цех)** — works the production queue

**Killer Feature: Ready-to-Stitch** — products with `autoAccept: true` skip franchisee confirmation and go directly to production.

## Commands

```bash
# Install dependencies
npm install

# Start app (Expo)
npx expo start

# Start on specific platform
npm run ios
npm run android
npm run web

# Lint
npm run lint

# Start Convex backend (separate terminal)
npx convex dev

# Seed demo data (run once)
# Execute convex/seed.ts via Convex dashboard or npx convex run seed
```

## Architecture

**Stack:** React Native (Expo 55 canary) + Convex backend + file-based routing via `expo-router`

```
convex/           — Convex backend
  schema.ts       — DB schema (users, products, orders)
  orders.ts       — order mutations/queries
  products.ts     — catalog queries
  seed.ts         — demo data

src/app/
  (auth)/login.tsx
  client/         — Client role screens (Dev 2)
  franchisee/     — Franchisee dashboard + kanban (Dev 1)
  production/     — Production queue screen (Dev 1)

src/components/   — Shared UI components
src/constants/avishu-theme.ts — Design tokens (black/white, uppercase, minimal rounding)
```

## Convex Schema Summary

Three tables: `users` (role: client/franchisee/production), `products` (type: in_stock/preorder, autoAccept flag), `orders` (status: placed→confirmed→in_production→done, indexed by_status).

## Design System

Minimal luxury aesthetic: black `#000000` / white `#FFFFFF`, UPPERCASE typography, `borderRadius: 2`, `borderWidth: 1`. Tokens live in `constants/theme.ts` — both devs must use them.

## Real-time Subscriptions

All screens use `useQuery(api.orders.getOrdersByStatus, { status: "..." })` for live updates. New orders appear without reload. Status changes propagate instantly across all three role views.

## Demo Credentials

All users share password `avishu2024`. Seed users: `client@demo.com`, `franchisee@demo.com`, `production@demo.com`.
