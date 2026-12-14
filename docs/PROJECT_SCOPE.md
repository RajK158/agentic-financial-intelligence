# Initial MVP scope

AFIP is in product planning and system design. The [Markdown PRD v1.2](design/AFIP_01_PRD_Updated.md) defines the requirements and release criteria. The [README](../README.md) describes the proposed architecture and roadmap.

**Audience** — Individuals managing and investigating their own finances across accounts.

**Goal** — Deliver a secure consumer web application for financial reconciliation, evidence-grounded investigation, cash-flow planning, credit health, and rewards.

## In scope

- **Consumer experience** — A premium, responsive landing page with a hero, features, screenshots, demo video, security information, FAQ, and footer. Registration, email authentication, Google sign-in where supported, secure sessions, logout, and applicable recovery. Accessible desktop and mobile navigation to all nine authenticated modules.
- **Onboarding** — Connect accounts through Plaid, import a CSV or OFX statement, or explore synthetic demo data. Users can skip onboarding and return to connect or import later.
- **Mandatory Plaid Sandbox connector** — Frontend Link, backend token exchange, encrypted server-side token storage, multiple institution connections, and account and balance retrieval. Persist incremental transaction sync in PostgreSQL and handle added, modified, removed, pending, and posted transactions. Support verified webhooks, scheduled sync, supported manual refresh, status and last successful sync, reauthorization, disconnection, consent revocation, retries, and recovery.
- **Independent statement imports** — CSV and OFX work without a Plaid connection. Keep source references and count confirmed overlap with synced transactions once. Leave uncertain matches visible for review.
- **Security and delivery** — Read-only bank data, verified callbacks, encryption and secret management, per-resource authorization and user isolation, restricted AI and MCP tools, and user-controlled revocation and deletion. AFIP must never collect bank passwords, card PINs, CVVs, or bank authentication codes or expose access tokens to browsers, AI models, MCP outputs, logs, or GitHub. Use automated integration and security tests, CI/CD, and an isolated public demo using only synthetic data or Plaid Sandbox.

### Product modules

| Module | MVP scope |
| --- | --- |
| Central Financial Dashboard | Consolidated account data, balances where available, income, expenses, transaction history, and cash-flow trends. |
| Intelligent Data Ingestion | Account and transaction models, validated CSV/OFX uploads, synthetic datasets, manually entered refund confirmations, and normalized Plaid Sandbox updates. |
| Financial Reconciliation Engine | Match internal transfers, card payments, and refunds, with confidence indicators and user review. |
| Financial Anomaly Detection | Explain potential duplicates, unexpected fees, recurring-charge changes, and missing or incomplete refunds where supported by evidence. |
| Multi-Agent Financial Investigation | Use restricted, read-only MCP tools to retrieve evidence, verify calculations deterministically, and document findings and uncertainty. |
| Financial Scenario Simulation | Compare bounded what-if cash-flow scenarios using stated assumptions. |
| Credit Card & Credit Health Intelligence | Preserve promotional rewards and add individual and combined utilization, available balances and limits, statement balances, due dates, minimum payments where available, risk indicators, reminders, utilization simulations and trends, user-entered score history, and credit education. Use Plaid Liabilities where supported. Keep missing fields unknown and ground suggestions in documented evidence without predicting score changes. |
| Personalized Offers and Cashback Intelligence | Ingest manual and synthetic offers, coupons, and promotions separately from Plaid. Use transactions from both import and sync paths to evaluate documented eligibility, qualifying spend, refunds, and estimated or posted cashback. |
| Notifications and Continuous Monitoring | Notify users about anomalies, imports, investigations, promotional and payment deadlines, and high or increasing utilization. Apply preferences and avoid duplicate notices. |

## Deferred until after MVP

- Production banking connectivity, contingent on provider approval, applicable costs, privacy requirements, and successful security validation.
- Authorized credit bureau integration and automated official credit score monitoring.
- Authorized issuer offer integrations, email ingestion, and live coupon aggregation.
- Broad PDF/OCR format support and bounding-box evidence highlighting.
- Issuer-specific promotional credit-card interest and payment-allocation logic (PromoProof module).

## Outside product scope

- Payments, withdrawals, and money transfers.
- Personalized investment, tax, or legal advice and autonomous financial decisions.

## Critical correctness checks

- Verified transfers, statement/sync overlaps, and pending-to-posted transitions do not inflate totals or rewards.
- Sync recovers from retries and interruptions without losing the committed cursor or duplicating records, and relevant changes reach reconciliation, anomalies, rewards, and notifications.
- Monetary calculations are exact for documented supported cases.
- Unresolved and ambiguous matches remain visible for review.
- AI explanations cite source transactions and do not invent financial totals.
- Utilization calculations use known balances and limits, disclose partial coverage, and distinguish observed data from simulations and user-entered credit scores.
- Invalid webhooks and cross-user requests are rejected. Revocation stops synchronization, and data deletion updates affected financial results.

## Planning and release

Before implementation, define the account, transaction, and connection schema, consent and deletion flows, synthetic fixtures, and reconciliation and sync test cases. Confirm the remaining system design decisions in the PRD.

The eight-week roadmap is an ambitious planning target. The full MVP includes the consumer experience, Plaid Sandbox, and all nine modules. Any P0-only release is a limited demonstration with the remaining scope documented.
