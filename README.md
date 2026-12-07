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
    USER["User / browser"] --> UI["Next.js frontend"]
    UI -->|"Sign in"| AUTH["Identity provider / auth module"]
    UI -->|"Authenticated REST API"| API["FastAPI backend"]
    API --> ACCESS["Authentication, authorization and validation"]
    AUTH -.->|"Identity and token validation"| ACCESS
    ACCESS --> DOMAIN["Financial domain services"]
    ACCESS --> AGENT["LangGraph agent orchestrator"]
    ACCESS --> JOBS["Background worker / scheduler"]
    AGENT -->|"Scoped tool calls"| MCP["Financial MCP server"]
    MCP --> DOMAIN
    JOBS --> DOMAIN
    JOBS --> CONNECT["Authorized data connectors"]
    CONNECT --> ING["Ingestion and normalization"]
    ING --> DOMAIN
    DOMAIN --> REC["Reconciliation and anomaly detection"]
    DOMAIN --> RULES["Offers and financial rules"]
    DOMAIN --> SIM["Cash-flow simulation"]
    DOMAIN --> VERIFY["Evidence verification"]
    DOMAIN --> DAL["Data access layer"]
    DAL --> DB[("PostgreSQL")]
    JOBS --> CACHE[("Redis")]
```

The initial architecture is a modular backend with a separate web frontend, background worker, and a restricted MCP tool interface. Authentication and identity configuration will have a dedicated boundary; a standalone auth service is optional, not a prerequisite. Financial domain services share a consistent data-access layer. Services will be separated for independent deployment or scaling only when justified, rather than introducing unnecessary distributed-system complexity.

### API design and integration

- Versioned REST endpoints under `/api/v1` with Pydantic request and response schemas, consistent error responses, and pagination where needed.
- OpenAPI contracts and Swagger UI generated by FastAPI; document authentication, request formats, and error responses.
- Postman collections and local environments for manual API and authorization testing, alongside automated API and end-to-end tests.
- Explicit CORS allowlists for trusted frontend origins; no wildcard origins for credentialed browser requests. CORS is not an authentication or authorization mechanism.
- Environment-based service URLs, configuration, and secrets; no hard-coded credentials or secrets committed to Git.

### Planned repository layout

The following is a proposed structure, not a list of existing implementation directories.

```text
frontend/          Next.js application and API client
auth/              Identity configuration and authentication tests
backend/           FastAPI application
  api/             REST routes and middleware
  security/        Access policies and request validation
  models/          Persistence models
  schemas/         API and domain schemas
  database/        Connection management and migrations
  repositories/    Data-access layer
  engines/         Reconciliation, anomalies, simulation and rewards
  agents/          Investigation workflows and model adapters
  workers/         Background jobs and scheduling
  tests/           Backend unit and integration tests
mcp-server/        Financial tool contracts and MCP adapter
connectors/        External data-source adapters and ingestion contracts
benchmarks/        Synthetic fixtures and evaluation harness
postman/           API collections and environment templates
infrastructure/    Container and deployment configuration
docs/              System design, architecture, workflows and API design
.github/workflows/ Continuous integration
.env.example       Non-secret configuration template
docker-compose.yml Local development environment
README.md
```

### Proposed local development addresses

| Component | Address / port |
| --- | --- |
| Frontend | `http://localhost:3000` |
| Auth service (only if deployed separately) | `http://localhost:3002` |
| Backend REST API | `http://localhost:9000` |
| Swagger UI | `http://localhost:9000/docs` |
| OpenAPI schema | `http://localhost:9000/openapi.json` |
| MCP server (if using local HTTP transport) | `http://localhost:9001/mcp` |
| PostgreSQL | `5432` (private service) |
| Redis | `6379` (private service) |
| Prometheus (optional local monitoring) | `9090` |

Docker Compose will coordinate local services, health checks, dependencies, and environment configuration. PostgreSQL, Redis, and internal tools will not be exposed publicly in production. Production traffic will use HTTPS. Exact ports and deployment boundaries are subject to the system design; these addresses are not currently running.

## Agentic AI

The planned AI layer uses a supervisor to coordinate bounded document, reconciliation, investigation, and simulation workflows. Agents retrieve source records, select approved read-only tools, and explain findings. Financial calculations, matching constraints, and eligibility rules are executed by deterministic software rather than invented by language models.

Gemini is the initial model provider. A provider-independent interface will allow later integration of OpenAI and optional local models. Persistent investigation state, tool permissions, structured outputs, execution limits, and evidence validation will support reliable workflows.

### Financial MCP server and connectors

The Model Context Protocol (MCP) adapter will expose approved financial capabilities through typed, narrowly scoped tools. Example planned tools include `get_transactions`, `reconcile_accounts`, `detect_anomalies`, `find_eligible_offers`, `calculate_cashback`, `investigate_refund`, and `simulate_cashflow`.

The MCP host/client in the agent layer will invoke tools through an internal transport initially. Tool handlers will reuse the same financial services and access policies as the REST API, validate arguments and trusted user context on every call, and return structured evidence. Agents will not receive unrestricted database access, credentials, or payment-execution tools. Any future remote MCP deployment will require authenticated transport, audience and scope validation, and per-resource authorization.

Connectors are separate adapters for importing and normalizing external data: CSV/OFX and supported documents first, Plaid Sandbox for development, and later authorized email, issuer-offer, or merchant integrations where reliable APIs and permissions exist. Connectors will support provenance, validation, idempotent ingestion, retries and explicit error handling. Model-provider adapters are separate from financial data connectors.

## Proposed technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS, Recharts, React Flow |
| Backend and API contracts | Python, FastAPI, Pydantic, REST, OpenAPI / Swagger UI |
| Authentication and authorization | OAuth 2.0 / OpenID Connect, JWT validation where applicable, RBAC and resource-level ownership checks; Argon2id if passwords are managed locally |
| Persistence | PostgreSQL, SQLAlchemy, Alembic |
| Background processing | Redis, Celery |
| Financial computing | Decimal / integer-cent arithmetic, Pandas, NumPy, NetworkX, OR-Tools where justified |
| Anomaly detection | Statistical rules; scikit-learn where useful |
| AI orchestration | LangGraph, Gemini API; optional OpenAI and local model adapters |
| Agent tool interface | Model Context Protocol (MCP), official Python MCP SDK, typed financial tools |
| Document processing | CSV/OFX parsers, PyMuPDF for supported PDFs |
| Banking integration | Plaid Sandbox (optional development integration) |
| API testing | Postman, Swagger UI, automated API tests |
| Quality and delivery | Pytest, Hypothesis, Playwright, Vitest, k6, Docker, Docker Compose, GitHub Actions, OpenTelemetry, Prometheus (as needed) |
| Deployment and development | Vercel / Render (candidate hosts), VS Code, Git, GitHub, Figma, DBeaver |

## Engineering and security principles

- Use exact decimal or integer-cent arithmetic for monetary calculations.
- Preserve source provenance, import idempotency, transaction relationships, and auditable investigation history.
- Keep ambiguous matches, missing evidence, and unconfirmed offer eligibility visible.
- Validate extracted terms before evaluating financial rules; never treat model output as financial truth.
- Establish authentication, resource-level authorization and user isolation before accepting private data; validate identity, token expiry and intended audience where tokens are used. RBAC complements rather than replaces ownership checks.
- Apply least-privilege database and MCP permissions, input and file validation, rate limiting, secure session handling, HTTPS, encryption at rest where supported, and secret management.
- Redact sensitive information from logs and model inputs; treat imported documents and external tool responses as untrusted content to mitigate prompt injection.
- Test unauthorized access, cross-user data leakage, invalid credentials, malicious files and agent tool misuse. Require user review for consequential actions.
- Prioritize synthetic demonstration data until privacy and security controls are implemented and tested.

## Evaluation

A reproducible synthetic benchmark will compare reconciliation and investigation results against rule-based and LLM-only baselines. Planned measurements include matching precision and recall, anomaly false positives, exact financial arithmetic, evidence citation accuracy, correct abstention on ambiguous cases, offer eligibility and reward calculation accuracy, processing throughput, investigation latency, and AI execution cost.

No performance or accuracy results are claimed before implementation and evaluation.

## Development roadmap

1. Finalize product scope, system architecture, end-to-end workflows, database ER diagram, API contracts, authentication and authorization flow, threat model, and MCP/connector design before implementation.
2. Scaffold frontend, backend, identity configuration, database access, local service configuration, OpenAPI and Postman; establish baseline security, CI and synthetic fixtures.
3. Implement statement connectors, normalization, persistence, reconciliation and correctness tests.
4. Build anomaly detection, financial dashboards and case-management interfaces.
5. Implement restricted financial MCP tools, evidence-grounded agentic investigations and deterministic verification.
6. Add cash-flow simulation and a limited rewards and offer-tracking engine.
7. Evaluate correctness, performance and security; add observability and deploy a synthetic public demo.

The initial MVP prioritizes CSV/OFX imports, reconciliation, common anomalies, a focused investigation workflow, basic cash-flow scenarios, and manually entered or synthetic offers. Broad issuer integrations, automatic email access, advanced credit-card interest calculations, and multiple production model providers are later milestones.

## References and inspiration

- [Actual Budget](https://github.com/actualbudget/actual) — financial data integrity and personal finance architecture.
- [Wealthfolio](https://github.com/wealthfolio/wealthfolio) — consumer financial interfaces and analytics.
- [Personal Finance Agent](https://github.com/albeorla/personal-finance-agent) — tool-based financial investigation.

These projects are architectural references, not dependencies or claims of shared implementation.

## Disclaimer

This project is an engineering application in development, not a bank, financial advisor, or payment service. Financial findings and offer estimates are informational, depend on available records and documented terms, and may require independent confirmation. The application will not execute payments or guarantee rewards, refunds, or financial outcomes. Do not upload confidential financial records until the security and privacy design has been implemented and evaluated.
