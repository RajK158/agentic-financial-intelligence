# AFIP

**Agentic Financial Intelligence Platform**

## Product Requirements Document

Version 1.2

Prepared by

Raj Kundur

December 2026

Document Status: Draft, product planning and system design

## 1. Introduction

### 1.1 Product Overview

AFIP (Agentic Financial Intelligence Platform) is an AI-powered personal financial intelligence application designed to help individuals understand, manage, investigate, verify, and optimize their financial activities across multiple bank accounts, credit cards, and financial records.

The planned platform integrates financial reconciliation, anomaly detection, agentic AI investigations, financial scenario simulation, credit card and credit health intelligence, and personalized rewards into a consumer web application.

Unlike conventional expense-tracking applications, AFIP focuses on establishing relationships between financial records, identifying potential discrepancies, and generating transparent, evidence-backed financial insights.

### 1.2 Purpose

The purpose of AFIP is to simplify financial management by consolidating fragmented financial information, automating financial verification, identifying potential savings opportunities, and supporting informed financial decisions.

### 1.3 Product Vision

To develop a secure and intelligent financial platform that enables individuals to understand their past financial activity, verify their present financial activity, and evaluate future financial decisions.

## 2. Problem Statement

Consumers manage their finances across multiple bank accounts, credit cards, payment services, and merchant platforms. This fragmentation makes it difficult to maintain an accurate understanding of their overall financial position.

The primary challenges include:

- Double-counting expenses due to internal transfers and credit card payments.
- Difficulty identifying duplicate charges, unexpected fees, and missing refunds.
- Limited visibility into recurring financial commitments.
- Unnoticed credit card promotions, cashback opportunities, and personalized offers.
- Difficulty tracking expected financial rewards.
- Limited visibility into credit utilization, statement balances, and upcoming card payments.
- Limited ability to evaluate future financial scenarios.
- Time-consuming manual investigation of financial discrepancies.

AFIP addresses these challenges by combining structured financial data processing, deterministic financial algorithms, and evidence-grounded AI investigations.

## 3. Product Objectives

- Consolidate financial records from multiple accounts.
- Accurately reconcile related financial transactions.
- Prevent double-counting of verified internal transfers.
- Detect potential financial anomalies.
- Investigate financial discrepancies using evidence-grounded AI agents.
- Identify relevant offers, coupons, and cashback opportunities.
- Track financial commitments and reward eligibility.
- Explain credit utilization, card payment obligations, and credit health indicators using documented evidence.
- Simulate future financial scenarios.
- Provide transparent and verifiable financial calculations.
- Protect confidential financial information.
- Deliver a responsive and intuitive consumer experience.

## 4. Target Audience

AFIP is designed as a business-to-consumer (B2C) application targeting individuals seeking greater visibility, understanding, and control over their personal finances.

### 4.1 Primary Users

- Individuals managing multiple bank accounts and credit cards.
- Consumers monitoring personal expenses and savings.
- Credit card users tracking promotional offers and rewards.
- Individuals investigating financial discrepancies.
- Consumers planning major purchases or financial changes.

## 5. Product Principles

### 5.1 Financial Correctness

All authoritative financial calculations shall be performed using deterministic computational engines and exact monetary representations.

### 5.2 Transparency

Financial findings shall include supporting evidence, relevant assumptions, and explicit uncertainty where applicable.

### 5.3 Security and Privacy

Financial information shall be accessible only to authorized users and approved application components.

### 5.4 Responsible AI

Artificial intelligence shall assist with reasoning, investigation, orchestration, and explanation without replacing authoritative financial calculations.

### 5.5 User Control

Users shall retain control over financial decisions, data corrections, and the review of uncertain findings.

### 5.6 Maintainability

The application shall follow modular software engineering practices to support reliability, testability, extensibility, and long-term maintenance.

## 6. Product Scope and MVP Boundaries

### 6.1 Product Scope

AFIP shall provide an integrated personal financial intelligence platform covering financial data management, transaction reconciliation, anomaly detection, agentic investigations, financial simulation, credit card and credit health intelligence, personalized rewards, and financial monitoring.

The application shall be developed incrementally, prioritizing financial correctness, security, reliability, and usability before introducing advanced functionality.

### 6.2 Minimum Viable Product (MVP)

The full MVP includes the following nine modules. Section 6.7 describes the implementation sequence.

| Module | MVP Deliverables |
| --- | --- |
| Central Financial Dashboard | Account overview, income, expenses, balances where available, transaction history, and financial trends across imported and connected accounts. |
| Intelligent Data Ingestion | Independent CSV and OFX imports, mandatory Plaid Sandbox sync, synthetic data, manually entered refund confirmations, validation, normalization, and duplicate prevention. |
| Financial Reconciliation Engine | Internal transfer matching, credit card payment matching, refund matching, and manual review of uncertain matches. |
| Financial Anomaly Detection | Potential duplicate charges, unexpected fees, recurring charge changes, and missing or incomplete refunds where supported by evidence. |
| Multi-Agent Financial Investigation | Evidence retrieval, refund investigation, controlled tool execution, deterministic verification, and structured investigation reports. |
| Financial Scenario Simulation | Configurable income, expenses, one-time financial events, cash-flow projections, and scenario comparison. |
| Credit Card & Credit Health Intelligence | Promotional spending requirements, qualification deadlines, welcome bonuses, and expected statement credits. Credit utilization and trends, available card payment data, risk indicators, what-if utilization scenarios, user-entered score history, and education. |
| Personalized Offers and Cashback Intelligence | Manual and synthetic offers and coupons, eligibility evaluation, qualifying spending, cashback calculations, and expiration tracking using imported and synchronized transactions. |
| Notifications and Continuous Monitoring | In-app alerts for anomalies, investigation updates, completed imports, promotional and payment deadlines, and high or increasing utilization. |

### 6.3 Supporting System Capabilities

The MVP shall also include:

- Premium, responsive landing page with product media, security information, and access to registration.
- Registration, email authentication, Google sign-in where supported, secure sessions, logout, and applicable recovery.
- Financial onboarding through Plaid, CSV or OFX import, or synthetic demo data, with an option to skip and return later.
- Dedicated authenticated navigation to all nine modules with accessible desktop and mobile layouts.
- Resource-level authorization and user-specific data isolation.
- PostgreSQL persistence for financial data, connection state, and sync cursors.
- Versioned REST APIs and API documentation.
- Background task processing and status tracking.
- Restricted Financial MCP tools.
- A dedicated read-only Plaid Sandbox connector, independent statement imports, and separate offer ingestion.
- Audit logging and error handling.
- Automated testing and reproducible benchmarking.
- Containerized development environment.
- Continuous integration and deployment.
- Isolated public demonstration using only synthetic or Plaid Sandbox financial data.

### 6.4 Post-MVP Features

The following capabilities shall be considered for subsequent releases:

- Production banking connectivity after provider approval, evaluation of applicable costs and privacy requirements, and successful security validation.
- Authorized credit bureau integration and automated official credit score monitoring.
- Authorized email and receipt ingestion.
- Advanced PDF processing, optical character recognition (OCR), and bounding-box evidence highlighting.
- Automated discovery of personalized credit card offers.
- Live merchant coupon and promotion aggregation.
- Advanced graph-based transaction reconciliation.
- Complex many-to-many transaction matching.
- Machine learning-based anomaly detection.
- Advanced credit card interest and payment allocation calculations.
- Monte Carlo financial simulations.
- Multiple AI model providers.
- Advanced evidence visualization and report exports.
- Multi-currency financial management.

### 6.5 Out-of-Scope Capabilities

AFIP shall not operate as a banking institution, payment processor, investment advisory service, or legal service.

The application shall not:

- Execute payments, withdrawals, or money transfers.
- Collect bank login passwords, card PINs, CVVs, or bank authentication codes.
- Access unauthorized financial accounts.
- Make autonomous financial decisions on behalf of users.
- Automatically submit financial disputes.
- Guarantee refunds, cashback eligibility, score changes, or financial outcomes.
- Declare fraudulent activity without sufficient evidence.
- Provide personalized investment, tax, or legal advice.

### 6.6 MVP Constraints

- The eight-week development timeline is an ambitious planning target. Release timing depends on the scope completed and validated.
- Financial calculations shall initially support USD-denominated transactions.
- Financial insights shall depend on the completeness and accuracy of available records.
- Public demonstrations shall use synthetic financial records or Plaid Sandbox data exclusively.
- Personalized offers shall initially rely on manually entered or synthetic offer information.
- AI-generated findings shall be subject to evidence validation and deterministic financial verification.
- Advanced functionality shall not compromise the reliability or timely delivery of the core application.

### 6.7 Proposed MVP Implementation Priorities

**P0 — Mandatory release foundation.** Landing page, authentication, user isolation, onboarding and application navigation. Persist accounts and transactions, keep CSV/OFX imports independent, and deliver the Plaid Sandbox connection and sync lifecycle with security and recovery tests. Include the dashboard, transfer, card payment and basic refund reconciliation, common explainable anomalies, focused refund investigation through restricted MCP tools with deterministic verification, and essential import and investigation notices. Establish core automated tests, reproducible correctness benchmarks, CI/CD, and a deployed public demonstration with synthetic or Sandbox data.

**P1 — Remaining full MVP features.** Basic cash-flow scenarios and comparison, card promotional tracking, credit health including supported Plaid Liabilities, manual or synthetic offers and cashback eligibility, deadline and utilization reminders, and notification preferences. Extend visualizations and benchmarks after the foundation is stable.

**P2 — Post-MVP.** Advanced capabilities listed in Section 6.4.

Any release limited to P0 shall be labeled as an initial demonstration and list deferred P1 deliverables. Completion of the full MVP requires all nine modules, the consumer experience, and the Plaid Sandbox workflows to be implemented and validated under Section 11.14. The [proposed development roadmap](../../README.md#development-roadmap) sequences this work across the eight-week planning window.

## 7. Product Modules

### 7.1 Central Financial Dashboard

**Purpose:** Provide users with a consolidated view of their financial position across multiple accounts.

**Core capabilities:**

- Display bank accounts, credit cards, and available balances.
- Show the source and freshness of connected balances. Display connection status and the latest successful AFIP sync per institution connection.
- Present income, expenses, savings, and outstanding liabilities.
- Visualize historical cash flow and spending trends.
- Display categorized financial transactions.
- Highlight recurring expenses and financial commitments.
- Summarize financial anomalies, investigations, and personalized offers.
- Distinguish verified financial figures from estimates and incomplete information.

**Expected outcome:** Users can understand their overall financial position through a centralized interface without manually reviewing multiple financial platforms.

### 7.2 Intelligent Data Ingestion

**Purpose:** Import, validate, normalize, and organize financial records from supported data sources.

**Core capabilities:**

- Import CSV and OFX financial statements independently of Plaid.
- Ingest account, balance, and transaction updates from the dedicated Plaid Sandbox connector.
- Support synthetic and manually entered financial records, including structured refund confirmations with expected amount, merchant, confirmation date, optional expected posting date, and source reference. Label user-entered evidence as such.
- Validate file formats and financial records.
- Normalize transaction descriptions, dates, amounts, and account information.
- Prevent duplicate imports and provider replays. Compare overlapping statement and synchronized records for the same account, retain provenance, and present unresolved matches for review.
- Preserve original source references.
- Track import progress and report processing errors.
- Identify incomplete or ambiguous records requiring user review.

**Expected outcome:** Financial records from different sources are converted into consistent, traceable, and reliable data for subsequent processing.

### 7.3 Financial Reconciliation Engine

**Purpose:** Identify relationships between financial transactions and establish accurate financial totals.

**Core capabilities:**

- Identify internal transfers between financial accounts.
- Match credit card payments with corresponding account transactions.
- Associate refunds with original purchases.
- Identify potential duplicate transactions.
- Evaluate transaction relationships using amounts, dates, descriptions, and other relevant attributes.
- Provide match-quality indicators.
- Support manual confirmation and correction.
- Preserve unresolved and ambiguous transaction relationships.
- Reconcile normalized records from both statement imports and Plaid, updating affected results after transaction changes.

**Expected outcome:** Users obtain accurate spending and cash-flow information without double-counting verified internal transfers or credit card payments.

### 7.4 Financial Anomaly Detection

**Purpose:** Identify potentially irregular financial activity that requires further investigation.

**Core capabilities:**

- Detect potential duplicate charges.
- Identify unexpected financial fees.
- Detect missing or incomplete refunds when expected refund evidence is available.
- Identify changes in recurring payment amounts.
- Flag possible charges after a documented cancellation where sufficient evidence is available.
- Flag unmatched credit card payments.
- Identify missing expected financial credits.
- Provide supporting evidence and explanations for detected anomalies.

**Expected outcome:** Users receive understandable alerts about potential financial discrepancies without unsupported accusations of fraud or financial misconduct.

### 7.5 Multi-Agent Financial Investigation

**Purpose:** Investigate financial discrepancies using controlled AI workflows and verifiable financial evidence.

**Core capabilities:**

- Interpret user investigation requests.
- Retrieve relevant financial transactions and supporting records.
- Coordinate specialized AI investigation workflows.
- Evaluate competing explanations for financial discrepancies.
- Execute authorized financial tools.
- Verify financial calculations through deterministic engines.
- Generate structured, evidence-backed investigation reports.
- Identify unresolved questions and insufficient evidence.
- Maintain persistent investigation history.
- Support user review and case reopening when new records become available.

**Expected outcome:** Users receive transparent financial investigation results supported by traceable evidence, verified calculations, and explicit uncertainty.

### 7.6 Financial Scenario Simulation

**Purpose:** Enable users to evaluate the potential financial impact of future decisions.

**Core capabilities:**

- Configure initial financial balances.
- Define expected income and recurring expenses.
- Introduce one-time financial events.
- Simulate changes in employment, housing costs, debt, and major purchases.
- Generate projected monthly cash flows.
- Estimate future balances and savings.
- Compare alternative financial scenarios.
- Preserve simulation assumptions and results.

**Expected outcome:** Users can evaluate potential financial decisions through transparent, assumption-based projections rather than guaranteed predictions.

### 7.7 Credit Card & Credit Health Intelligence

Help users track documented card benefits and promotional commitments, understand their credit utilization, and monitor upcoming payments.

**Core capabilities:**

- Track welcome bonuses and promotional spending requirements.
- Monitor qualification periods and expiration dates.
- Track documented promotional APR periods and payment deadlines.
- Calculate qualifying spending.
- Adjust qualifying spending for applicable refunds.
- Monitor expected and received statement credits.
- Identify potentially unmet promotional conditions.
- Display available outstanding balances, credit limits, statement balances, payment due dates, and minimum payments. Use supported Plaid Liabilities and documented data, with source and date when available.
- Calculate individual and combined utilization for cards with sufficient data, disclose partial coverage, and show historical trends.
- Surface upcoming payment reminders, high or increasing utilization alerts, and evidence-backed credit health risk indicators.
- Model how planned purchases and repayments could change individual and combined utilization under stated assumptions.
- Track manually entered credit scores with dates and a user-entered label.
- Explain payment history, utilization, account age, credit inquiries, and credit mix. Tailor suggestions to available evidence and acknowledge how scoring models vary. [CFPB credit score factors](https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-score-en-315/).

Users can see their card benefits, payment obligations, reward progress, and observed credit health trends. Missing financial fields remain unknown. Official credit score retrieval and monitoring are post-MVP.

### 7.8 Personalized Offers and Cashback Intelligence

**Purpose:** Identify relevant financial savings opportunities associated with users' accounts, cards, and spending activities.

**Core capabilities:**

- Maintain a structured catalog of financial offers.
- Support manually entered and synthetic offers during the MVP.
- Keep offer ingestion and catalog management separate from the Plaid connector, with authorized offer sources planned for later phases.
- Distinguish personalized offers from publicly available promotions.
- Track merchant and spending-category eligibility.
- Evaluate documented qualification requirements.
- Calculate estimated cashback and reward amounts.
- Monitor qualifying spending and remaining requirements.
- Track activation requirements, reward limits, and expiration dates.
- Compare expected rewards with recorded financial credits.
- Use deduplicated transactions from both CSV/OFX imports and Plaid sync for qualifying spending, refunds, and reward credits.
- Identify relevant offers for intended purchases without encouraging unnecessary spending.

**Expected outcome:** Users can identify relevant savings opportunities and monitor their reward eligibility based on documented offer conditions.

### 7.9 Notifications and Continuous Monitoring

**Purpose:** Keep users informed about relevant financial events and changes.

**Core capabilities:**

- Notify users about detected financial anomalies.
- Report missing or incomplete refunds.
- Highlight changes in recurring payments.
- Notify users about approaching offer expiration dates.
- Report missing expected financial rewards.
- Provide updates on financial investigations.
- Notify users when financial imports are completed.
- Remind users of known upcoming card payment due dates and flag high or increasing utilization when data supports the alert.
- Support notification preferences and duplicate notification prevention.
- Reevaluate relevant financial conditions when statement imports or Plaid sync commit changes and when scheduled monitoring runs. Use the latest available records and disclose freshness.

**Expected outcome:** Users receive timely and relevant financial notifications based on available records and scheduled processing, without requiring continuous manual monitoring.

## 8. User Stories and Use Cases

### 8.1 User Stories

| ID | User Story |
| --- | --- |
| US-01 | As a user, I want to securely access my account so that my financial information remains private. |
| US-02 | As a user, I want to import financial statements so that I can consolidate records from multiple accounts. |
| US-03 | As a user, I want to view my financial dashboard so that I can understand my overall financial position. |
| US-04 | As a user, I want internal transfers to be recognized automatically so that my expenses are not double-counted. |
| US-05 | As a user, I want to review uncertain transaction matches so that I can correct reconciliation errors. |
| US-06 | As a user, I want to identify potentially incorrect charges so that I can investigate financial discrepancies. |
| US-07 | As a user, I want AI-assisted financial investigations so that I can understand unexplained financial activity. |
| US-08 | As a user, I want to review supporting evidence so that I can verify investigation findings. |
| US-09 | As a user, I want to simulate future financial scenarios so that I can evaluate potential financial decisions. |
| US-10 | As a credit card user, I want to track promotional spending requirements so that I can monitor reward qualification. |
| US-11 | As a user, I want to discover relevant offers associated with my accounts so that I can identify potential savings opportunities. |
| US-12 | As a user, I want to track expected cashback and statement credits so that I can identify potentially missing rewards. |
| US-13 | As a user, I want to receive relevant notifications so that I do not miss important financial events or deadlines. |
| US-14 | As a user, I want to manage and delete my financial information so that I retain control over my personal data. |
| US-15 | As a visitor, I want to see how AFIP works and understand how it handles financial data before I register. |
| US-16 | As a new user, I want to connect accounts, import a statement, try sample data, or skip setup and continue on desktop or mobile. |
| US-17 | As a user with multiple institutions, I want to see each connection's status, refresh supported accounts, and reauthorize or disconnect a connection when needed. |
| US-18 | As a user who imports statements and connects accounts, I want the same purchase to count once while retaining evidence from both sources. |
| US-19 | As a cardholder, I want to track utilization and see upcoming payment reminders and meaningful risk indicators based on the data I have. |
| US-20 | As a cardholder, I want to compare purchase and repayment scenarios, review historical trends and scores I enter, and understand the behaviors that may affect credit. |
| US-21 | As an account owner, I want to revoke consent and request deletion so that I control when AFIP can access and retain my data. |
| US-22 | As a user tracking an offer, I want imported and synchronized purchases and refunds to update the same reward progress. |

### 8.2 Use Case: Financial Statement Import

**Use Case ID:** UC-01

**Primary Actor:** Authenticated user.

**Precondition:** The user has an active AFIP account and a supported financial statement. The import works without an active Plaid connection.

**Main Workflow:**

1. The user selects a financial account.
2. The user uploads a CSV or OFX statement.
3. The system validates the file and its contents.
4. The system extracts and normalizes financial transactions.
5. The system identifies previously imported records and checks for overlap with synchronized records on the same account where available.
6. Valid transactions are stored with their source references.
7. Reconciliation, anomaly detection, and affected reward and notification checks are initiated.
8. The financial dashboard is updated.
9. The user receives an import completion notification.

**Alternative Workflow:** Invalid or ambiguous records are reported for correction or review rather than silently imported.

**Postcondition:** Valid financial transactions are available for authorized financial analysis.

### 8.3 Use Case: Transaction Reconciliation

**Use Case ID:** UC-02

**Primary Actor:** Authenticated user.

**Precondition:** Financial transactions from relevant accounts are available.

**Example:** A user purchases a laptop for $500 using a credit card and subsequently pays the $500 credit card bill using a checking account.

**Main Workflow:**

1. The system retrieves relevant transactions.
2. The reconciliation engine identifies potential transaction relationships.
3. Candidate matches are evaluated using relevant financial attributes.
4. Matches satisfying verification criteria are classified as internal transfers or credit card payments.
5. Uncertain matches are presented for manual review.
6. The system updates financial summaries using verified transaction classifications.

**Expected Result:** Actual spending is reported as $500 instead of $1,000, assuming both payment records represent the same verified internal transfer.

**Postcondition:** Transaction relationships are preserved and financial totals reflect verified classifications.

### 8.4 Use Case: AI-Assisted Refund Investigation

**Use Case ID:** UC-03

**Primary Actor:** Authenticated user.

**Precondition:** Relevant financial transactions and refund documentation or a manually entered refund confirmation are available. User-entered evidence shall remain distinguishable from independently verified records.

**Example:** A merchant confirms a $300 refund, but only a matching $180 credit appears in the available financial records.

**Main Workflow:**

1. The user records or selects the available refund confirmation and initiates a refund investigation.
2. The system creates an investigation case.
3. The AI supervisor identifies the required investigation tools.
4. Authorized financial tools retrieve the original purchase, refund confirmation, and relevant credit transactions.
5. The investigation workflow evaluates possible explanations, including split refunds, documented deductions, and processing delays.
6. The deterministic verification engine calculates the unreconciled amount.
7. The system generates an evidence-backed investigation report.
8. The user reviews the findings and supporting records.

**Expected Result:** The system reports an unreconciled amount of $120 and identifies any remaining uncertainty.

**Alternative Workflow:** If relevant evidence is insufficient, the system reports that the investigation cannot establish a definitive conclusion.

**Postcondition:** The investigation findings, supporting evidence, and execution history are preserved.

### 8.5 Use Case: Financial Scenario Simulation

**Use Case ID:** UC-04

**Primary Actor:** Authenticated user.

**Precondition:** The user provides sufficient financial assumptions.

**Example:** A user wants to evaluate the financial impact of purchasing a vehicle.

**Main Workflow:**

1. The user creates a financial scenario.
2. The user specifies starting balances, income, expenses, purchase costs, and applicable recurring payments.
3. The system validates the provided assumptions.
4. The simulation engine calculates projected cash flows.
5. The system generates projected monthly balances.
6. The user compares the proposed scenario with a baseline scenario.
7. The scenario inputs and results are saved.

**Postcondition:** The user can review and compare conditional financial projections.

### 8.6 Use Case: Personalized Offer Tracking

**Use Case ID:** UC-05

**Primary Actor:** Authenticated user.

**Precondition:** A documented financial offer and relevant transaction records are available.

**Example:** A credit card offer provides $100 cashback after $500 in qualifying grocery purchases within a specified period.

**Main Workflow:**

1. The user adds or selects an available offer.
2. The system records the documented eligibility conditions.
3. The rewards engine identifies qualifying purchases across deduplicated imported and synchronized transactions.
4. Applicable refunds and exclusions are evaluated.
5. The system calculates qualifying spending and the remaining spending requirement.
6. The user reviews estimated cashback and the offer expiration date.
7. The system monitors available records for the expected reward credit.

**Expected Result:** If verified qualifying spending is $350, the system displays $150 as the remaining spending requirement.

**Postcondition:** Offer qualification progress is maintained based on available financial records and documented conditions.

### 8.7 Use Case: Financial Anomaly Notification

**Use Case ID:** UC-06

**Primary Actor:** Authenticated user.

**Precondition:** Sufficient financial records are available for anomaly detection.

**Main Workflow:**

1. New financial records become available.
2. The anomaly detection engine evaluates supported financial rules.
3. A potential financial discrepancy is identified.
4. The system creates an anomaly record containing supporting evidence.
5. An in-app notification is generated according to user preferences.
6. The user reviews the anomaly.
7. The user may dismiss the alert, request further investigation, or provide additional information.

**Postcondition:** The anomaly and its review status are maintained for future reference.

### 8.8 Use Case: Financial Data Deletion

**Use Case ID:** UC-07

**Primary Actor:** Authenticated user.

**Precondition:** The user owns the financial records being requested for deletion.

**Main Workflow:**

1. The user initiates a data deletion request.
2. The system validates the user's identity and resource ownership.
3. The system identifies affected records and associated dependencies.
4. The user reviews and confirms the deletion request.
5. The system processes the request under its retention and deletion policies. For a connection being deleted, it stops synchronization and revokes provider access where applicable.
6. Affected financial summaries and derived results are updated.
7. The system communicates the deletion status to the user.

**Postcondition:** Requested data is deleted according to the established retention policy, and dependent financial information remains consistent.

### 8.9 Discover AFIP and complete onboarding

**Use Case ID** UC-08

**Primary actor** Visitor or newly authenticated user.

1. The visitor reviews the public landing page, product screenshots, demo video, security information, and FAQ.
2. The visitor registers and verifies their email or uses Google sign-in where supported. Returning users can use email sign-in and applicable account recovery.
3. The user chooses Plaid Link, independent CSV/OFX import, or synthetic demo data, or skips setup.
4. The user enters the authenticated app, can navigate to all nine modules, and can return to account setup later.
5. The user can log out and end their session.

### 8.10 Connect institutions and synchronize financial activity

**Use Case ID** UC-09

**Primary actor** Authenticated user.

1. The user opens Plaid Link with a server-created link token, completes the provider authorization flow, and selects the accounts to share.
2. The backend exchanges the public token server-side, stores the access token encrypted, and creates the user-owned connection and accounts. The user may repeat this flow for another institution.
3. A worker retrieves available balances and syncs transactions. Later verified webhooks, scheduled jobs, or supported manual requests trigger incremental sync.
4. The worker applies transaction changes, resolves confirmed overlap with imports, and stores the next cursor in PostgreSQL. Committed changes update downstream financial results.
5. The user sees the connection state and last successful sync. During a transient failure, the worker retries from the last committed state and the app reports the error or stale data.

### 8.11 Reconnect, disconnect, or revoke consent

**Use Case ID** UC-10

**Primary actor** Authenticated connection owner.

1. An expired authorization or provider error leads to a reconnect prompt. The owner completes Plaid Link update mode or a supported replacement authorization, then sync resumes for the authorized accounts.
2. The owner can disconnect the institution in AFIP. The system stops updates and requests provider revocation, displaying any pending provider action. Verified provider-side revocations also stop affected updates.
3. The owner can request deletion under the financial data deletion use case. The system applies the retention policy to source and derived data and prevents late events from restoring revoked access or deleted records.

### 8.12 Review and simulate credit health

**Use Case ID** UC-11

**Primary actor** Authenticated cardholder.

1. The user views available limits, outstanding and statement balances, payment due dates, minimum payments, and data sources for their cards.
2. The user checks individual and combined utilization, coverage and trends, and evidence for any risk indicators or payment reminders.
3. The user models a planned purchase or repayment and compares the simulated utilization with the observed baseline.
4. The user may record a dated credit score and review it as a user-entered value.
5. The user reviews explanations of common credit factors and evidence-based suggestions. Where card data is missing, the app explains which calculations and alerts are unavailable.

## 9. Functional Requirements

### 9.1 Authentication and Account Management

| ID | Requirement |
| --- | --- |
| FR-001 | The system shall allow users to register and securely sign in. |
| FR-002 | The system shall support secure session management, logout, and session expiration. |
| FR-003 | The system shall restrict access to financial records based on authenticated user identity and resource ownership. |
| FR-004 | Users shall be able to manage their profile and application preferences. |
| FR-005 | Users shall be able to request deletion of their personal and financial data. |

### 9.2 Financial Account Management

| ID | Requirement |
| --- | --- |
| FR-006 | Users shall be able to create, view, update, and remove financial accounts. |
| FR-007 | The system shall support checking accounts, savings accounts, and credit cards. |
| FR-008 | Each financial account shall maintain its account type, institution, currency, and balance information where available, with provenance and freshness when known. |
| FR-009 | The system shall associate financial transactions with their corresponding accounts. |
| FR-010 | The system shall distinguish confirmed account balances from estimated or unavailable balances. |

### 9.3 Financial Data Ingestion

| ID | Requirement |
| --- | --- |
| FR-011 | The system shall support manual CSV and OFX financial statement imports independently of any Plaid connection. |
| FR-012 | The system shall validate uploaded file formats, sizes, and required data fields. |
| FR-013 | The system shall normalize transaction dates, amounts, descriptions, and account information. |
| FR-014 | The system shall prevent duplicate imports of previously processed financial records. |
| FR-015 | The system shall preserve source references for imported transactions. |
| FR-016 | The system shall support background processing of financial imports. |
| FR-017 | Users shall be able to view import status and processing errors. |
| FR-018 | The system shall support manually entered financial records, structured refund confirmations with source references and evidence status, and synthetic demonstration datasets. |
| FR-019 | The system shall flag ambiguous or invalid records for user review. |

### 9.4 Financial Dashboard and Transaction Management

| ID | Requirement |
| --- | --- |
| FR-020 | The system shall display a consolidated overview of users' financial accounts. |
| FR-021 | The system shall calculate income, expenses, outstanding liabilities, and net financial position where sufficient data is available. |
| FR-022 | Users shall be able to view, search, sort, and filter transactions. |
| FR-023 | The system shall support transaction categorization and user corrections. |
| FR-024 | The system shall display historical cash-flow and spending trends. |
| FR-025 | The dashboard shall summarize active investigations, financial anomalies, and relevant offers. |
| FR-026 | Financial summaries shall reflect confirmed transaction relationships and applicable corrections. |

### 9.5 Financial Reconciliation

| ID | Requirement |
| --- | --- |
| FR-027 | The system shall identify potential internal transfers between user-owned accounts. |
| FR-028 | The system shall identify corresponding credit card payment transactions. |
| FR-029 | The system shall associate supported refund transactions with original purchases. |
| FR-030 | The system shall evaluate candidate matches using amounts, dates, account information, and transaction descriptions. |
| FR-031 | The system shall provide match-quality indicators for proposed transaction relationships. |
| FR-032 | Users shall be able to confirm, reject, or correct proposed matches. |
| FR-033 | The system shall exclude verified internal transfers from spending and income calculations. |
| FR-034 | The system shall preserve unmatched and ambiguous transactions for further review. |
| FR-035 | The system shall maintain an auditable history of reconciliation decisions. |

### 9.6 Financial Anomaly Detection

| ID | Requirement |
| --- | --- |
| FR-036 | The system shall identify potential duplicate financial charges. |
| FR-037 | The system shall identify unexpected fees using supported detection rules. |
| FR-038 | The system shall identify missing or incomplete refunds when sufficient refund evidence is available. |
| FR-039 | The system shall detect supported changes in recurring payment amounts. |
| FR-040 | The system shall identify potentially missing expected financial credits. |
| FR-041 | Each anomaly shall contain its detection reason, supporting evidence, and review status. |
| FR-042 | Users shall be able to review, dismiss, or investigate detected anomalies. |

### 9.7 Agentic Financial Investigation

| ID | Requirement |
| --- | --- |
| FR-043 | Users shall be able to initiate investigations into supported financial discrepancies. |
| FR-044 | The system shall create a persistent investigation case for each investigation request. |
| FR-045 | The AI orchestration layer shall coordinate authorized investigation workflows. |
| FR-046 | AI workflows shall retrieve relevant financial evidence through restricted financial tools. |
| FR-047 | The system shall evaluate alternative explanations for supported financial discrepancies. |
| FR-048 | Authoritative financial calculations shall be performed by deterministic financial engines. |
| FR-049 | Investigation findings shall include references to supporting financial records. |
| FR-050 | The system shall identify insufficient evidence and unresolved questions. |
| FR-051 | The system shall preserve investigation findings and execution history. |
| FR-052 | Users shall be able to reopen supported investigation cases when additional evidence becomes available. |
| FR-053 | AI investigations shall enforce execution limits, tool permissions, and failure handling. |

### 9.8 Financial MCP Server and Connectors

| ID | Requirement |
| --- | --- |
| FR-054 | The system shall expose approved financial capabilities through a restricted Financial MCP server. |
| FR-055 | MCP tools shall accept validated inputs and return structured outputs. |
| FR-056 | Each financial tool invocation shall enforce resource-level authorization. |
| FR-057 | Financial MCP tools shall reuse existing financial domain services. |
| FR-058 | AI agents shall not receive unrestricted database access or financial transaction execution capabilities. |
| FR-059 | Financial data connectors shall produce normalized records with source provenance. |
| FR-060 | Connectors shall support input validation, duplicate import prevention, and explicit error reporting. |

### 9.9 Financial Scenario Simulation

| ID | Requirement |
| --- | --- |
| FR-061 | Users shall be able to create, modify, save, and delete financial scenarios. |
| FR-062 | Users shall be able to configure starting balances, income, expenses, and one-time financial events. |
| FR-063 | The system shall support recurring financial events within simulation periods. |
| FR-064 | The simulation engine shall calculate projected cash flows and monthly financial balances. |
| FR-065 | Users shall be able to compare alternative financial scenarios. |
| FR-066 | Simulation results shall display their underlying assumptions. |
| FR-067 | The system shall distinguish simulated projections from actual financial records. |

### 9.10 Credit Card Promotions

| ID | Requirement |
| --- | --- |
| FR-068 | Users shall be able to register documented credit card promotional terms. |
| FR-069 | The system shall track promotional qualification periods and expiration dates. |
| FR-070 | The system shall calculate qualifying spending according to documented conditions. |
| FR-071 | The system shall adjust qualifying spending for applicable refunds and exclusions. |
| FR-072 | The system shall calculate remaining promotional spending requirements. |
| FR-073 | The system shall compare expected statement credits with available financial records. |
| FR-074 | The system shall flag potentially unmet promotional conditions and approaching deadlines. |

### 9.11 Personalized Offers and Cashback Intelligence

| ID | Requirement |
| --- | --- |
| FR-075 | The system shall maintain a structured financial offer catalog. |
| FR-076 | Users shall be able to manually add and manage personalized offers. |
| FR-077 | The system shall distinguish personalized offers from publicly available promotions. |
| FR-078 | Offers shall include documented eligibility conditions, activation requirements, reward limits, and expiration dates. |
| FR-079 | The system shall identify potentially eligible transactions and associated credit cards. |
| FR-080 | The system shall calculate qualifying spending and remaining spending requirements. |
| FR-081 | The system shall calculate estimated cashback according to supported offer rules. |
| FR-082 | The system shall evaluate applicable refunds, exclusions, and reward caps. |
| FR-083 | The system shall compare expected rewards with recorded financial credits. |
| FR-084 | The system shall identify expired, unverified, or incomplete offer information. |
| FR-085 | The system shall evaluate offer combinations only when documented conditions explicitly permit them. |

### 9.12 Notifications and Continuous Monitoring

| ID | Requirement |
| --- | --- |
| FR-086 | The system shall generate in-app notifications for supported financial events. |
| FR-087 | Users shall receive notifications when financial imports and investigations are completed. |
| FR-088 | The system shall generate alerts for newly detected financial anomalies. |
| FR-089 | The system shall notify users about approaching offer expiration dates and promotional deadlines. |
| FR-090 | Users shall be able to manage notification preferences. |
| FR-091 | The system shall prevent duplicate notifications for the same financial event. |
| FR-092 | The system shall reevaluate relevant financial conditions following committed imports or synchronization changes and during scheduled monitoring. |

### 9.13 Administration and Auditability

| ID | Requirement |
| --- | --- |
| FR-093 | The system shall maintain audit records for relevant security and financial data operations. |
| FR-094 | Authorized users shall be able to review relevant import and investigation histories. |
| FR-095 | The system shall maintain consistency between source financial records and derived financial results. |
| FR-096 | The system shall update affected financial summaries following authorized corrections or deletions. |
| FR-097 | The system shall provide understandable error messages when supported operations cannot be completed. |
| FR-098 | The system shall provide an isolated demonstration mode. Public demos shall accept only synthetic financial fixtures or Plaid Sandbox data and shall block production connections and real financial record uploads. |

### 9.14 Landing Page, Sign-In, and Onboarding

| ID | Requirement |
| --- | --- |
| FR-099 | The system shall provide a premium, responsive public FinTech landing page with a hero section, product features, screenshots, a demonstration video, security information, FAQ, footer, and paths to register or sign in. Public media shall use approved synthetic or Sandbox records. |
| FR-100 | The system shall support registration with verified email, email sign-in, Google sign-in where the identity provider supports it, and applicable account recovery. Authentication shall establish a secure session and logout shall invalidate the AFIP session. |
| FR-101 | The system shall offer three onboarding choices after sign-in. Users shall be able to connect through Plaid, import CSV or OFX statements, or explore isolated synthetic data. Users may skip onboarding and connect accounts or import statements later from the authenticated app. |
| FR-102 | The authenticated app shall provide dedicated navigation to all nine product modules and account and connection settings. A user who skips setup or has no data shall be able to navigate and see appropriate empty states. |

### 9.15 Plaid Sandbox Connector

| ID | Requirement |
| --- | --- |
| FR-103 | The MVP shall include a dedicated read-only Plaid Sandbox connector. The Next.js app shall launch Plaid Link with a link token created by FastAPI. The backend shall bind the exchange to the authenticated user and exchange the Link public token for an access token server-side. Retried Link completion shall avoid duplicating connection records. [Plaid Link](https://plaid.com/docs/link/), [Plaid Item token exchange](https://plaid.com/docs/api/items/#itempublic_tokenexchange). |
| FR-104 | The connector shall support multiple institution connections for one user. It shall retrieve and persist authorized accounts and available balances in PostgreSQL, identify their source and observation time, and surface stale or unavailable fields. Cached or last retrieved values shall be labeled accordingly. [Plaid Accounts API](https://plaid.com/docs/api/accounts/). |
| FR-105 | The connector shall use Plaid Transactions Sync for initial retrieval and incremental updates. It shall maintain a durable, per-connection cursor and process every page in an update before advancing the committed cursor. [Plaid Transactions Sync API](https://plaid.com/docs/api/products/transactions/#transactionssync). |
| FR-106 | The connector shall apply added, modified, and removed entries and distinguish pending from posted activity. It shall use provider transaction identifiers and pending-to-posted relationships where reported, preserve provenance, and prevent duplicate effects from replays. Pending activity shall be provisional and excluded from verified spending and rewards. [Plaid transaction states](https://plaid.com/docs/transactions/transactions-data/). |
| FR-107 | Verified webhooks shall trigger synchronization for the affected connection. Scheduled synchronization shall also run for active authorized connections and recover updates if webhook delivery is missed. |
| FR-108 | Users shall see connection status, last successful AFIP sync time, and actionable error or reconnect states. An authorized user shall be able to manually sync the latest available data for an active connection. A provider-side refresh shall be requested when permitted by provider and institution capabilities, with the result and freshness limitations shown to the user. [Plaid Transactions Refresh API](https://plaid.com/docs/api/products/transactions/#transactionsrefresh). |
| FR-109 | Owners shall be able to reconnect using Plaid Link update mode or a supported replacement authorization. The connector shall resume authorized synchronization from the durable state when the Item is repaired and prevent duplication if a replacement connection requires a fresh sync. [Plaid Link update mode](https://plaid.com/docs/link/update-mode/). |
| FR-110 | Owners shall be able to disconnect an institution and revoke consent. AFIP shall stop synchronization locally, request provider-side removal where applicable, and process verified revocations initiated through the provider. It shall show when revocation is pending or completed and offer the applicable data deletion flow. [Plaid Item removal](https://plaid.com/docs/api/items/#itemremove). |
| FR-111 | Statement imports and provider sync shall check for overlap on the same user-owned account in either ingestion order. A verified overlap shall count once while retaining both source references. Ambiguous cases shall be reviewable. CSV and OFX uploads shall remain usable during Plaid outages and without a Plaid account. |
| FR-112 | Committed synchronization changes shall update account views and trigger applicable reconciliation, anomaly detection, credit health, rewards, and notifications through shared domain services. Corrections and removals shall refresh affected derived results, and retries shall avoid duplicate effects. |

### 9.16 Credit Health

| ID | Requirement |
| --- | --- |
| FR-113 | The system shall display documented credit limits, outstanding balances, statement balances, payment due dates, and minimum payments where available. It shall use Plaid Liabilities where supported and authorized, and preserve source and observation date for each value. Missing limits, dates, and payment information shall remain unknown. [Plaid Liabilities API](https://plaid.com/docs/api/products/liabilities/). |
| FR-114 | The system shall calculate individual utilization as outstanding debt divided by the documented positive credit limit. Combined utilization shall divide the sum of outstanding debt by the sum of the limits for the same eligible cards, using comparable currency and balance definitions. Cards with missing or invalid inputs shall be excluded with disclosed coverage. If there are no eligible cards, utilization shall remain unavailable. |
| FR-115 | The system shall flag high or increasing utilization with explainable risk indicators based on documented inputs and comparable observations. Alert policies shall be documented as product rules with no claim that they are universal scoring thresholds. |
| FR-116 | Users shall receive configurable upcoming payment reminders when a due date is documented. Reminders shall show supported statement or minimum amounts when available, respect notification preferences, and avoid inferring payment status or duplicating alerts. |
| FR-117 | Users shall be able to simulate planned card purchases and repayments, view the change in individual and combined utilization, and inspect the assumptions and coverage. Simulation inputs and results shall remain separate from observed balances and transactions. |
| FR-118 | The system shall show historical credit health trends from dated observations and let users add, correct, and delete dated credit score entries labeled as user-entered. Score history shall record source or model information only if the user supplies it. |
| FR-119 | The system shall explain payment history, utilization, account age, credit inquiries, and credit mix. Personalized suggestions shall connect documented observations to behaviors that may help or harm credit and cite reliable educational sources. The system shall neither invent scoring formulas nor promise score changes. Ordinary Plaid account, Transactions, and Liabilities connectivity shall not be presented as a source of official credit scores. [CFPB credit score factors](https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-score-en-315/). |

### 9.17 Offer Ingestion and Transaction-Based Rewards

| ID | Requirement |
| --- | --- |
| FR-120 | The system shall ingest manually entered and synthetic offers through an offer-specific contract and catalog, with provenance for coupons, card promotions, and cashback offers. Future automated offer sources require supported and authorized integrations. The Plaid financial connector shall not be treated as a source of personalized issuer offers. |
| FR-121 | The rewards engine shall apply the same documented terms to eligible transactions from manual imports and Plaid sync. Verified cross-source overlap shall count once. Refunds, exclusions, activation requirements, caps, and recorded reward credits shall be applied consistently across sources. |

## 10. Non-Functional Requirements

### 10.1 Performance

| ID | Requirement |
| --- | --- |
| NFR-001 | Standard REST API requests should achieve a 95th-percentile response time below 500 milliseconds under the defined MVP benchmark workload, excluding long-running operations. |
| NFR-002 | The financial dashboard should load within three seconds under defined test conditions. |
| NFR-003 | The system should process a statement containing 10,000 transactions within 30 seconds under defined benchmark conditions. |
| NFR-004 | Long-running imports, connection synchronization, reconciliation processes, and AI investigations shall execute without blocking standard application operations. |
| NFR-005 | Database queries shall utilize appropriate indexing, pagination, and query optimization. |
| NFR-006 | Frequently accessed derived financial information may be cached without compromising financial correctness or data isolation. |

### 10.2 Security

| ID | Requirement |
| --- | --- |
| NFR-007 | Production network communications shall be encrypted using HTTPS/TLS. |
| NFR-008 | Sensitive financial data shall be encrypted at rest where supported by the infrastructure. |
| NFR-009 | Authentication credentials, API keys, and database secrets shall be managed securely. |
| NFR-010 | The system shall enforce server-side authentication and resource-level authorization. |
| NFR-011 | User-provided inputs shall be validated to mitigate injection attacks and malformed requests. |
| NFR-012 | Uploaded files shall be subject to format, content, and size validation. |
| NFR-013 | Public-facing endpoints shall implement appropriate rate-limiting controls. |
| NFR-014 | Cross-origin requests shall be restricted to approved origins. |
| NFR-015 | Internal services and databases shall not be directly exposed to unauthorized public access. |
| NFR-016 | Application dependencies shall undergo automated vulnerability scanning. |
| NFR-017 | Authentication sessions and tokens shall enforce expiration and appropriate validation. |
| NFR-018 | AI agents and MCP tools shall operate under least-privilege access policies. |

### 10.3 Privacy and Data Protection

| ID | Requirement |
| --- | --- |
| NFR-019 | Financial records shall remain isolated between individual users. |
| NFR-020 | Sensitive financial information shall not be exposed through application logs or error responses. |
| NFR-021 | External AI providers shall receive only the minimum information required to perform authorized tasks. |
| NFR-022 | Users shall retain control over the deletion of their personal and financial information. |
| NFR-023 | The system shall establish documented data retention and deletion policies. |
| NFR-024 | Public demonstrations and test environments shall use synthetic financial data or Plaid Sandbox records exclusively, with storage and credentials isolated from any future production environment. |

### 10.4 Financial Accuracy and Data Integrity

| ID | Requirement |
| --- | --- |
| NFR-025 | Authoritative monetary calculations shall use exact decimal or integer-based monetary representations. |
| NFR-026 | Financial calculations shall follow explicitly defined rounding conventions. |
| NFR-027 | Database operations shall preserve transactional consistency and referential integrity. |
| NFR-028 | Repeated processing of identical financial imports shall not create duplicate financial records. |
| NFR-029 | Uncertain financial relationships shall not be silently classified as verified matches. |
| NFR-030 | Derived financial results shall remain traceable to their underlying source records and calculation rules. |
| NFR-031 | Financial summaries shall remain consistent following authorized corrections and deletions. |
| NFR-032 | Supported deterministic financial calculations shall achieve exact correctness against validated benchmark cases. |

### 10.5 Reliability and Fault Tolerance

| ID | Requirement |
| --- | --- |
| NFR-033 | Background tasks shall support controlled retries for recoverable failures. |
| NFR-034 | Retried operations shall not introduce duplicate financial records or inconsistent results. |
| NFR-035 | Failed operations shall preserve sufficient diagnostic information for troubleshooting. |
| NFR-036 | External service failures shall be handled using appropriate timeouts and error-handling mechanisms. |
| NFR-037 | Interrupted financial processing shall be recoverable without corrupting existing financial records. |
| NFR-038 | Failure of an external AI provider shall not prevent access to core non-AI financial functionality. |
| NFR-039 | Critical processing operations shall maintain explicit execution states. |

### 10.6 Availability and Recovery

| ID | Requirement |
| --- | --- |
| NFR-040 | The system shall provide health checks for critical application components. |
| NFR-041 | Persistent financial records shall survive application restarts. |
| NFR-042 | Database backup and restoration procedures shall be documented and tested before accepting real financial data. |
| NFR-043 | Application failures shall present understandable recovery or retry options where appropriate. |
| NFR-044 | Planned maintenance and known service limitations shall be documented. |

### 10.7 Scalability

| ID | Requirement |
| --- | --- |
| NFR-045 | The architecture shall support independent scaling of background workers when justified by workload. |
| NFR-046 | Financial data processing shall support batching and efficient retrieval of large transaction datasets. |
| NFR-047 | Application components shall avoid unnecessary dependencies on local process memory for persistent state. |
| NFR-048 | The system shall support increased workloads without requiring fundamental changes to financial business logic. |
| NFR-049 | Resource-intensive financial and AI operations shall enforce configurable execution limits. |

### 10.8 Maintainability and Extensibility

| ID | Requirement |
| --- | --- |
| NFR-050 | The application shall maintain clear separation between presentation, business logic, and data-access responsibilities. |
| NFR-051 | Financial business logic shall be reusable across REST APIs, background workers, and MCP tools. |
| NFR-052 | Application interfaces shall utilize consistent naming conventions and typed data contracts. |
| NFR-053 | Database schema changes shall be managed through version-controlled migrations. |
| NFR-054 | External integrations shall utilize modular connectors and provider abstractions. |
| NFR-055 | Application configuration shall be managed through environment-specific settings. |
| NFR-056 | Important architectural decisions and technical limitations shall be documented. |

### 10.9 Usability and Accessibility

| ID | Requirement |
| --- | --- |
| NFR-057 | The application shall provide responsive layouts for desktop and mobile devices. |
| NFR-058 | Financial information shall be presented using clear, consistent, and understandable terminology. |
| NFR-059 | Application workflows shall provide appropriate loading, success, empty, and error states. |
| NFR-060 | Primary workflows shall support keyboard navigation and accessible interface components. |
| NFR-061 | Financial charts and visualizations shall provide understandable labels and relevant context. |
| NFR-062 | Verified financial information, estimates, projections, and uncertain findings shall be visually distinguishable. |

### 10.10 Observability

| ID | Requirement |
| --- | --- |
| NFR-063 | The application shall generate structured operational logs. |
| NFR-064 | API requests and background operations shall support correlation identifiers for troubleshooting. |
| NFR-065 | The system shall collect relevant performance and error metrics. |
| NFR-066 | AI execution records shall capture applicable latency, tool usage, token consumption, and execution status without exposing unnecessary sensitive information. |
| NFR-067 | Financial processing failures and security-related events shall be auditable. |

### 10.11 AI Reliability and Safety

| ID | Requirement |
| --- | --- |
| NFR-068 | AI-generated findings shall reference accessible and relevant supporting evidence. |
| NFR-069 | Authoritative financial calculations shall be independently verified through deterministic software. |
| NFR-070 | AI workflows shall identify insufficient evidence and avoid unsupported conclusions. |
| NFR-071 | AI executions shall enforce configurable time, token, retry, and tool-call limits. |
| NFR-072 | Uploaded documents and external content shall be treated as untrusted inputs to mitigate prompt-injection risks. |
| NFR-073 | AI-generated structured outputs shall undergo schema validation before further processing. |
| NFR-074 | External AI provider failures shall produce controlled and understandable failure states. |
| NFR-075 | AI agents shall not execute payments, move money, or perform unauthorized financial actions. |

### 10.12 Testability and Deployment

| ID | Requirement |
| --- | --- |
| NFR-076 | Core financial engines shall support independent automated testing. |
| NFR-077 | Automated tests shall cover financial correctness, API integration, authentication, authorization, and critical user workflows. |
| NFR-078 | Financial benchmarks shall utilize reproducible datasets with known expected results. |
| NFR-079 | The local development environment shall support reproducible containerized configuration. |
| NFR-080 | Continuous integration shall execute required automated checks before changes are released. |
| NFR-081 | Deployment configuration shall remain independent of application business logic. |
| NFR-082 | Benchmark results and implementation claims shall be supported by reproducible measurements. |

### 10.13 Preliminary Performance Targets

| Metric | Proposed MVP Target |
| --- | --- |
| Standard API response time (p95) | Under 500 ms |
| Dashboard loading time | Under 3 seconds |
| Statement import benchmark | 10,000 transactions |
| Statement processing time | Under 30 seconds |
| Concurrent active users in load test | 25 |
| Core financial engine test coverage | At least 90% |
| Overall backend test coverage | At least 80% |
| Supported deterministic financial calculation correctness | 100% against validated test cases |
| Unauthorized cross-user access | Zero successful attempts in the defined security test suite |
| Duplicate records from identical statement reimports | Zero in validated test cases |

These targets represent preliminary engineering objectives rather than measured results. Benchmark hardware, workload characteristics, network conditions, dataset composition, and deployment environments shall be documented before formal evaluation.

### 10.14 Consumer Accessibility and Financial Connector Quality

| ID | Requirement |
| --- | --- |
| NFR-083 | The landing page, authentication, onboarding, and authenticated modules shall support desktop and mobile layouts, keyboard navigation with visible focus, accessible names and status messages for assistive technology, and usable text alternatives for essential media and charts. The demo video shall have captions. |
| NFR-084 | AFIP shall never solicit, collect, or retain bank login passwords, card PINs, CVVs, or bank authentication codes. Any financial institution authentication shall occur in the provider-hosted Link or institution flow. |
| NFR-085 | Banking access tokens shall be encrypted in PostgreSQL using separately managed keys. Only authorized server-side connector operations shall decrypt them. Bank access tokens, provider secrets, and encryption keys shall never be exposed to frontend clients, AI models, MCP outputs, logs, traces, job payloads, error responses, or GitHub. For the Plaid flow, browser access shall be limited to the link token and the public token needed to complete Link and request exchange. Secret storage and rotation shall be managed per environment. |
| NFR-086 | The webhook receiver shall verify the signature with a trusted Plaid signing key and approved algorithm and validate the timestamp freshness and raw request body hash before scheduling work or mutating financial state. It shall reject events that fail verification and resolve verified events against stored connections for replay-safe processing. [Plaid webhook verification](https://plaid.com/docs/api/webhooks/webhook-verification/). |
| NFR-087 | Connector endpoints, workers, financial data access, and tools shall enforce resource-level authorization and user isolation. Workers shall resolve connection ownership and active consent from trusted server-side state before reading or applying data. |
| NFR-088 | Financial provider access shall be read-only, limited to approved data and consent. AFIP and its AI and MCP interfaces shall have no payment, withdrawal, or money transfer capabilities. AI and MCP shall have access only to explicitly scoped domain evidence, with no credential access or connection-management permissions. |
| NFR-089 | Revocation shall stop synchronization and cancel or invalidate queued and in-flight work for affected accounts. Provider revocation failures shall use a restricted retry path, with any required token encrypted and usable only for revocation. Once confirmed, the connector shall remove that credential. Deletion shall remove the requested records and update affected derived data under the retention policy. Late events and stale jobs shall not restore access or deleted data. |
| NFR-090 | A completed sync update and its cursor shall commit atomically in PostgreSQL. Per-connection concurrency controls and idempotent writes shall prevent duplicate records or partial advancement. A failed or invalidated pagination sequence shall restart from the original cursor for that update. Downstream effects shall be recoverable and repeatable without duplication. [Plaid Transactions Sync API](https://plaid.com/docs/api/products/transactions/#transactionssync). |
| NFR-091 | The connector shall use timeouts, bounded retries with backoff for transient failures and rate limits, and explicit recovery or reconnect states for other failures. It shall record redacted sync, retry, and revocation outcomes and preserve the last successful sync time during failures. Independent imports and other non-Plaid functions shall remain available during provider outages. |
| NFR-092 | Automated CI checks shall cover normalized connector contracts, idempotency, webhook authenticity, token handling, user isolation, and failure and revocation scenarios using test fixtures. A release suite shall also exercise Plaid Sandbox end to end in an isolated, authorized environment with protected secrets. |

## 11. Acceptance Criteria

### 11.1 Authentication and Authorization

| ID | Acceptance Criteria |
| --- | --- |
| AC-001 | A user can successfully register, sign in, and sign out. |
| AC-002 | Unauthorized requests to protected resources are rejected. |
| AC-003 | Expired or invalid authentication credentials are rejected. |
| AC-004 | A user cannot access another user's financial accounts, transactions, documents, offers, or investigations. |

### 11.2 Financial Data Ingestion

| ID | Acceptance Criteria |
| --- | --- |
| AC-005 | Supported CSV and OFX statements are successfully imported and normalized. |
| AC-006 | Invalid or unsupported files are rejected with understandable error messages. |
| AC-007 | Reimporting an identical statement does not create duplicate transactions. |
| AC-008 | Imported transactions retain their original source references. |
| AC-009 | Failed imports do not corrupt existing financial records. |
| AC-010 | Users can view import progress, completion status, and processing errors. |

### 11.3 Financial Dashboard

| ID | Acceptance Criteria |
| --- | --- |
| AC-011 | The dashboard accurately displays financial accounts and available balances. |
| AC-012 | Income, expenses, and outstanding liabilities match validated financial records. |
| AC-013 | Verified internal transfers are excluded from spending and income totals. |
| AC-014 | Financial summaries update following authorized transaction corrections. |
| AC-015 | Unavailable balances and incomplete financial information are clearly identified. |
| AC-016 | Users can search, filter, and categorize financial transactions. |

### 11.4 Financial Reconciliation

| ID | Acceptance Criteria |
| --- | --- |
| AC-017 | Supported internal transfers between user-owned accounts are correctly identified. |
| AC-018 | A $500 credit card purchase followed by a verified $500 credit card payment results in $500 of actual spending rather than $1,000. |
| AC-019 | Supported refunds are correctly associated with their original purchases. |
| AC-020 | Ambiguous transaction matches remain unresolved until sufficient evidence or user confirmation is available. |
| AC-021 | Users can confirm, reject, and correct proposed transaction relationships. |
| AC-022 | Repeated reconciliation does not create duplicate transaction relationships. |
| AC-023 | Reconciliation decisions remain traceable to relevant financial records. |

### 11.5 Financial Anomaly Detection

| ID | Acceptance Criteria |
| --- | --- |
| AC-024 | Supported potential duplicate charges are detected in validated test datasets. |
| AC-025 | Supported recurring payment changes and unexpected fees are identified. |
| AC-026 | Missing or incomplete refunds are flagged when sufficient evidence exists. |
| AC-027 | Each detected anomaly includes a reason and supporting financial records. |
| AC-028 | Users can review, dismiss, or investigate detected anomalies. |
| AC-029 | Potential anomalies are not presented as confirmed fraudulent activity. |

### 11.6 Agentic AI and Financial Investigation

| ID | Acceptance Criteria |
| --- | --- |
| AC-030 | Users can initiate supported financial investigations and retrieve their results. |
| AC-031 | AI workflows retrieve financial information exclusively through authorized interfaces. |
| AC-032 | Investigation reports include valid references to supporting financial records and identify manually entered refund evidence as user-provided. |
| AC-033 | A documented $300 refund with only $180 in verified corresponding credits results in an unreconciled amount of $120, assuming no other applicable adjustments. |
| AC-034 | Insufficient evidence results in an explicitly uncertain or inconclusive finding. |
| AC-035 | Authoritative monetary calculations are independently verified by deterministic financial engines. |
| AC-036 | Investigation history remains available after application restarts. |
| AC-037 | AI provider failures are handled without interrupting core non-AI functionality. |
| AC-038 | Investigation execution limits prevent uncontrolled tool calls and resource consumption. |

### 11.7 Financial MCP Server and Connectors

| ID | Acceptance Criteria |
| --- | --- |
| AC-039 | Authorized MCP tools successfully invoke the corresponding financial domain services. |
| AC-040 | Invalid tool inputs are rejected through schema validation. |
| AC-041 | Unauthorized tool requests and cross-user resource access are rejected. |
| AC-042 | MCP tools return structured financial results and relevant evidence references. |
| AC-043 | AI agents cannot execute arbitrary SQL queries or initiate financial transactions. |
| AC-044 | Supported data connectors produce consistent, normalized financial records with source provenance. |

### 11.8 Financial Scenario Simulation

| ID | Acceptance Criteria |
| --- | --- |
| AC-045 | Users can create financial scenarios using validated financial assumptions. |
| AC-046 | Projected cash flows match independently calculated expected results. |
| AC-047 | One-time and recurring financial events are correctly applied within the simulation period. |
| AC-048 | Users can compare at least two financial scenarios. |
| AC-049 | Saved scenarios retain their original assumptions and results. |
| AC-050 | Simulated financial information remains distinguishable from actual financial records. |

### 11.9 Credit Card Promotions

| ID | Acceptance Criteria |
| --- | --- |
| AC-051 | Users can record supported credit card promotional terms and qualification deadlines. |
| AC-052 | Qualifying spending is calculated according to documented promotional conditions. |
| AC-053 | Applicable refunds and exclusions correctly adjust qualifying spending. |
| AC-054 | Remaining spending requirements are calculated accurately. |
| AC-055 | Expected statement credits can be compared with available financial records. |
| AC-056 | Expired or unmet promotional conditions are clearly identified. |

### 11.10 Personalized Offers and Cashback Intelligence

| ID | Acceptance Criteria |
| --- | --- |
| AC-057 | Users can create and manage manual or synthetic financial offers. |
| AC-058 | Offer eligibility is evaluated according to documented conditions. |
| AC-059 | An offer requiring $500 in qualifying spending correctly displays $150 remaining after $350 in verified eligible purchases. |
| AC-060 | Cashback calculations correctly apply supported reward percentages, fixed rewards, and reward caps. |
| AC-061 | Expired offers are excluded from active savings opportunities. |
| AC-062 | Personalized offers are not automatically treated as available to all users. |
| AC-063 | Unsupported or undocumented offer combinations are not presented as valid. |
| AC-064 | Uncertain reward eligibility is clearly communicated. |

### 11.11 Notifications and Monitoring

| ID | Acceptance Criteria |
| --- | --- |
| AC-065 | Supported financial anomalies generate relevant in-app notifications. |
| AC-066 | Completed imports and investigations generate appropriate status notifications. |
| AC-067 | Approaching promotional deadlines generate reminders according to user preferences. |
| AC-068 | Repeated processing does not generate duplicate notifications for the same event. |
| AC-069 | Relevant financial conditions are reevaluated when new records become available. |

### 11.12 Security and Privacy

| ID | Acceptance Criteria |
| --- | --- |
| AC-070 | Automated security tests identify no successful unauthorized cross-user access within the defined test suite. |
| AC-071 | Application source code and version-controlled files contain no committed production credentials or confidential financial data. |
| AC-072 | Sensitive financial information is not unnecessarily exposed through application logs or error responses. |
| AC-073 | Malicious or unsupported file uploads are safely rejected. |
| AC-074 | Tested prompt-injection attempts do not result in unauthorized financial tool execution or data disclosure. |
| AC-075 | Authorized financial data deletion updates or removes affected derived records according to the established retention policy. |
| AC-076 | Production communication uses HTTPS, and internal services are protected from unauthorized public access. |

### 11.13 Performance and Reliability

| ID | Acceptance Criteria |
| --- | --- |
| AC-077 | Standard API endpoints satisfy the approved latency targets under the defined benchmark workload. |
| AC-078 | Statement ingestion satisfies the approved transaction-processing targets under documented test conditions. |
| AC-079 | Background task retries do not introduce duplicate records or inconsistent financial results. |
| AC-080 | Persistent financial records survive application restarts. |
| AC-081 | Supported deterministic financial calculations pass all validated correctness test cases. |
| AC-082 | Required automated tests pass before application release. |
| AC-083 | Benchmark results are reproducible using documented datasets, configurations, and execution procedures. |

### 11.14 MVP Release Acceptance

The full MVP shall be considered ready for release when the following conditions are met.

- The consumer experience, all nine MVP modules, and the P0 and P1 deliverables are implemented and validated. A P0-only release is a limited demonstration under Section 6.7.
- The mandatory Plaid Sandbox workflow passes automated integration, recovery, and security acceptance tests. CSV/OFX import passes on its own and with overlapping synced transactions.
- Credit health, card promotions, and rewards pass tests for accurate calculations, source provenance, missing data, and alert behavior.
- Critical financial correctness tests pass.
- Authentication, authorization, and user isolation tests pass.
- No known unresolved critical security vulnerabilities remain.
- No known critical data integrity defects remain.
- Core application workflows pass end-to-end testing.
- Approved performance targets are evaluated and any deviations are documented.
- The public demonstration is deployed with isolated synthetic or Plaid Sandbox data and blocks production connections and real financial statements.
- Setup instructions, architecture documentation, and known limitations are documented.
- All publicly reported implementation and benchmark claims are supported by verified results.

Sections 11.15 through 11.19 map the v1.2 additions to acceptance criteria. The planned Requirements Traceability Matrix shall map requirements and acceptance criteria to automated or manual test cases.

### 11.15 Landing, Identity, and Onboarding

| ID | Acceptance Criterion | Verifies |
| --- | --- | --- |
| AC-084 | The public landing page shows the hero, features, screenshots, captioned demo video, security information, FAQ, and footer. Registration and sign-in entry points work at supported desktop and mobile sizes, and product media contains only approved demo data. | FR-099, NFR-083 |
| AC-085 | A user can register and verify an email, sign in with it, complete supported recovery, and log out. Expired sessions and invalid recovery attempts are rejected. Google sign-in works when supported and configured, while email sign-in remains available. | FR-100 |
| AC-086 | A new user can complete each of the three onboarding paths, with the synthetic option isolated from private records. A user who skips reaches the app and can later connect or import from account settings. | FR-101 |
| AC-087 | An authenticated user can navigate to all nine modules and account settings on supported desktop and mobile layouts, including empty states. Keyboard and screen-reader checks verify focus, accessible names, status messages, and essential chart and media alternatives. | FR-102, NFR-083 |

### 11.16 Plaid Sandbox Connection and Synchronization

| ID | Acceptance Criterion | Verifies |
| --- | --- | --- |
| AC-088 | An authenticated user links two Sandbox institutions through Plaid Link and backend token exchange. Each connection persists its authorized accounts and available balances with source and freshness. Replaying a Link completion does not create another record, and cached or missing balances are labeled. | FR-103, FR-104 |
| AC-089 | A paginated test applies added, modified, and removed entries and links a pending-to-posted transition when Plaid reports it. A simulated interruption or provider mutation during pagination restarts from the last committed cursor. Concurrent or repeated triggers preserve one committed result, one posted transaction in verified totals, and the correct cursor after restart. | FR-105, FR-106, NFR-090 |
| AC-090 | A valid signed webhook triggers work for the matching active connection. Missing or invalid signatures, mismatched body hashes, and stale callbacks are rejected before enqueueing or writing financial data. A replay has no duplicate financial effect, and scheduled sync retrieves updates in a missed-webhook case. | FR-107, NFR-086 |
| AC-091 | The owner can request a sync and see its progress, any error, and the last successful sync time. A supported provider refresh is requested when enabled. The unsupported case retrieves available updates without implying a fresh provider pull, and failure preserves the last success timestamp. | FR-108 |
| AC-092 | Simulated timeouts and rate limits trigger bounded retries and recover without duplicate records. An authorization failure prompts reconnect. After successful update mode or replacement authorization, synchronization resumes only for authorized accounts and preserves confirmed records without duplication. | FR-109, NFR-091 |
| AC-093 | User disconnection and a verified provider revocation each stop affected sync. A simulated provider removal failure reports a pending state and is retried through the restricted revocation path. Completion removes the token where applicable. An authorized deletion updates dependent results, and late jobs and webhooks cannot restore revoked access or deleted records. | FR-110, NFR-089 |
| AC-094 | Importing a statement before or after equivalent synchronized records yields one verified purchase with both source references. Ambiguous candidates remain reviewable and distinct purchases are not silently dropped. CSV and OFX imports still succeed with no active connection and during a Plaid outage. | FR-111, NFR-091 |
| AC-095 | A posted transaction, correction, or removal updates the affected financial views, reconciliation, anomalies, credit health, and rewards as applicable. Replaying the same change leaves financial results and applicable notifications unchanged. | FR-112, NFR-090 |

### 11.17 Credit Health Intelligence

| ID | Acceptance Criterion | Verifies |
| --- | --- | --- |
| AC-096 | A supported Liabilities fixture shows available limits, outstanding balances, statement balances, due dates, and minimum payments with provenance. Unsupported or missing values remain visibly unknown, including when only some fields are present. | FR-113 |
| AC-097 | Cards with $500 owed on a $2,000 limit and $200 owed on a $500 limit display 25% and 40% utilization and 28% combined utilization. Adding a card with an unknown limit discloses partial coverage without changing the combined numerator or denominator. A set without eligible cards shows unavailable. | FR-114 |
| AC-098 | Valid dated observations and a known upcoming due date trigger the relevant rising or high utilization alert and payment reminder when enabled. The app explains each indicator, omits unknown payment amounts, and generates no unsupported or duplicate reminders. | FR-115, FR-116 |
| AC-099 | On the first card in the validated utilization fixture, a $200 purchase and $100 repayment produce 30% simulated utilization and 32% combined utilization across the same two cards. The app shows the baseline and assumptions and preserves the observed records. | FR-117 |
| AC-100 | Historical observations show trends by date. Users can add, correct, or delete a dated score entry, which is labeled user-entered and distinguished from observed utilization. | FR-118 |
| AC-101 | Education covers payment history, utilization, account age, inquiries, and credit mix. Suggestions link observed evidence and reliable educational sources and handle insufficient data. No displayed recommendation invents a scoring formula, promises individual score changes, or labels Plaid data as an official credit score. | FR-119 |

### 11.18 Offer Ingestion and Rewards

| ID | Acceptance Criterion | Verifies |
| --- | --- | --- |
| AC-102 | A documented manual or synthetic offer gives the same progress and reward for equivalent imported, synchronized, and mixed transaction histories. The mixed case counts confirmed overlap once and applies refunds, exclusions, activation requirements, caps, and recorded credits. Connecting an institution alone creates no personalized offers. | FR-120, FR-121 |

### 11.19 Financial Integration Security and Demo Boundaries

| ID | Acceptance Criterion | Verifies |
| --- | --- | --- |
| AC-103 | AFIP forms and APIs collect no bank login passwords, card PINs, CVVs, or bank authentication codes. Tests verify encrypted access-token storage and detect no access tokens or provider secrets in browser payloads, AI or MCP payloads, queues, telemetry, errors, or version-controlled content. | NFR-084, NFR-085 |
| AC-104 | Cross-user access attempts against connection, account, transaction, credit, and offer resources fail across REST, worker, and tool boundaries. AI and MCP calls cannot change connections or invoke financial execution, and no AFIP interface can initiate a payment, withdrawal, or transfer. | NFR-087, NFR-088 |
| AC-105 | CI passes the deterministic connector and security tests, and the release suite passes an isolated Plaid Sandbox run covering Link, multiple connections, transaction sync, reconnection, revocation, and supported Liabilities. | NFR-092 |
| AC-106 | The public demo can load approved synthetic or Sandbox records only. Tests confirm the demo rejects production connection settings and unapproved statement uploads and cannot access another environment's data or credentials. | FR-098, NFR-024 |

## 12. Constraints and Dependencies

### 12.1 Technical Constraints

- The initial application shall support USD-denominated financial transactions.
- MVP financial data ingestion shall support independent CSV and OFX statement formats, manual records including structured refund confirmations, synthetic datasets, and read-only Plaid Sandbox connectivity.
- Financial calculations shall depend on the completeness and accuracy of available source records.
- The application shall use a FastAPI modular monolith with a Next.js frontend, Celery workers and scheduling, shared PostgreSQL persistence, and an internal MCP interface. The dedicated Plaid connector shall own provider access and share only authorized normalized data with domain services. See the [proposed architecture diagram](../../README.md#proposed-architecture).
- AI agents shall operate through restricted financial tools and shall not have unrestricted database access.
- Personalized financial offers shall initially depend on manually entered or synthetic offer information.
- Production banking and offer integrations require supported provider capabilities and explicit authorization.

### 12.2 Development Constraints

- An approximately eight-week plan is an ambitious target for MVP development. Release depends on the validation gates in Section 11.14.
- The project shall initially be developed and maintained by a single developer.
- Development shall prioritize free-tier and affordable infrastructure wherever technically feasible.
- Application features shall be implemented incrementally according to their priority and dependencies.
- Advanced functionality shall not compromise financial correctness, security, or core application reliability.
- Technology selection shall consider documentation quality, compatibility, maintainability, and implementation complexity.

### 12.3 External Dependencies

| Dependency | Purpose |
| --- | --- |
| Next.js, React, and TypeScript | Frontend application development and user interface. |
| FastAPI | Backend application and REST API development. |
| PostgreSQL | Persistent financial records, connection state, encrypted access tokens, and synchronization cursors. |
| SQLAlchemy and Alembic | Database access and schema migration management. |
| Redis | Caching and background task infrastructure. |
| Celery | Asynchronous financial processing and scheduled tasks. |
| LangGraph | Agentic workflow orchestration. |
| Google Gemini API | AI-assisted reasoning, investigation, and explanation. |
| Python MCP SDK | Controlled financial tool integration. |
| Identity provider | Secure email authentication, sessions, supported recovery, and Google sign-in where supported. |
| Plaid Sandbox | Required for MVP Link and token exchange, multi-institution account and balance retrieval, Transactions Sync, webhooks, update mode and revocation, and supported Liabilities. |
| Swagger UI and Postman | API documentation and manual API and authorization validation alongside automated tests. |
| GitHub and GitHub Actions | Version control and CI/CD. |
| Docker and Docker Compose | Reproducible application environments. |
| Cloud Hosting Provider | Application deployment and infrastructure hosting. |

Final dependency versions, authentication provider, secret management, and hosting services shall be selected and validated during technical design. The [proposed technology stack](../../README.md#proposed-technology-stack) records the selected technologies and candidate hosts.

### 12.4 Internal Module Dependencies

| Module | Required Dependencies |
| --- | --- |
| Financial Dashboard | Account management, transaction storage, connection status, reconciliation. |
| Data Ingestion | Independent file validation and import, dedicated Plaid connector, overlap resolution, database, background processing. |
| Financial Reconciliation | Normalized transactions and account information. |
| Anomaly Detection | Financial records, reconciliation results, detection rules. |
| Agentic Investigation | Financial evidence, deterministic engines, MCP tools, AI provider. |
| Financial Simulation | Financial assumptions and deterministic simulation engine. |
| Credit Card & Credit Health Intelligence | Card records, supported Liabilities fields, dated observations, user-entered scores, transactions, and promotional terms. |
| Offers and Cashback | Separate offer catalog, canonical imported and synchronized transactions, documented eligibility rules. |
| Notifications | Financial events from imports, sync and investigations, credit health and reward rules, background workers, notification preferences. |

### 12.5 Risks and Mitigation Strategies

| Risk | Potential Impact | Mitigation |
| --- | --- | --- |
| Inaccurate financial calculations | Incorrect financial insights | Exact monetary arithmetic, financial invariants, and automated correctness tests. |
| AI hallucinations | Unsupported investigation findings | Evidence-grounded retrieval, structured outputs, and deterministic verification. |
| Unauthorized data access or token disclosure | Financial privacy violations or provider access exposure | Resource-level authorization, user isolation, encrypted tokens, secret redaction, scoped AI/MCP access, and security testing. |
| Duplicate financial records | Incorrect spending and reward results | Idempotent ingestion, durable cursors, database constraints, and cross-source reconciliation. |
| Ambiguous transaction matching | Incorrect reconciliation | Match-quality indicators and manual confirmation. |
| External AI provider failure | Unavailable AI investigations | Timeouts, controlled retries, and independent non-AI functionality. |
| Hosting limitations | Reduced availability or processing capacity | Resource limits, workload testing, and suitable infrastructure selection. |
| Plaid outage, rate limit, or expired authorization | Stale data or interrupted sync | Scheduled catch-up, bounded retries, explicit freshness and reauthorization, and independent CSV/OFX and manual workflows. |
| Replayed or forged callbacks and revoked access | Unauthorized processing or restored data after revocation | Verify signatures, body, and freshness before processing, make updates idempotent, and check active consent when applying work. |
| Partial Liabilities data or misleading credit health guidance | Unsupported utilization, due dates, or expectations about a score | Preserve unknown fields, disclose coverage, verify indicators against evidence, and cite credit education sources. |
| Production provider approval, fees, or privacy requirements | Delayed or unavailable production banking | Require Sandbox for the MVP and gate production connectivity on approval, cost, privacy, and security validation. |
| Incorrect offer eligibility | Misleading reward estimates | Documented eligibility rules and explicit uncertainty. |
| Single-developer capacity | Delayed full MVP completion | Sequence P0 and P1, retain release gates, and label any P0-only demonstration with its remaining scope. |
| Prompt injection | Unauthorized tool execution or data disclosure | Restricted tool permissions, untrusted input handling, and output validation. |
| Background processing failures | Incomplete or inconsistent financial records | Idempotent jobs, controlled retries, execution tracking, and recovery mechanisms. |

### 12.6 Assumptions

- Users are authorized to access and import the financial records they provide.
- Imported financial statements contain sufficient information for supported financial operations.
- Users understand that financial investigations depend on available evidence.
- Financial scenario projections are based on user-defined assumptions and are not guaranteed outcomes.
- External service providers remain available within their applicable usage limits.
- Public demonstrations use only synthetic or Plaid Sandbox records.
- Plaid product availability, institutional coverage, and field completeness vary. Credit health depends on documented data and displays availability, coverage, and freshness.
- Users review uncertain financial findings before making consequential decisions.

### 12.7 External Service Limitations

AFIP shall account for external service limitations, including API rate limits, usage quotas, service availability, provider pricing, and changing integration capabilities.

The application shall handle external dependency failures gracefully and preserve access to independent financial functionality wherever possible.

The MVP depends on Plaid Sandbox for the banking connector. Production access, provider-triggered refresh entitlements, and institution-specific coverage shall be verified before enabling those capabilities. The MVP offer catalog shall use manual and synthetic sources.

### 12.8 Open Design Decisions

| Decision | Design detail to settle |
| --- | --- |
| Consumer identity and demo entry | Select the email sign-in and recovery mechanism, Google sign-in configuration, and session implementation. Decide whether the public demo also exposes Sandbox Link or uses synthetic fixtures exclusively. |
| Connector operations and infrastructure | Select hosting and secret and key management. Define the authorized Sandbox fixture and callback setup, CI test approach, sync cadence and backoff, history window, and refresh entitlement checks. |
| Financial record identity | Define the account and transaction schema, which evidence establishes cross-source equivalence, how ambiguous candidates are presented, and how source corrections affect confirmed matches. Specify the sync commit and downstream recovery boundary. |
| Consent and data retention | Define disconnect versus deletion choices and retention for source records, derived records, audit events, and backups. Specify provider revocation retry limits and handling of unconfirmed revocations. |
| Credit health and notifications | Validate supported Liabilities fields and freshness assumptions. Set the utilization alert policy, due-date reminder timing, and comparability rules for historical observations. |
| Release capacity and verification | Confirm the browser, device, and assistive technology test matrix, benchmark baselines and workload, and any P1 deliverables pending after a limited demonstration. Approve production connectivity separately if provider, cost, privacy, and security gates are met. |

## 13. Success Metrics

### 13.1 Financial Accuracy Metrics

| Metric | Measurement |
| --- | --- |
| Monetary Calculation Accuracy | Percentage of deterministic financial calculations matching validated expected results. |
| Reconciliation Precision | Percentage of identified transaction matches that are correct. |
| Reconciliation Recall | Percentage of actual transaction relationships successfully identified. |
| Anomaly Detection Precision | Percentage of generated anomaly alerts that correspond to known anomalies. |
| Anomaly Detection Recall | Percentage of known financial anomalies successfully detected. |
| Duplicate Prevention | Number of duplicate effects after repeated imports, sync and webhook replays, pending-to-posted transitions, and confirmed overlap across sources. Proposed target is zero in validated cases. |
| Reward Calculation Accuracy | Percentage of cashback and reward calculations matching documented conditions across imported, synchronized, and mixed transaction histories. |
| Simulation Accuracy | Agreement between projected financial results and independently calculated expected outcomes. |
| Utilization and Credit Health Accuracy | Percentage of validated per-card, aggregate, and simulated results matching expected values. Check correct unknown states, partial coverage, and alerts based on documented data. |

### 13.2 AI Investigation Metrics

| Metric | Measurement |
| --- | --- |
| Evidence Citation Accuracy | Percentage of evidence references that correctly support investigation findings. |
| Investigation Accuracy | Percentage of investigation outcomes matching validated expected findings. |
| Unsupported Conclusion Rate | Percentage of findings containing conclusions unsupported by available evidence. |
| Appropriate Abstention Rate | Percentage of insufficient-evidence cases correctly identified as inconclusive. |
| Tool Execution Success Rate | Percentage of valid and authorized financial tool calls completed successfully. |
| Investigation Latency | Time required to complete a supported financial investigation. |
| AI Execution Cost | Model usage cost and token consumption per investigation. |

### 13.3 System Performance Metrics

| Metric | Measurement |
| --- | --- |
| API Latency | Median and 95th-percentile API response times. |
| Import Throughput | Number of financial transactions processed per second. |
| Reconciliation Throughput | Number of transactions evaluated per second. |
| Dashboard Loading Time | Time required to display usable dashboard content. |
| Concurrent User Capacity | Number of concurrent users supported under defined workload conditions. |
| Background Job Success Rate | Percentage of background processing tasks completed successfully. |
| Connector Health | Per-connection sync success and recovery rates, time since last successful sync, and lag between provider update availability and successful persistence. Measure provider freshness separately when available. |
| Resource Utilization | CPU, memory, database, and external service consumption under benchmark workloads. |

### 13.4 Security and Reliability Metrics

| Metric | Measurement |
| --- | --- |
| Unauthorized Access Prevention | Number of successful unauthorized access attempts within the defined security test suite. |
| Cross-User Data Isolation | Number of detected cross-user data exposure incidents during testing. |
| Prompt Injection Resistance | Percentage of evaluated malicious inputs prevented from causing unauthorized actions or disclosures. |
| Data Integrity | Number of detected consistency violations within validated test cases. |
| Failure Recovery | Successful recovery of interrupted or failed background processing tasks. |
| Webhook and Token Security | Count invalid webhooks accepted and access token exposures across tested client, AI, MCP, log, and repository boundaries. Proposed target is zero. |
| Consent and Deletion | Verify revocation completion and derived-record updates, and count any post-revocation synchronizations or records restored by stale work. Proposed target is zero unauthorized effects in validated scenarios. |
| Critical Vulnerabilities | Number of known unresolved critical security vulnerabilities before release. |

### 13.5 Software Engineering Quality Metrics

| Metric | Proposed Target |
| --- | --- |
| Core Financial Engine Test Coverage | At least 90%. |
| Overall Backend Test Coverage | At least 80%. |
| Critical Financial Correctness Tests | 100% passing. |
| Critical End-to-End Workflows | 100% passing before release. |
| Continuous Integration | All mandatory automated checks passing. |
| Documentation Completeness | All required design and deployment documents completed. |
| Benchmark Reproducibility | All published benchmark results supported by documented reproduction procedures. |

### 13.6 User Experience Metrics

- Successful completion of primary application workflows.
- Completion rate and time for the three onboarding choices, skipping setup, and reconnecting, measured across supported desktop and mobile workflows.
- Time required to import and review financial statements.
- Ease of identifying and reviewing financial discrepancies.
- Clarity of financial investigation findings.
- Ease of understanding financial projections and offer eligibility.
- Ability to interpret utilization, incomplete data, payment reminders, and user-entered credit score history.
- Responsiveness across supported desktop and mobile screen sizes.
- Accessibility of primary application workflows.
- Clarity of application errors, warnings, and uncertainty indicators.

### 13.7 Benchmark Evaluation Methodology

AFIP shall use reproducible synthetic financial datasets containing known transaction relationships, financial anomalies, refund discrepancies, promotional conditions, and expected financial outcomes. Connector evaluation shall include Plaid Sandbox and scripted fixtures for pagination, replays, provider errors, and cross-source overlap. Credit health fixtures shall include both complete and incomplete records, dated observations, and independently calculated utilization.

The evaluation shall compare applicable approaches, including:

- Basic rule-based financial reconciliation.
- Enhanced deterministic reconciliation algorithms.
- LLM-only financial investigation.
- AFIP's evidence-grounded agentic investigation architecture.

Benchmark evaluation shall utilize separate development and held-out test datasets to reduce evaluation bias.

All benchmark results shall document the dataset characteristics, application configuration, execution environment, evaluation methodology, and known limitations.

### 13.8 Project Success Criteria

The project shall be considered successful when it delivers:

- A functional and deployed full-stack financial intelligence application.
- Secure authentication and resource-level authorization.
- Reliable financial ingestion and persistent data management.
- Verified end-to-end Plaid Sandbox connectivity and independent manual statement ingestion.
- Accurate and explainable financial reconciliation.
- Evidence-grounded AI investigation workflows.
- Meaningful Financial MCP integration.
- Deterministic financial scenario simulations.
- Credit card promotions, evidence-based credit health, and personalized reward tracking.
- A polished, accessible consumer landing, identity, and onboarding experience, and authenticated navigation to all nine modules.
- Comprehensive automated testing and reproducible benchmarks.
- Professional system design and engineering documentation.
- A publicly accessible demonstration using only synthetic financial data or Plaid Sandbox.

All reported performance, accuracy, security, and implementation claims shall be supported by actual implementation and reproducible evaluation results.
