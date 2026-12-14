# AFIP - Agentic Financial Intelligence Platform

Understand where your money goes, verify financial activity, track credit health and rewards, and explore future financial decisions.

> **Project status** — Product planning and system design. This repository currently contains project documentation.

See the [MVP scope](docs/PROJECT_SCOPE.md) and the [Markdown PRD v1.2](docs/design/AFIP_01_PRD_Updated.md) for planned deliverables and release criteria.

## Overview

Consumers manage money across multiple bank accounts, credit cards, payment services, and merchants. Financial records are fragmented, transfers can obscure actual spending, refunds and billing errors can go unnoticed, and personalized card offers often expire unused.

AFIP will combine financial reconciliation, anomaly detection, evidence-grounded AI investigations, cash-flow simulation, credit card and credit health intelligence, and personalized rewards in a consumer web application.

## Planned consumer experience

- A premium, responsive public landing page with a hero, product features, screenshots, a captioned demo video, security information, an FAQ, and a footer.
- Registration, email authentication, Google sign-in where the identity provider supports it, secure sessions, logout, and supported account recovery.
- Financial onboarding offers three choices. Users can connect accounts through Plaid, import a CSV or OFX statement, or explore synthetic demo data. They can also skip setup and connect or import later.
- Authenticated navigation to all nine modules, with accessible desktop and mobile layouts.

## Planned product modules

| Module | Planned capabilities |
| --- | --- |
| Central Financial Dashboard | Consolidate balances where available, income, expenses, liabilities, transaction history, and open investigations across imported and connected accounts. |
| Intelligent Data Ingestion | Validate and normalize independent CSV and OFX imports, Plaid Sandbox updates, synthetic datasets, and supported manual records such as refund confirmations. Extend extraction to supported receipts and financial documents in later phases. |
| Financial Reconciliation Engine | Match internal transfers, credit card payments, and refunds, prevent double-counting, and surface uncertain matches for review. |
| Financial Anomaly Detection | Flag potential duplicate charges, unexpected fees, recurring-charge changes, missing or incomplete refunds, and possible charges after cancellation where supported by evidence. |
| Multi-Agent Financial Investigation | Examine transactions and supporting records, evaluate competing explanations, and generate evidence-backed findings with explicit uncertainty. |
| Financial Scenario Simulation | Model cash flow under configurable income, expense, purchase, debt, and employment scenarios and show the assumptions. |
| Credit Card & Credit Health Intelligence | Track promotional terms, welcome bonuses, statement credits, qualification, and deadlines. Show card balances, limits, statement balances, due dates, and minimum payments when available. Calculate individual and combined utilization, show trends and risk indicators, model purchases and repayments, and record user-entered credit scores. |
| Personalized Offers and Cashback Intelligence | Surface documented issuer offers, coupons, merchant discounts, and cashback opportunities, then calculate qualification and expected rewards. |
| Notifications and Continuous Monitoring | Send in-app notices for anomalies, imports, investigation updates, reward and payment deadlines, and high or increasing utilization. Apply user preferences and deduplicate alerts. |

### Plaid Sandbox and manual imports

Plaid Sandbox is a mandatory MVP deliverable. The dedicated connector will support multiple institution connections, Plaid Link, backend token exchange, account and balance retrieval, and incremental transaction sync. Verified webhooks and scheduled jobs will trigger sync. Users will be able to see connection status and last successful sync, request a supported refresh, reconnect, and revoke consent. AFIP will distinguish cached balance data and provider data freshness from its own last sync time. [Plaid Link](https://plaid.com/docs/link/), [Plaid Accounts API](https://plaid.com/docs/api/accounts/), [Plaid Transactions API](https://plaid.com/docs/api/products/transactions/).

CSV and OFX imports will work independently of Plaid. Both paths will feed the same financial services and retain source references. Confirmed overlap will count once, and uncertain matches will stay visible for review. Production banking connectivity depends on provider approval, applicable costs, privacy requirements, and successful security validation. The public demo will use synthetic records or Plaid Sandbox data only.

### Credit health

Supported Plaid Liabilities data and documented records will inform utilization, due-date reminders, and related indicators. Missing limits, due dates, and payment amounts will stay unknown. The app will explain payment history, utilization, account age, inquiries, and credit mix, and give evidence-based suggestions with their limitations. Simulations will project utilization under stated assumptions. Official credit score retrieval and automated bureau monitoring are post-MVP. [Plaid Liabilities API](https://plaid.com/docs/api/products/liabilities/), [CFPB credit score factors](https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-score-en-315/).

### Personalized offers and cashback

A user may have a targeted offer for $100 cashback after spending $500 on eligible groceries, yet overlook it in a banking app or email.

The planned rewards engine will:

- Maintain an offer catalog with issuer, card, merchant or category, eligibility conditions, activation requirements, spending threshold, reward cap, expiration date, and source evidence.
- Import user-provided offer terms and confirmations, and distinguish personalized offers from publicly available promotions.
- Match offers to owned cards and relevant spending categories, and show eligible cards and estimated benefits for intended purchases.
- Track qualifying spending, remaining requirements, activation status, deadlines, and expected versus posted rewards using both manually imported and synchronized transactions.
- Surface relevant opportunities and optional expiry reminders without encouraging unnecessary spending.
- Detect overlapping offers and evaluate stacking only when the documented terms explicitly permit it.
- Flag uncertain eligibility, stale terms, or missing credits for review.

The MVP will ingest synthetic and manually entered offers through a dedicated offer catalog. Plaid supplies financial records for evaluating documented terms. Later offer sources may include authorized issuer integrations, inbox ingestion, and live coupon discovery where supported.

### Example investigation

A merchant confirms a $300 refund, but the user's imported statements contain only a matching $180 credit. The investigation engine searches related records, checks possible split refunds or documented adjustments, and reports the $120 unreconciled difference with supporting evidence. If the records cannot establish the cause, it explicitly says so.

## Proposed architecture

```mermaid
flowchart TD
    USER["User / browser"] --> UI["Next.js landing, onboarding and authenticated app"]
    UI <-->|"Sign-in and sessions"| AUTH["Identity provider / auth module"]
    UI <-->|"Hosted Plaid Link"| PLAID["Plaid Sandbox"]
    UI -->|"Authenticated REST API"| API
    AUTH -.->|"Validated identity"| API
    PLAID -->|"Signed webhooks"| WEBHOOK

    subgraph BACKEND["Modular monolith backend"]
        API["FastAPI and resource-level authorization"] --> CONNECT["Dedicated Plaid connector"]
        API --> IMPORT["Independent CSV/OFX and manual ingestion"]
        API --> OFFERS["Manual and synthetic offer ingestion"]
        API -->|"Manual sync"| JOBS["Celery workers and scheduler"]
        WEBHOOK["FastAPI webhook verification"] --> JOBS
        JOBS -->|"Scheduled and webhook-triggered sync"| CONNECT
        JOBS --> IMPORT
        CONNECT --> ING["Normalization, provenance and overlap handling"]
        IMPORT --> ING
        ING --> DOMAIN["Shared financial domain services"]
        OFFERS --> DOMAIN
        API --> DOMAIN
        API --> AGENT["LangGraph investigation"]
        AGENT -->|"Scoped read-only calls"| MCP["Financial MCP interface"]
        MCP --> DOMAIN
        DOMAIN --> REC["Reconciliation, anomalies and evidence verification"]
        DOMAIN --> SIM["Dashboard, simulations and notifications"]
        DOMAIN --> RULES["Credit health, card promotions and cashback"]
        DOMAIN --> DAL["SQLAlchemy data access"]
        CONNECT -->|"Encrypted tokens and sync state"| DAL
    end

    CONNECT <-->|"Token exchange, accounts, balances, transactions and supported Liabilities"| PLAID
    CONNECT --> SECRETS["Managed secrets and encryption keys"]
    AGENT <-->|"Minimum authorized evidence"| GEMINI["Gemini"]
    DAL --> DB[("PostgreSQL")]
    JOBS <--> CACHE[("Redis")]
```

The planned FastAPI modular monolith will share domain services and PostgreSQL persistence across REST endpoints, Celery workers, and a restricted internal MCP interface. The Plaid connector will own provider credentials and connection lifecycles. Committed financial changes will drive reconciliation, anomaly detection, credit health, rewards, and notifications. The Next.js frontend and background worker can run as separate processes. A dedicated auth boundary will handle identity configuration, with standalone auth deployment optional.

### API design and integration

- Versioned REST endpoints under `/api/v1` with Pydantic request and response schemas, consistent error responses, and pagination where needed.
- OpenAPI contracts and Swagger UI generated by FastAPI; document authentication, request formats, and error responses.
- Postman collections and local environments for manual API and authorization testing, alongside automated API and end-to-end tests.
- Explicit CORS allowlists for trusted frontend origins; no wildcard origins for credentialed browser requests. CORS is not an authentication or authorization mechanism.
- Environment-based service URLs, configuration, and secrets; no hard-coded credentials or secrets committed to Git.

### Planned repository layout

The following is the proposed structure for implementation.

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
  engines/         Reconciliation, anomalies, simulation, credit health and rewards
  agents/          Investigation workflows and model adapters
  workers/         Background jobs and scheduling
  tests/           Backend unit and integration tests
mcp-server/        Financial tool contracts and MCP adapter
connectors/        Plaid, manual statement and offer adapters used by the backend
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

The dedicated Plaid connector and independent CSV/OFX import adapters will share normalization and financial records. Offer ingestion will use its own contracts and catalog. Connectors will preserve provenance, support idempotent processing, and surface errors and recovery states. Model-provider adapters will have a separate interface.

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
| Banking integration | Plaid Sandbox (mandatory MVP), Plaid Link, Transactions, account and balance retrieval, and Liabilities where supported |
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
- Keep bank passwords, card PINs, CVVs, and bank authentication codes out of AFIP. Store Plaid access tokens encrypted server-side and keep them out of browser clients, AI inputs, MCP outputs, logs, and GitHub.
- Verify provider webhooks before processing. Apply ownership checks to connector operations and use read-only access to financial records. Payments, withdrawals, and transfers are outside the product scope.
- Let users revoke consent and request deletion of financial records. Stop sync when access is revoked, and update affected summaries and derived records on deletion.
- Redact sensitive information from logs and model inputs; treat imported documents and external tool responses as untrusted content to mitigate prompt injection.
- Test unauthorized access, cross-user data leakage, invalid credentials, malicious files and agent tool misuse. Require user review for consequential actions.
- Isolate the public demo from real financial records. Use only synthetic fixtures or Plaid Sandbox data in that environment.

## Evaluation

A reproducible synthetic benchmark will compare reconciliation and investigation results against rule-based and LLM-only baselines. Planned measurements include matching precision and recall, anomaly false positives, exact financial arithmetic, evidence citation accuracy, correct abstention on ambiguous cases, offer eligibility and reward accuracy, processing throughput, investigation latency, and AI execution cost. MVP validation will also cover connector recovery and duplicate prevention, webhook and token security, credit health correctness with incomplete data, and completion and accessibility of onboarding workflows.

No performance or accuracy results are claimed before implementation and evaluation.

## Development roadmap

The eight-week roadmap is an ambitious planning target for one developer. Release timing depends on implementation and validation.

| Target | Planned work |
| --- | --- |
| Week 1 | Finalize scope, system design, end-to-end workflows, the database ER diagram, API contracts, the identity flow, the MCP and connector design, and the threat model. Resolve the [open design decisions](docs/design/AFIP_01_PRD_Updated.md#128-open-design-decisions). |
| Week 2 | Scaffold the frontend and backend, identity and session handling, PostgreSQL migrations, Docker, Swagger/OpenAPI, Postman, and CI/CD. Plan landing page assets and accessible navigation, and establish synthetic fixtures. |
| Weeks 3–4 | Build landing, onboarding, and account management. Deliver independent statement imports and Plaid Sandbox Link, persistence, verified webhooks, scheduled and manual sync, and connection lifecycle flows. Validate replay, recovery, and overlap handling. |
| Week 5 | Build the dashboard, reconciliation, anomalies, essential notifications, and case interfaces on the shared financial data model. |
| Week 6 | Implement restricted MCP tools, the focused refund investigation with deterministic verification, and basic cash-flow scenarios. |
| Week 7 | Add credit card promotions, utilization and credit health workflows with supported Liabilities data, manual and synthetic offer tracking, reward calculations, and payment and utilization alerts. |
| Week 8 | Run integration, security, accessibility, and correctness tests. Evaluate benchmarks, verify observability and recovery, and deploy the public demo using synthetic or Sandbox records. |

The full MVP requires the nine modules, consumer experience, and Plaid Sandbox workflows to pass the PRD release criteria. If the schedule supports only the P0 foundation, label that release as a limited demonstration and list the remaining deliverables. Production banking, authorized offer automation, automated official score monitoring, advanced credit card interest calculations, and additional production AI providers remain later milestones.

## References and inspiration

- [Actual Budget](https://github.com/actualbudget/actual) — financial data integrity and personal finance architecture.
- [Wealthfolio](https://github.com/wealthfolio/wealthfolio) — consumer financial interfaces and analytics.
- [Personal Finance Agent](https://github.com/albeorla/personal-finance-agent) — tool-based financial investigation.

These projects are architectural references, not dependencies or claims of shared implementation.

## Disclaimer

This project is an engineering application in development, not a bank, financial advisor, or payment service. Financial findings and offer estimates are informational, depend on available records and documented terms, and may require independent confirmation. The application will not execute payments or guarantee rewards, refunds, or financial outcomes. Do not upload confidential financial records until the security and privacy design has been implemented and evaluated.
