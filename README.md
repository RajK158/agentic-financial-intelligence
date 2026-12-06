# Personal Financial Intelligence & Investigation Platform

Understand where your money goes, verify financial activity, discover relevant savings opportunities, and explore future financial decisions — all in one consumer-facing application.

> **Project status:** Planning and initial setup. The capabilities, architecture, and technology choices below describe the intended product; they are not yet implemented or benchmarked.

## Overview

Consumers manage money across multiple bank accounts, credit cards, payment services, and merchants. Financial records are fragmented, transfers can obscure actual spending, refunds and billing errors can go unnoticed, and personalized card offers often expire unused.

This full-stack platform combines financial reconciliation, anomaly detection, evidence-grounded AI investigations, cash-flow simulation, and personalized rewards intelligence. It is designed to help individuals understand their past spending, verify present financial activity, and evaluate future scenarios.

## Planned features

| Module | What it does |
| --- | --- |
| Financial dashboard | Consolidates balances, income, expenses, liabilities, transaction history, and open investigations across imported accounts. |
| Intelligent document ingestion | Imports CSV and OFX statements, validates and normalizes records, and extracts supported information from receipts and financial documents. |
| Reconciliation engine | Matches internal transfers, credit-card payments, and related transactions to avoid double-counting; exposes uncertain matches for review. |
| Anomaly detection | Flags potential duplicate charges, unexpected fees, recurring-charge changes, missing or incomplete refunds, and charges after cancellation. |
| Agentic financial investigation | Examines transactions and supporting documents, evaluates competing explanations, and generates evidence-backed findings with explicit uncertainty. |
| Financial scenario simulator | Models cash flow under configurable income, expense, purchase, debt, and employment scenarios; clearly exposes assumptions. |
| Credit-card intelligence | Tracks supported promotional terms, welcome bonuses, statement credits, eligibility, spending requirements, and expiration dates. |
| Personalized offers and cashback | Surfaces relevant bank and credit-card offers, coupons, merchant discounts, and limited-time cashback opportunities associated with the user's accounts. |

### Personalized offers and cashback

A user may have a targeted offer for $100 cashback after spending $500 on eligible groceries, yet overlook it in a banking app or email.

The planned rewards engine will:

- Maintain an offer catalog with issuer, card, merchant or category, eligibility conditions, activation requirements, spending threshold, reward cap, expiration date, and source evidence.
- Import user-provided offer terms, confirmations, and supported authorized sources; distinguish personalized offers from publicly available promotions.
- Match offers to owned cards and relevant spending categories, and show eligible cards and estimated benefits for intended purchases.
- Track qualifying spending, remaining requirements, activation status, deadlines, and expected versus posted rewards.
- Surface relevant opportunities and optional expiry reminders without encouraging unnecessary spending.
- Detect overlapping offers and evaluate stacking only when the documented terms explicitly permit it.
- Flag uncertain eligibility, stale terms, or missing credits for review rather than guaranteeing a reward.

The MVP will use synthetic and manually entered offers. Automated issuer integrations, inbox ingestion, and live coupon discovery depend on supported APIs, authorization, and reliable source coverage.

### Example investigation

A merchant confirms a $300 refund, but the user's imported statements contain only a matching $180 credit. The investigation engine searches related records, checks possible split refunds or documented adjustments, and reports the $120 unreconciled difference with supporting evidence. If the records cannot establish the cause, it explicitly says so.

## Proposed architecture

```mermaid
flowchart TD
    UI["Next.js web application"] --> API["FastAPI backend"]
    API --> DB["PostgreSQL"]
    API --> JOBS["Background jobs"]
    JOBS --> ING["Document ingestion and normalization"]
    ING --> REC["Transaction reconciliation"]
    REC --> ANOM["Anomaly detection"]
    REC --> OFF["Offers and financial rules engine"]
    REC --> SIM["Scenario simulation engine"]
    API --> SUP["Agent orchestrator"]
    SUP --> DOC["Document agent"]
    SUP --> INV["Investigation agent"]
    SUP --> FIN["Financial tool execution"]
    FIN --> REC
    FIN --> OFF
    FIN --> SIM
    DOC --> VERIFY["Deterministic verification"]
    INV --> VERIFY
    FIN --> VERIFY
    ANOM --> VERIFY
    VERIFY --> DB
    API --> UI
```

A modular monolith with isolated domain modules and background workers will be the initial architecture. Additional services will be introduced only when justified by operational requirements.

## Agentic AI

The planned AI layer uses a supervisor to coordinate bounded document, reconciliation, investigation, and simulation workflows. Agents retrieve source records, select approved read-only tools, and explain findings. Financial calculations, matching constraints, and eligibility rules are executed by deterministic software rather than invented by language models.

Gemini is the initial model provider. A provider-independent interface will allow later integration of OpenAI and optional local models. Persistent investigation state, tool permissions, structured outputs, execution limits, and evidence validation will support reliable workflows.

## Proposed technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS, Recharts, React Flow |
| Backend | Python, FastAPI, Pydantic |
| Persistence | PostgreSQL, SQLAlchemy, Alembic |
| Background processing | Redis, Celery |
| Financial computing | Decimal / integer-cent arithmetic, Pandas, NumPy, NetworkX, OR-Tools where justified |
| Anomaly detection | Statistical rules; scikit-learn where useful |
| AI orchestration | LangGraph, Gemini API; optional OpenAI and local model adapters |
| Document processing | CSV/OFX parsers, PyMuPDF for supported PDFs |
| Banking integration | Plaid Sandbox (optional development integration) |
| Quality and delivery | Pytest, Hypothesis, Playwright, Docker, GitHub Actions, OpenTelemetry |

## Engineering and security principles

- Use exact decimal or integer-cent arithmetic for monetary calculations.
- Preserve source provenance, import idempotency, transaction relationships, and auditable investigation history.
- Keep ambiguous matches, missing evidence, and unconfirmed offer eligibility visible.
- Validate extracted terms before evaluating financial rules; never treat model output as financial truth.
- Isolate user data, restrict agent tool access, redact sensitive information, and require user review for consequential actions.
- Prioritize synthetic demonstration data until privacy and security controls are implemented and tested.

## Evaluation

A reproducible synthetic benchmark will compare reconciliation and investigation results against rule-based and LLM-only baselines. Planned measurements include matching precision and recall, anomaly false positives, exact financial arithmetic, evidence citation accuracy, correct abstention on ambiguous cases, offer eligibility and reward calculation accuracy, processing throughput, investigation latency, and AI execution cost.

No performance or accuracy results are claimed before implementation and evaluation.

## Development roadmap

1. Define account, transaction, offer, and evidence schemas; create synthetic fixtures and correctness tests.
2. Implement statement ingestion, normalization, persistence, and reconciliation.
3. Build anomaly detection, financial dashboards, and case-management interfaces.
4. Implement evidence-grounded agentic investigations and deterministic verification.
5. Add cash-flow simulation and a limited rewards and offer-tracking engine.
6. Expand supported offer rules and document formats, evaluate reliability, add security controls, and deploy a synthetic public demo.

The initial MVP prioritizes CSV/OFX imports, reconciliation, common anomalies, a focused investigation workflow, basic cash-flow scenarios, and manually entered or synthetic offers. Broad issuer integrations, automatic email access, advanced credit-card interest calculations, and multiple production model providers are later milestones.

## References and inspiration

- [Actual Budget](https://github.com/actualbudget/actual) — financial data integrity and personal finance architecture.
- [Wealthfolio](https://github.com/wealthfolio/wealthfolio) — consumer financial interfaces and analytics.
- [Personal Finance Agent](https://github.com/albeorla/personal-finance-agent) — tool-based financial investigation.

These projects are architectural references, not dependencies or claims of shared implementation.

## Disclaimer

This project is an engineering application in development, not a bank, financial advisor, or payment service. Financial findings and offer estimates are informational, depend on available records and documented terms, and may require independent confirmation. The application will not execute payments or guarantee rewards, refunds, or financial outcomes. Do not upload confidential financial records until the security and privacy design has been implemented and evaluated.
