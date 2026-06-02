# Disclaimer

> This repository is my personal working copy based on course material for the Anthropic course [Claude Code in Action](https://anthropic.skilljar.com/claude-code-in-action) on Skilljar. It is not an official Anthropic source or endorsed resource for your training.

## About this repository

This is a tutorial project I downloaded while working through the Anthropic *Claude Code in Action* certification. It is an e-commerce data-utilities project that exposes query functions against a SQLite database (TypeScript).

## Findings: known internal problems

While working in this repository I found that it has some internal inconsistencies and appears to be outdated:

- **The query functions don't match the database schema.** The database is created entirely from `createSchema()` in `src/schema.ts` (there is no checked-in `.db` file). That schema defines, for example, `orders.id`, `orders.created_at`, and `customers.id`. However, the functions in `src/queries/` are written against an **older, different naming convention** — `orders.order_id`, `orders.order_date`, `customers.customer_id`, etc.
- **Consequence:** because those column names don't exist in the schema the DB is actually built from, the affected queries will throw SQL errors at runtime. This isn't isolated to one file — the stale convention appears across most of the query modules.
- **Net:** the queries layer looks stale relative to `schema.ts`, so treat the existing query functions as illustrative rather than runnable as-is.

## What I changed

- **Added a `verbose` parameter to `createSchema`** (`src/schema.ts`) so schema-creation logging can be toggled on or off.
- **Added a dummy `slack.ts`** (`src/slack.ts`) — a minimal Slack integration (`sendSlackMessage`) that posts to a channel via the Slack Web API using a `SLACK_BOT_TOKEN`. It is a placeholder/example and is not wired up to a real Slack workspace.
