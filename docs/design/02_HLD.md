# AFIP

**Agentic Financial Intelligence Platform**

## High-Level Design Document (HLD)

**Version:** 1.0

**Prepared by:** Raj Kundur

**December 2026**

**Document Status:** Reviewed architecture baseline; implementation and release validation pending

---

## 1. System Overview

### 1.1 Introduction

AFIP is a full-stack, AI-powered financial intelligence platform designed to consolidate, analyze, reconcile, and investigate financial activities across multiple financial accounts.

The system combines deterministic financial processing, secure financial data ingestion, agentic AI workflows, and personalized financial intelligence within a unified consumer-facing application.

This document defines the proposed high-level architecture, component responsibilities, communication mechanisms, security boundaries, external integrations, and deployment architecture required to implement the product requirements established in AFIP PRD v1.2.

### 1.2 System Capabilities

The system consists of nine primary product modules:

1. Central Financial Dashboard.
2. Intelligent Data Ingestion.
3. Financial Reconciliation Engine.
4. Financial Anomaly Detection.
5. Multi-Agent Financial Investigation.
6. Financial Scenario Simulation.
7. Credit Card & Credit Health Intelligence.
8. Personalized Offers and Cashback Intelligence.
9. Notifications and Continuous Monitoring.

Supporting system capabilities include:

- Consumer landing page and financial onboarding.
- Authentication and authorization.
- Financial account and connection management.
- Mandatory Plaid Sandbox integration.
- Independent CSV and OFX statement processing.
- Persistent financial data management.
- Background processing and task scheduling.
- Restricted Financial MCP server.
- Security, privacy, and auditability.
- Observability and automated testing.
- Containerization and continuous integration.

### 1.3 Architectural Approach

AFIP shall follow a modular monolith architecture with a separately deployed frontend and independently executable background workers.

The backend shall be organized into domain-specific modules with clearly defined responsibilities and interfaces.

Core financial business logic shall be reusable across REST APIs, background workers, and Financial MCP tools.

External financial services and AI providers shall be accessed through controlled integration boundaries.

The architecture shall support independent scaling of computationally intensive components without introducing unnecessary microservice complexity.

## 2. Architecture Goals and Constraints

### 2.1 Architecture Goals

| Goal | Description |
|---|---|
| Modularity | Maintain clear boundaries between financial processing, authentication, ingestion, AI workflows, and infrastructure. |
| Scalability | Support increasing transaction volumes and concurrent users through efficient processing and independently scalable workers. |
| Reliability | Ensure recoverable financial processing, controlled retries, and consistent application behavior. |
| Security | Protect financial records, user identities, provider credentials, and application resources. |
| Financial Correctness | Perform authoritative calculations using exact monetary representations and deterministic algorithms. |
| Extensibility | Support additional financial connectors, AI providers, and financial capabilities without major architectural changes. |
| Maintainability | Establish reusable components, typed interfaces, and documented responsibilities. |
| Observability | Provide structured logging, operational metrics, task monitoring, and execution traceability. |
| Testability | Enable independent unit, integration, security, performance, and end-to-end testing. |
| Cost Efficiency | Prioritize affordable infrastructure appropriate for a single-developer project. |
| User Experience | Provide responsive, accessible, and understandable financial workflows. |

### 2.2 Architectural Principles

#### 2.2.1 Separation of Concerns

Presentation, application logic, financial processing, data access, and external integrations shall maintain clearly defined responsibilities.

#### 2.2.2 Single Source of Financial Truth

PostgreSQL shall serve as the authoritative persistent store for normalized financial records, transaction relationships, connection states, and derived financial results.

Cached information shall not replace authoritative financial records.

#### 2.2.3 Deterministic Financial Processing

Financial calculations, reconciliation decisions, utilization calculations, and reward eligibility evaluations shall be performed through deterministic software.

AI-generated explanations shall remain subject to evidence validation and computational verification.

#### 2.2.4 Asynchronous Processing

Long-running operations, including statement imports, financial synchronization, reconciliation, and AI investigations, shall execute through background processing mechanisms.

#### 2.2.5 Security by Design

Authentication, authorization, resource ownership validation, encryption, and least-privilege access shall be incorporated throughout the architecture.

Security controls shall not depend solely on frontend restrictions.

#### 2.2.6 Provider Independence

External banking and AI integrations shall use dedicated interfaces and adapters to reduce unnecessary dependencies on individual providers.

#### 2.2.7 Graceful Degradation

Failures in external banking services or AI providers shall not unnecessarily prevent users from accessing independent application capabilities.

#### 2.2.8 Idempotent Financial Operations

Repeated imports, synchronization requests, webhook deliveries, and background task retries shall not create duplicate financial effects.

### 2.3 Architectural Constraints

- The application shall initially be developed by a single developer.
- The eight-week development schedule represents an ambitious planning target.
- The initial financial implementation shall support USD-denominated records.
- Plaid Sandbox integration shall be mandatory for the full MVP.
- Production banking connectivity shall require provider approval and security, privacy, and cost evaluation.
- Financial connectivity shall remain read-only.
- Public demonstrations shall use isolated synthetic or Plaid Sandbox financial records.
- AI agents shall not receive unrestricted database access or banking credentials.
- Financial calculations shall depend on the completeness and accuracy of available records.
- External provider availability, usage limits, and institutional coverage shall be considered.
- Infrastructure complexity shall remain appropriate for the expected application workload.

### 2.4 Architectural Decisions Pending Validation

The following decisions shall be finalized during system design:

- Authentication provider and session architecture.
- Cloud hosting and deployment configuration.
- Encryption key and secret management.
- Background task scheduling and synchronization frequency.
- Financial data retention and deletion policies.
- Credit health alert thresholds and notification policies.
- Detailed performance benchmark environment.

These decisions shall be documented alongside their rationale, alternatives, and associated trade-offs.


The statuses in Section 14 govern architectural decisions. Provisional choices and deferred implementation details remain subject to validation; their inclusion does not indicate completed implementation.

## 3. High-Level System Architecture

### 3.1 Architecture Overview

AFIP shall adopt a layered modular monolith architecture consisting of a consumer-facing frontend, application backend, financial domain services, background processing infrastructure, controlled external integrations, and persistent data storage.

The frontend, backend, background workers, and supporting infrastructure may operate as separate runtime processes while sharing a common application architecture and version-controlled repository.

The architecture shall avoid unnecessary microservices, distributed transactions, and duplicated financial business logic.

### 3.2 High-Level Architecture Diagram

```mermaid
flowchart TD
    USER["User / Browser"]
    UI["Next.js Frontend"]
    API["FastAPI Backend"]

    subgraph CORE["AFIP Core Architecture"]
        CONNECTOR["Financial Connectors"]
        ENGINES["Financial Processing Engines"]
        AI["LangGraph AI Agents"]
        MCP["Restricted Financial MCP"]
        WORKER["Celery Background Workers"]
    end

    DB[("PostgreSQL")]
    REDIS[("Redis / Valkey")]
    CLERK["Clerk Authentication"]
    PLAID["Plaid"]
    GEMINI["Google Gemini"]

    USER --> UI
    UI --> API
    UI <--> CLERK
    UI <-->|Plaid Link| PLAID
    API -->|Verify session| CLERK
    PLAID -->|Webhook| API

    API --> CONNECTOR
    API --> ENGINES
    API -->|Persist jobs and events| DB
    DB -->|Outbox dispatch| REDIS

    CONNECTOR <--> PLAID
    CONNECTOR --> ENGINES
    AI <--> GEMINI
    AI --> MCP
    MCP --> ENGINES

    REDIS --> WORKER
    WORKER --> CONNECTOR
    WORKER --> ENGINES
    WORKER --> AI

    CONNECTOR --> DB
    ENGINES --> DB
```

### 3.3 Architectural Layers

#### 3.3.1 Presentation Layer

The presentation layer shall provide the public and authenticated user interfaces through Next.js, React, TypeScript, and supporting UI libraries.

Its responsibilities include:

- Public landing page.
- Registration and sign-in interfaces.
- Financial onboarding.
- Plaid Link integration.
- Financial dashboard.
- Financial account management.
- Statement uploads.
- Transaction visualization.
- Reconciliation and anomaly review.
- AI Financial Assistant and investigation interfaces.
- Financial simulations.
- Credit health visualization.
- Offers and cashback tracking.
- Notifications.
- Profile, security, and privacy settings.

The presentation layer shall not perform authoritative financial calculations or directly access PostgreSQL, Redis, provider access tokens, or internal financial tools.

#### 3.3.2 Application Layer

The application layer shall be implemented using FastAPI.

It shall provide:

- Versioned REST APIs.
- Request and response validation.
- Authentication and authorization enforcement.
- Resource-level ownership validation.
- Application workflow coordination.
- Background task submission.
- Financial service invocation.
- Error handling.
- API documentation.

The application layer shall coordinate business operations without unnecessarily embedding financial algorithms inside REST endpoints.

#### 3.3.3 Financial Connector Layer

The connector layer shall isolate external financial data integrations from core business logic.

Initial connectors shall include:

- Plaid Sandbox connector.
- CSV statement connector.
- OFX statement connector.
- Manual financial record ingestion.
- Manual and synthetic offer ingestion.

Financial connectors shall produce normalized records with source provenance and explicit validation results.

Provider-specific connection management, authentication mechanisms, and response formats shall remain isolated within the corresponding connector.

#### 3.3.4 Financial Domain Layer

The financial domain layer shall contain authoritative financial business logic.

Its primary responsibilities include:

- Financial record normalization and identity resolution.
- Transaction reconciliation.
- Financial anomaly detection.
- Financial scenario simulation.
- Credit utilization and credit health evaluation.
- Promotional eligibility evaluation.
- Cashback and reward calculations.
- Financial evidence verification.
- Dashboard aggregation.
- Notification rule evaluation.

Financial operations shall use deterministic algorithms and exact monetary representations.

Domain services shall be reusable across REST endpoints, background workers, and authorized MCP tools.

#### 3.3.5 Agentic AI Layer

The agentic AI layer shall provide controlled reasoning, investigation, orchestration, and explanation capabilities.

It shall include:

- LangGraph-based supervisor workflows.
- Specialized financial investigation agents.
- Google Gemini integration through a model-provider adapter.
- Restricted Financial MCP tools.
- Structured output validation.
- Evidence retrieval and verification.
- Investigation state management.
- Execution limits and failure handling.

AI agents shall not directly execute database queries, access banking credentials, or perform unauthorized financial operations.

Financial results generated through AI-assisted workflows shall be independently verified using deterministic financial services.

#### 3.3.6 Background Processing Layer

The background processing layer shall use Celery workers and Redis-backed task infrastructure.

Background operations shall include:

- CSV and OFX statement processing.
- Plaid transaction synchronization.
- Scheduled connection monitoring.
- Transaction reconciliation.
- Financial anomaly evaluation.
- AI investigation execution.
- Reward eligibility reevaluation.
- Credit health evaluation.
- Notification generation.
- Retry and recovery operations.

Long-running operations shall expose appropriate execution states to the application.

Background jobs shall use trusted server-side ownership and consent information rather than relying exclusively on client-provided identifiers.

#### 3.3.7 Data and Storage Layer

PostgreSQL shall provide authoritative persistent storage for:

- Users and application profiles.
- Financial accounts.
- Financial institution connections.
- Encrypted provider access tokens.
- Synchronization cursors.
- Financial transactions.
- Import records and source references.
- Reconciliation relationships.
- Financial anomalies.
- Investigation cases and evidence.
- Financial scenarios.
- Credit health observations.
- User-entered credit score history.
- Offers and promotional conditions.
- Reward calculations.
- Notifications and preferences.
- Relevant audit records.

SQLAlchemy shall manage database access through repository interfaces.

Alembic shall provide version-controlled database migrations.

Redis shall support temporary caching and task-broker functionality. Redis shall not serve as the authoritative store for financial records.

### 3.4 Communication Mechanisms

| Source | Destination | Communication Mechanism | Purpose |
| --- | --- | --- | --- |
| Browser | Next.js | HTTPS | User interface delivery and interaction |
| Frontend | FastAPI | HTTPS REST / JSON | Application operations and financial data retrieval |
| Authentication Layer | Identity Provider | Provider-supported secure authentication protocols | Identity establishment and validation |
| Frontend | Plaid Link | Provider-supported authorization flow | Financial account consent and linking |
| Plaid Connector | Plaid API | HTTPS | Token exchange and authorized financial data retrieval |
| Plaid | Webhook Endpoint | Signed HTTPS callbacks | Financial connection and transaction update events |
| FastAPI | PostgreSQL | Database transaction | Durable job and outbox event acceptance |
| Celery Scheduler | Redis | Task broker | Periodic dispatch and maintenance triggers |
| Outbox Dispatcher | Redis | Task broker | Publish committed eligible jobs |
| Redis | Celery Workers | Task delivery | Asynchronous job execution |
| Backend and Workers | Domain Services | Internal Python interfaces | Reusable financial processing |
| Repository Layer | PostgreSQL | SQLAlchemy and PostgreSQL protocol | Persistent data management |
| Application Services | Redis Cache | Redis protocol | Temporary derived-data caching |
| LangGraph Agents | Financial MCP Interface | Restricted MCP transport | Authorized financial tool execution |
| AI Provider Adapter | Gemini API | HTTPS | Controlled AI reasoning and explanation |

The exact authentication protocol configuration, MCP transport, hosting network topology, and secret-management implementation shall be finalized in subsequent design sections.

### 3.5 Runtime Deployment Boundaries

The modular monolith architecture shall distinguish logical application modules from runtime processes.

The proposed runtime components are:

1. Next.js frontend application.
2. FastAPI backend application.
3. Celery background worker processes.
4. Celery scheduler process.
5. PostgreSQL database.
6. Redis broker and caching infrastructure.

The Financial MCP interface shall initially remain internal to the application architecture.

An additional network-accessible MCP service shall be introduced only when required by a justified integration or deployment use case.

Authentication may utilize an external identity provider without requiring a separately deployed custom authentication microservice.

The background workers shall reuse the same application domain services and repository contracts as the backend.

Redis broker and cache responsibilities shall use appropriately isolated configuration, with separate instances considered where workload or reliability requirements justify them.

### 3.6 External System Boundaries

#### Plaid

Plaid shall provide authorized, read-only financial account connectivity.

AFIP shall not implement its own bank credential collection mechanism.

Provider access tokens shall remain encrypted and accessible only to authorized server-side connector operations.

#### Google Gemini

Gemini shall provide AI reasoning and explanation through a controlled model-provider adapter.

Only the minimum authorized evidence required for an investigation shall be provided to the model.

#### Identity Provider

The identity provider shall establish and verify user identity through supported authentication mechanisms.

AFIP shall retain responsibility for application-specific authorization, financial resource ownership, and user data isolation.

### 3.7 Architecture Design Rationale

The modular monolith architecture is selected because AFIP is initially a single-developer project requiring multiple interconnected financial capabilities.

A microservice-based architecture would introduce additional deployment complexity, network communication overhead, distributed consistency concerns, and operational responsibilities.

The selected architecture provides:

- Simplified development and deployment.
- Reusable financial business logic.
- Consistent authorization enforcement.
- Transactional financial data management.
- Independently scalable background processing.
- Reduced infrastructure complexity.
- Clear module boundaries supporting future service extraction where justified.

The architecture shall evolve based on measured performance, reliability requirements, and demonstrated operational needs rather than anticipated scale alone.


## 4. Technology Selection and Justification

### 4.1 Technology Selection Criteria

Technologies shall be selected based on:

- Compatibility with financial and AI workflows.
- Security and reliability.
- Performance and scalability.
- Maintainability and extensibility.
- Documentation and ecosystem maturity.
- Development and operational complexity.
- Infrastructure and usage costs.
- Automated testing support.
- Suitability for a single-developer project.

Technology adoption shall be driven by documented application requirements rather than unnecessary architectural complexity.

### 4.2 Frontend Technologies

| Technology | Responsibility | Selection Rationale |
| --- | --- | --- |
| Next.js | Frontend application framework | Provides routing, rendering options, application organization, and support for public and authenticated experiences. |
| React | User interface development | Enables reusable components and interactive financial interfaces. |
| TypeScript | Type-safe frontend development | Improves maintainability and reduces integration and data-contract errors. |
| Tailwind CSS | Interface styling | Supports consistent, responsive styling and reusable design patterns. |
| Recharts | Financial data visualization | Supports interactive charts for spending, cash flow, balances, and credit utilization. |
| React Flow | Workflow visualization | Supports interactive relationship and investigation visualizations where required. |

#### Alternative Considerations

A standalone React application using Vite was considered as an alternative to Next.js.

Next.js is selected because AFIP requires both a public-facing product website and a structured authenticated application within the same frontend architecture.

React Flow shall be introduced only where interactive graph visualization provides meaningful user value.

### 4.3 Backend Technologies

| Technology | Responsibility | Selection Rationale |
| --- | --- | --- |
| Python | Backend programming language | Provides a suitable ecosystem for financial computing, data processing, and AI integration. |
| FastAPI | REST API framework | Supports typed API contracts, asynchronous endpoints, request validation, and OpenAPI documentation. |
| Pydantic | Data validation and serialization | Provides structured validation for API requests, responses, and external financial data. |
| OpenAPI | API specification | Establishes documented contracts between application components. |
| Swagger UI | Interactive API documentation | Supports endpoint exploration and development-time API validation. |

#### Alternative Considerations

Django, Flask, and Node.js-based frameworks were considered.

FastAPI is selected because AFIP requires an API-oriented backend with strong integration into Python financial processing and AI libraries.

Django provides a comprehensive application framework but includes capabilities that may not be necessary for AFIP's separately implemented frontend.

Flask provides flexibility but requires additional integration for several API validation and documentation requirements.

Node.js remains a viable backend alternative, but Python provides closer integration with the selected financial and AI ecosystem.

Asynchronous API execution shall not be treated as a replacement for background processing of computationally intensive workloads.

### 4.4 Database and Persistence Technologies

| Technology | Responsibility | Selection Rationale |
| --- | --- | --- |
| PostgreSQL | Authoritative relational database | Supports transactional consistency, relational constraints, indexing, and exact numeric representations. |
| SQLAlchemy | Python database abstraction | Provides structured database access, transaction management, and reusable persistence models. |
| Alembic | Database migrations | Enables version-controlled and reproducible database schema evolution. |

#### Alternative Considerations

MongoDB, MySQL, and SQLite were considered.

PostgreSQL is selected because financial accounts, transactions, reconciliation relationships, offers, and investigations have interconnected data structures requiring strong consistency and integrity constraints.

MongoDB offers flexible document storage but is not the preferred primary database for AFIP's relational financial model.

MySQL is a viable relational alternative. PostgreSQL is selected based on its capabilities and alignment with the proposed architecture.

SQLite may be useful for isolated development utilities but shall not serve as the primary deployed financial database.

### 4.5 Background Processing and Caching

| Technology | Responsibility | Selection Rationale |
| --- | --- | --- |
| Redis | Temporary caching and task-broker infrastructure | Supports low-latency access to temporary data and integration with background processing. |
| Celery | Distributed background task execution | Supports asynchronous financial processing, controlled retries, and independently executable workers. |
| Celery Beat | Periodic task scheduling | Supports recurring synchronization, monitoring, and notification workflows. |

#### Alternative Considerations

FastAPI BackgroundTasks, RabbitMQ, and RQ were considered.

FastAPI BackgroundTasks is suitable for lightweight operations but is insufficient as the sole execution mechanism for AFIP's recoverable, long-running financial workflows.

RabbitMQ provides dedicated messaging capabilities but would introduce additional infrastructure alongside the caching requirements.

RQ offers simpler Redis-based job processing, while Celery provides broader scheduling, routing, retry, and worker configuration capabilities.

Redis-backed Celery is selected to balance operational simplicity with background processing requirements.

PostgreSQL shall remain authoritative for critical job states and financial results. Redis shall not be treated as durable financial storage.

### 4.6 Financial Computing Technologies

| Technology | Responsibility |
| --- | --- |
| Python Decimal | Exact decimal-based monetary calculations. |
| Integer-cent arithmetic | Exact representation of USD monetary amounts where appropriate. |
| Pandas | Financial dataset transformation and analysis where justified. |
| NumPy | Numerical operations and statistical analysis where appropriate. |
| NetworkX | Graph-based transaction relationship analysis where justified. |
| OR-Tools | Advanced matching and optimization problems where justified. |
| scikit-learn | Potential future statistical or machine learning enhancements. |

The initial financial engines shall prioritize understandable deterministic algorithms and explicitly defined financial rules.

Binary floating-point arithmetic shall not be used for authoritative monetary calculations.

Pandas, NumPy, NetworkX, OR-Tools, and scikit-learn shall be introduced only when their use is supported by an identified engineering requirement.

Advanced graph matching and machine learning-based anomaly detection are not mandatory MVP dependencies.

### 4.7 Financial Connectivity and Document Processing

| Technology | Responsibility |
| --- | --- |
| Plaid Sandbox | Development and testing of authorized banking connectivity. |
| Official Plaid Python SDK | Server-side integration with supported Plaid APIs. |
| Plaid Link | Financial institution authorization and account linking. |
| Plaid Transactions | Initial and incremental transaction synchronization. |
| Plaid Accounts and Balance APIs | Authorized account information and supported balance retrieval. |
| Plaid Liabilities | Supported credit card and liability information. |
| CSV parsers | Structured financial statement ingestion. |
| OFX parsers | Financial statement ingestion using supported OFX formats. |
| PyMuPDF | Potential future supported PDF document processing. |

Plaid is selected as the initial financial connectivity provider because it provides a dedicated account-linking architecture and a Sandbox environment suitable for integration development.

Financial data connectors shall isolate provider-specific implementation details from financial business logic.

CSV and OFX ingestion shall remain independent of Plaid availability.

Production banking connectivity shall remain conditional on applicable access approval, costs, institutional coverage, privacy requirements, and security evaluation.

### 4.8 Agentic AI Technologies

| Technology | Responsibility | Selection Rationale |
| --- | --- | --- |
| LangGraph | Agentic workflow orchestration | Supports explicit workflow state, conditional execution, and controlled multi-step investigations. |
| Google Gemini API | Language model reasoning and explanation | Provides the initial AI reasoning capability through a model-provider interface. |
| Model Context Protocol | Standardized tool interaction | Establishes structured boundaries between AI workflows and authorized financial tools. |
| Python MCP SDK | Financial MCP implementation | Supports the implementation of approved tool interfaces and structured tool contracts. |

#### Alternative Considerations

Direct LLM API calls, conventional sequential workflows, and other agent orchestration frameworks were considered.

Direct LLM calls are appropriate for simple explanation tasks but do not independently provide the complete state management and controlled execution required for AFIP's multi-step investigations.

LangGraph is selected to support explicit investigation workflows, conditional decisions, evidence retrieval, and verification stages.

MCP is selected to establish a standardized tool interface rather than allowing AI agents unrestricted access to application internals.

Gemini is the initial model provider. Model-provider abstractions shall support future alternatives without requiring changes to authoritative financial business logic.

AI models shall not replace deterministic financial calculations.

### 4.9 Authentication and Security Technologies

| Technology or Mechanism | Responsibility |
| --- | --- |
| OAuth 2.0 | Delegated authorization where applicable. |
| OpenID Connect | Identity verification and authentication through a supported identity provider. |
| JWT validation | Validation of signed identity or access tokens where applicable. |
| Secure HTTP-only cookies | Browser session protection where appropriate. |
| RBAC | Role-based application permissions. |
| Resource-level authorization | Ownership and access validation for individual financial resources. |
| Argon2id | Password hashing if passwords are managed directly by AFIP. |
| HTTPS/TLS | Network communication encryption. |
| Managed encryption keys | Protection of sensitive provider credentials and encrypted data. |

The final identity provider and session architecture shall be selected in Section 6.

Managed authentication shall be considered before implementing custom credential management.

Role-based permissions shall complement, rather than replace, resource-level ownership validation.

### 4.10 Testing and API Validation

| Technology | Responsibility |
| --- | --- |
| Pytest | Backend unit and integration testing. |
| Hypothesis | Property-based testing of financial invariants. |
| Vitest | Frontend unit and component-related testing. |
| Playwright | Browser-based end-to-end workflow testing. |
| Postman | Manual API and authorization testing. |
| k6 | API performance and workload testing. |

Financial correctness shall be evaluated using reproducible datasets with independently validated expected results.

Testing shall include security, authorization, provider integration, failure recovery, duplicate prevention, and user experience validation.

### 4.11 Infrastructure and Deployment

| Technology | Responsibility |
| --- | --- |
| Docker | Reproducible application containers. |
| Docker Compose | Local multi-component environment management. |
| Git | Source code version control. |
| GitHub | Repository hosting and development collaboration. |
| GitHub Actions | Automated testing and delivery workflows. |
| Vercel | Candidate frontend hosting platform. |
| Render | Candidate backend and worker hosting platform. |
| OpenTelemetry | Application instrumentation and execution tracing. |
| Prometheus | Metrics collection where justified. |

The deployment architecture shall prioritize operational simplicity, security, and affordable infrastructure.

Hosting providers shall remain provisional until database persistence, worker availability, scheduling, webhook accessibility, encryption key management, resource limits, and costs have been evaluated.

### 4.12 Development and Design Tools

| Tool | Responsibility |
| --- | --- |
| VS Code | Primary development environment. |
| Codex | AI-assisted development and repository maintenance. |
| Figma | User interface and experience design. |
| DBeaver | Database inspection and SQL development. |
| Mermaid | Version-controlled system and workflow diagrams. |
| Markdown | Primary technical documentation format. |

AI-assisted development shall remain subject to code review, automated testing, and engineering validation.

### 4.13 Dependency Management Strategy

The application shall:

- Maintain version-controlled dependency manifests.
- Use reproducible dependency installations and lockfiles where applicable.
- Separate development, testing, and production configuration.
- Perform automated dependency vulnerability checks.
- Document significant dependency changes.
- Avoid unnecessary or overlapping libraries.
- Validate compatibility before introducing new dependencies.

Exact dependency versions shall be selected during implementation.

The technologies described in this section represent proposed architectural selections and not currently installed or implemented components.


## 5. Component Responsibilities

### 5.1 Component Design Overview

AFIP shall maintain clearly defined component boundaries to prevent unnecessary coupling, duplicated business logic, inconsistent financial calculations, and unauthorized access to sensitive information.

Each component shall expose documented interfaces and remain responsible for its designated application capabilities.

Components shall communicate through typed API contracts, internal Python interfaces, authorized MCP tools, or background task mechanisms.

### 5.2 Frontend Application

**Technology:** Next.js, React, TypeScript, Tailwind CSS.

Responsibilities:

- Render public and authenticated application interfaces.
- Provide registration, sign-in, and onboarding workflows.
- Integrate the provider-hosted Plaid Link interface.
- Support financial statement uploads.
- Display dashboards, transactions, and financial visualizations.
- Provide reconciliation and anomaly review interfaces.
- Present AI assistant and investigation workflows.
- Support financial simulation configuration.
- Display credit health indicators, personalized suggestions, and alerts.
- Present offers, cashback opportunities, and promotional progress.
- Display notifications and account connection statuses.
- Provide profile, security, and privacy settings.
- Handle loading, empty, success, and error states.

Restrictions:

- Shall not directly access PostgreSQL or Redis.
- Shall not perform authoritative financial calculations.
- Shall not receive banking access tokens or server-side API secrets.
- Shall not independently enforce financial resource ownership.
- Shall not directly invoke internal MCP tools.

#### 5.2.1 Public Landing Page, Onboarding and Navigation

The responsive public landing page shall include a hero, product features, screenshots, captioned demonstration video, security information, FAQ, footer, and sign-up, sign-in and Try Demo entry points. Product media shall use approved synthetic or Sandbox data only.

After sign-in, onboarding shall offer Plaid Link, independent CSV/OFX import, or exploration of isolated synthetic data. Users may skip setup, reach the authenticated workspace with meaningful empty states, and later connect or import from account settings. Synthetic exploration shall remain isolated from private records, including for authenticated users.

Dedicated navigation shall expose all nine product modules, the AI Financial Assistant, account and connection management, and profile, security and privacy settings.

Desktop and mobile layouts shall support keyboard navigation, visible focus, accessible names and status announcements, usable text alternatives for essential charts and media, and clear distinctions between verified, estimated, projected and uncertain results. Browser and assistive-technology checks shall validate these requirements (FR-099–102, NFR-057–062, NFR-083, AC-084–087).

### 5.3 Backend API Gateway and Application Layer

**Technology:** FastAPI, Pydantic.

Responsibilities:

- Expose versioned REST APIs under /api/v1.
- Validate incoming requests and outgoing responses.
- Establish authenticated request context.
- Enforce resource-level authorization.
- Coordinate application workflows.
- Invoke appropriate financial domain services.
- Submit and monitor background tasks.
- Handle consistent API errors and status codes.
- Provide pagination, filtering, and sorting.
- Generate OpenAPI documentation.
- Apply request correlation identifiers and rate-limiting policies.

For the MVP, FastAPI shall act as the primary application API entry point without requiring a separate API gateway service.

REST endpoints shall delegate financial algorithms to reusable domain services.

### 5.4 Authentication and Authorization Component

Responsibilities:

- Establish trusted user identity.
- Validate authentication credentials and sessions.
- Support registration, sign-in, logout, and recovery.
- Support Google sign-in where configured.
- Maintain application-specific user profiles.
- Establish trusted user context for authorized operations.
- Enforce role-based permissions where applicable.
- Validate financial resource ownership.
- Prevent unauthorized cross-user access.

Authentication shall establish who the user is.

Authorization shall determine which application operations and financial resources the user may access.

Authorization checks shall also be enforced within sensitive domain services, workers, and MCP tool handlers.

The final identity provider and session implementation shall be defined in Section 6.

### 5.5 Financial Account and Connection Management

Responsibilities:

- Maintain user-owned financial account records, including authorized create, view, update and removal operations.
- Associate accounts with financial institutions.
- Distinguish manually managed, synchronized, and synthetic accounts.
- Maintain account connection and authorization states.
- Track connection freshness and synchronization status.
- Coordinate account linking and reconnection.
- Support disconnection, consent revocation, and deletion requests.
- Maintain ownership relationships between users, connections, and accounts.
- Identify potentially overlapping accounts across ingestion sources.

This component shall coordinate account lifecycle operations while delegating provider-specific communication and credential handling to the financial connector.

### 5.6 Financial Connector Component

#### 5.6.1 Plaid Connector

Responsibilities:

- Create authorized Plaid Link tokens.
- Exchange public tokens through server-side operations.
- Manage encrypted provider access tokens.
- Retrieve authorized institution and account information.
- Retrieve supported financial balances.
- Synchronize initial and incremental transaction data.
- Retrieve supported credit card liability information.
- Maintain durable synchronization cursors.
- Handle transaction additions, modifications, and removals.
- Preserve provider transaction identities and source provenance.
- Handle provider failures, rate limits, and reconnection requirements.
- Execute authorized provider disconnection and revocation operations.

Only authorized connector operations shall be permitted to decrypt and use banking access tokens.

The connector shall not execute payments, withdrawals, or money transfers.

#### 5.6.2 CSV and OFX Connectors

Responsibilities:

- Accept supported financial statement formats.
- Validate uploaded file structure and content.
- Extract financial account and transaction information.
- Convert source records into normalized financial contracts.
- Preserve original source references.
- Identify malformed or incomplete records.
- Support duplicate prevention and import recovery.

Statement connectors shall operate independently of Plaid.

#### 5.6.3 Offer Connector

Responsibilities:

- Accept manually entered and synthetic financial offers into a structured catalog; distinguish personalized offers from public promotions and support authorized offer management.
- Preserve documented eligibility conditions and provenance.
- Validate promotional terms and source references.
- Normalize offer records into structured contracts.
- Support future authorized email, issuer, and merchant integrations.

Offer ingestion shall remain independent of the banking connector.

### 5.7 Financial Data Normalization and Persistence

Responsibilities:

- Standardize financial dates, currencies, amounts, descriptions, and account identifiers.
- Preserve source-specific identifiers.
- Maintain financial data provenance.
- Distinguish pending and posted transactions.
- Identify repeated provider records and statement imports.
- Evaluate potential overlap across financial sources.
- Maintain canonical transaction records and their source relationships.
- Preserve ambiguous records for review.
- Persist validated records through repository interfaces.

Confirmed duplicate records shall not inflate financial totals.

Uncertain transaction matches shall not be silently merged.

Database transactions shall preserve consistency between committed financial updates and associated synchronization state.

Supported manual records shall include structured refund confirmations with expected amount, currency, applicable dates, source references, evidence status and associated purchase references where known. User-entered expectations shall not be treated as independently verified bank activity. Ambiguous or invalid records shall remain reviewable through authorized workflows (FR-018–019).

### 5.8 Financial Domain Engines

#### 5.8.1 Reconciliation Engine

Responsibilities:

- Identify internal transfers.
- Match credit card payments.
- Associate refunds with original purchases.
- Evaluate candidate transaction relationships.
- Produce explainable match-quality indicators.
- Support user confirmation, rejection, and correction.
- Prevent double-counting of verified financial activity.
- Maintain traceable reconciliation decisions.

#### 5.8.2 Anomaly Detection Engine

Responsibilities:

- Identify potential duplicate charges.
- Detect unexpected fees.
- Identify recurring payment changes.
- Flag missing or incomplete refunds.
- Identify potentially missing expected financial credits.
- Generate evidence-backed anomaly records.
- Distinguish potential anomalies from confirmed findings; preserve detection reason, evidence and review status, and allow authorized users to review, dismiss or investigate findings.

#### 5.8.3 Financial Simulation Engine

Responsibilities:

- Validate financial scenario assumptions.
- Apply expected income and expenses.
- Model one-time and recurring financial events.
- Calculate projected balances and cash flows.
- Compare alternative financial scenarios.
- Preserve simulation assumptions and results; support authorized creation, modification, saving and deletion of scenarios.

Simulated financial records shall remain separate from actual financial activity.

#### 5.8.4 Credit Health Engine

Responsibilities:

- Calculate individual credit card utilization.
- Calculate combined utilization across eligible cards.
- Evaluate documented payment deadlines.
- Identify high or increasing utilization according to documented product policies.
- Generate evidence-based credit health indicators.
- Calculate projected utilization for planned purchases and repayments.
- Maintain historical credit health observations.
- Support user-entered credit score history.
- Provide contextual suggestions and educational explanations.

The engine shall distinguish observed financial information from estimates and simulations.

Missing credit limits, payment dates, and other required inputs shall remain unknown.

The engine shall not invent official credit scores or guarantee score increases or decreases.

#### 5.8.5 Rewards and Cashback Engine

Responsibilities:

- Evaluate documented offer eligibility.
- Calculate qualifying spending.
- Apply merchant and spending-category restrictions.
- Evaluate applicable refunds and exclusions.
- Apply reward caps and promotional conditions.
- Calculate remaining spending requirements.
- Track expected and recorded rewards.
- Identify approaching promotional deadlines.
- Evaluate documented offer combinations.

Imported and synchronized transactions shall use the same reward calculation rules.

#### 5.8.6 Dashboard and Transaction Service

Responsibilities:

- Aggregate authorized financial records.
- Calculate income, expenses, liabilities, and net financial position where sufficient data is available; show historical cash-flow and spending trends.
- Present reconciled financial activity.
- Support transaction search, filtering, and categorization.
- Retrieve account balances and freshness information.
- Summarize anomalies, investigations, credit health, and rewards.

Dashboard calculations shall use authoritative financial services and validated records.

### 5.9 Agentic AI Orchestration Component

**Technology:** LangGraph and Google Gemini.

Responsibilities:

- Interpret supported user questions.
- Create and coordinate investigation workflows.
- Determine required financial evidence.
- Select authorized financial tools.
- Coordinate specialized investigation agents.
- Evaluate alternative explanations.
- Maintain investigation execution state and history; allow owners to reopen supported cases when new evidence becomes available.
- Generate structured financial explanations.
- Communicate missing information and uncertainty.
- Enforce execution limits and failure handling.

The AI model and model-controlled tools shall not directly query the database or access banking credentials. Trusted application infrastructure may persist investigation state through scoped repositories and checkpoint storage.

Authoritative financial results shall originate from deterministic domain services.

### 5.10 Financial MCP Component

**Technology:** Model Context Protocol and Python MCP SDK.

Responsibilities:

- Expose approved financial tools.
- Define structured tool input and output contracts.
- Validate tool arguments.
- Establish trusted execution context.
- Enforce resource-level permissions.
- Invoke existing financial domain services.
- Return minimized financial evidence.
- Record appropriate tool execution metadata.

Illustrative financial tools include:

- get_transactions
- get_account_summary
- get_reconciliation_results
- get_anomalies
- calculate_credit_utilization
- find_eligible_offers
- calculate_cashback
- simulate_cashflow
- get_refund_evidence

MCP tools shall not provide unrestricted SQL execution, banking credential retrieval, connection-management operations, or payment execution capabilities.

User identity shall be established through trusted application context rather than an identity selected by the AI model.

Financial calculation tools shall not modify authoritative financial records.

### 5.11 Evidence Verification Component

Responsibilities:

- Validate financial references included in AI-generated findings.
- Confirm referenced records belong to the authorized user.
- Verify authoritative calculations through deterministic engines.
- Validate structured investigation outputs.
- Identify unsupported financial conclusions.
- Distinguish user-provided evidence from independently verified records.
- Flag insufficient evidence.
- Prevent unverified findings from being presented as established financial facts.

The verification component shall operate independently of the language model's confidence.

### 5.12 Background Task Processing Component

**Technology:** Celery, Celery Beat, and Redis.

Responsibilities:

- Execute long-running financial operations.
- Schedule synchronization and monitoring.
- Process financial statement imports.
- Execute background reconciliation.
- Trigger anomaly and credit health evaluations.
- Execute AI investigations.
- Reevaluate offer eligibility.
- Generate applicable notifications.
- Implement bounded retries and failure recovery.
- Maintain processing status and operational metadata.

Background tasks shall receive internal identifiers rather than sensitive banking credentials.

Workers shall independently validate resource ownership and applicable consent before processing financial data.

Repeated execution shall not produce duplicate financial effects.

### 5.13 Notification Component

Responsibilities:

- Generate relevant financial notifications.
- Report statement import and investigation completion.
- Notify users about financial anomalies.
- Generate payment and promotional deadline reminders.
- Communicate credit utilization risk indicators.
- Report connection failures and reconnection requirements.
- Maintain notification preferences and read status.
- Prevent duplicate notifications.
- Associate alerts with their underlying financial evidence.

The initial notification delivery mechanism shall be in-app notifications.

Additional delivery channels may be introduced following privacy, reliability, and infrastructure evaluation.

### 5.14 Data Access Component

**Technology:** SQLAlchemy, PostgreSQL, Alembic.

Responsibilities:

- Provide reusable repository interfaces.
- Perform authorized financial record retrieval.
- Persist application and financial data.
- Enforce appropriate database constraints.
- Coordinate database transactions.
- Support indexing and efficient query execution.
- Maintain consistent data relationships.
- Manage version-controlled schema migrations.

Repositories shall not independently define financial business rules.

PostgreSQL shall remain the authoritative persistent store for financial records and critical processing state.

### 5.15 Caching Component

**Technology:** Redis.

Responsibilities:

- Cache eligible derived financial summaries.
- Reduce repeated database queries.
- Support temporary rate-limiting state where appropriate.
- Maintain bounded cache lifetimes.
- Invalidate affected cached results following financial updates.
- Prevent cached information from being shared across unauthorized users.

Cache keys shall incorporate the appropriate user and resource scope.

Redis cache failure shall not invalidate authoritative financial records.

### 5.16 Security and Observability Components

Responsibilities:

- Manage secure application configuration.
- Support encryption and key management.
- Redact sensitive information from operational logs.
- Collect structured application logs.
- Record relevant security and audit events.
- Collect application performance metrics.
- Monitor background task outcomes.
- Track external provider failures.
- Support request and task correlation.
- Provide health and readiness checks.

Operational telemetry shall not expose banking credentials, provider access tokens, or unnecessary financial information.

### 5.17 Component Ownership Matrix

| Component | Primary Responsibility | Authoritative Data Ownership |
| --- | --- | --- |
| Authentication | Identity and access context | User profiles and identity mappings |
| Account Management | Financial account lifecycle | Accounts and connection metadata |
| Plaid Connector | Provider communication | Encrypted provider tokens and synchronization state |
| Financial Ingestion | Validation and normalization | Import records and transaction provenance |
| Reconciliation Engine | Transaction relationship evaluation | Reconciliation records |
| Anomaly Engine | Financial discrepancy detection | Anomaly records |
| Simulation Engine | Conditional financial projections | Scenario assumptions and results |
| Credit Health Engine | Utilization and credit indicators | Credit observations and score history |
| Rewards Engine | Offer and reward evaluation | Offers, promotional terms, and reward evaluations |
| AI Orchestration | Investigation coordination | Investigation state and execution history |
| Financial MCP | Controlled financial tool access | No independent financial records |
| Verification Component | Financial evidence validation | Verification results associated with investigations |
| Notification Component | Financial alerts and reminders | Notifications and preferences |
| Dashboard Service | Financial aggregation and presentation | Derived financial views |
| Redis Cache | Temporary cached information | No authoritative financial records |

Logical data ownership shall not require separate databases or microservices.

All persistent financial records shall remain within the shared PostgreSQL architecture, subject to documented ownership and access policies.

### 5.18 Component Interaction Rules

The following architectural rules shall apply:

1. Frontend components shall access application resources through authorized backend APIs.
2. REST endpoints shall delegate business operations to domain services.
3. Financial connectors shall isolate provider-specific communication.
4. Financial domain services shall reuse approved repository interfaces.
5. Background workers shall reuse existing financial domain services.
6. AI workflows shall access financial evidence exclusively through authorized interfaces.
7. MCP tools shall not duplicate financial algorithms.
8. Authoritative calculations shall remain independent of AI-generated outputs.
9. Cross-module financial updates shall follow documented consistency and processing rules.
10. Component failures shall be isolated where possible.
11. Sensitive provider credentials shall remain restricted to authorized connector operations.
12. Committed financial changes shall trigger applicable downstream processing.

A PostgreSQL-backed transactional outbox shall provide recoverable event dispatch in accordance with Section 10 and ADR-016.

The detailed component interfaces, database schemas, task contracts, and processing boundaries shall be defined during Low-Level Design and API Design.


## 6. Authentication and Authorization Architecture

### 6.1 Overview

AFIP shall establish a secure identity and access management architecture to protect user identities, financial records, investigations, connected accounts, and application resources.

Authentication and authorization shall be treated as separate architectural responsibilities.

Authentication shall establish the identity of the requesting user.

Authorization shall determine whether the authenticated user is permitted to access a specific resource or perform a requested operation.

Frontend route protection shall not replace backend authorization.

### 6.2 Identity Provider Selection

The proposed identity provider for the MVP is Clerk.

| Alternative | Advantages | Limitations |
| --- | --- | --- |
| Clerk | Managed authentication, prebuilt interfaces, Next.js integration, session management | External provider dependency and plan-specific limitations |
| Supabase Auth | PostgreSQL ecosystem, social authentication, managed identity | Additional integration and session architecture decisions |
| Auth0 | Mature identity management and enterprise authentication capabilities | Additional configuration complexity |
| Custom Authentication | Complete implementation control | Increased security, development, and maintenance responsibilities |

Clerk is selected to reduce the complexity of implementing authentication while allowing AFIP to retain ownership of financial business logic, application authorization, and financial data.

The selected provider shall be validated against the required authentication features, usage limits, production configuration, and security requirements before implementation.

### 6.3 Authentication Technology Stack

| Technology | Responsibility |
| --- | --- |
| Clerk | Managed identity and session management |
| Clerk Next.js SDK | Frontend authentication integration |
| Clerk Python SDK | Backend authentication integration |
| JWT | Signed authentication token |
| JWKS | Retrieval of trusted public signing keys |
| OAuth 2.0 / OpenID Connect | Supported delegated authorization and federated identity flows |
| FastAPI | Backend authentication and authorization enforcement |
| PostgreSQL | Application-specific user profiles and financial ownership records |
| Redis | Temporary security state and rate limiting where appropriate |

AFIP shall not implement its own password storage or password recovery infrastructure while managed authentication is used.

### 6.4 Authentication Capabilities

The authentication architecture shall support:

- User registration.
- Verified email addresses.
- Email and password authentication.
- Google sign-in.
- Secure session establishment.
- Password recovery.
- Logout and session termination.
- Expired session handling.
- Protected frontend routes.
- Protected backend API endpoints.
- Application-specific user profiles.
- Account deletion workflows.

Multi-factor authentication shall be evaluated for sensitive operations and future production banking connectivity.

Provider-specific functionality shall remain subject to supported configuration and plan limitations.

### 6.5 Authentication Architecture Diagram

```mermaid
flowchart TD
    USER["User"]
    UI["Next.js Application"]
    CLERK["Clerk Identity Provider"]
    GOOGLE["Google Identity Provider"]
    API["FastAPI"]
    VALIDATE["JWT Verification"]
    AUTHZ["Authorization and Ownership Checks"]
    DB[("PostgreSQL")]

    USER --> UI
    UI <-->|Registration and sign-in| CLERK
    CLERK <-->|Google sign-in| GOOGLE
    UI -->|Bearer JWT| API
    API --> VALIDATE
    VALIDATE -->|Trusted signing keys| CLERK
    VALIDATE --> AUTHZ
    AUTHZ -->|Authorized queries| DB
```

### 6.6 User Registration Workflow

1. The user visits the AFIP landing page.
2. The user selects the Sign Up option.
3. The application initiates the Clerk registration workflow.
4. The user registers using email or a supported social identity provider.
5. The identity provider completes applicable identity verification.
6. A valid authenticated session is established.
7. The frontend requests application profile initialization through an authenticated FastAPI endpoint.
8. FastAPI validates the session token.
9. AFIP creates or retrieves the corresponding internal user profile.
10. The user proceeds to financial onboarding.

Application profile creation shall be idempotent.

Repeated initialization requests shall not create duplicate user records.

### 6.7 User Sign-In Workflow

1. The user selects the Sign In option.
2. Clerk validates the user's authentication information.
3. A valid session is established.
4. The frontend retrieves a short-lived session token.
5. The frontend includes the token in authenticated backend requests.
6. FastAPI validates the token and resolves the internal user identity.
7. The authorization layer determines the permitted application resources.
8. The user accesses their personalized financial workspace.

The AFIP authentication session shall remain independent of financial institution authorization sessions.

Signing into AFIP shall not require the user to repeatedly authenticate with every previously connected financial institution.

### 6.8 JWT-Based API Authentication

Authenticated frontend requests shall include a valid session token using the Authorization header.

Example:

    Authorization: Bearer <session-token>

FastAPI shall use supported authentication libraries and trusted provider signing keys to verify the token.

Token validation shall include:

- Cryptographic signature verification.
- Approved signing algorithm validation.
- Trusted issuer validation.
- Token expiration validation.
- Not-before validation.
- Issued-at validation where applicable.
- Authorized party validation against approved frontend origins.
- Expected API audience validation when configured.
- Subject and session identifier validation.
- Applicable session status validation.

The API shall reject unsupported token types, malformed tokens, and tokens issued by untrusted environments.

The backend shall not trust token contents before successful verification.

The accepted issuer, authorized origins, token claims, and API audience configuration shall be validated during implementation.

### 6.9 JWT Claims and Internal Identity

Relevant token claims may include:

| Claim | Purpose |
| --- | --- |
| sub | External user identity |
| iss | Trusted token issuer |
| exp | Token expiration |
| iat | Token issuance time |
| nbf | Earliest valid token usage time |
| sid | Authentication session identifier |
| azp | Authorized frontend origin |
| aud | Intended API audience when configured |

The external identity shall be mapped to an internal AFIP user identifier.

The application shall not use email addresses as immutable primary user identifiers.

The language model and client-supplied request parameters shall not determine the authenticated user identity.

Financial records, banking access tokens, and confidential transaction information shall not be embedded in authentication tokens.

### 6.10 User Identity Mapping

PostgreSQL shall maintain an application-specific user profile.

Illustrative user attributes include:

| Attribute | Purpose |
| --- | --- |
| id | Internal AFIP user UUID |
| identity_provider | External identity provider |
| identity_issuer | Trusted identity issuer |
| external_user_id | External identity subject |
| email | Verified email where available |
| display_name | User display information |
| account_status | Active, disabled, or pending deletion |
| onboarding_status | Financial onboarding progress |
| created_at | Account creation timestamp |
| updated_at | Last modification timestamp |

The combination of trusted issuer and external identity subject shall uniquely identify the external account mapping.

The internal user UUID shall be referenced by user-owned financial records.

Detailed database schemas and constraints shall be established in the Database Design document.

### 6.11 Authorization Model

AFIP shall implement a combination of:

1. Role-Based Access Control.
2. Resource-Level Authorization.
3. Service-Level Permissions.
4. Context-Based Access Restrictions.

The MVP shall primarily support individual consumer accounts.

Administrative functionality shall remain limited to explicitly required operational capabilities.

Administrative roles shall not automatically grant unrestricted access to confidential financial records.

Internal service permissions shall remain distinct from ordinary user authentication.

### 6.12 Resource-Level Authorization

Every protected financial operation shall validate the relationship between the authenticated user and the requested resource.

Protected resources shall include:

- Financial accounts.
- Financial institution connections.
- Financial transactions.
- Statement imports.
- Reconciliation records.
- Financial anomalies.
- Investigation cases.
- Financial scenarios.
- Credit health records.
- Credit score history.
- Personalized offers.
- Reward evaluations.
- Notifications.
- User preferences.

Resource ownership shall be enforced during data retrieval and mutation operations.

Example:

    User A owns Account 101.
    User B owns Account 102.

    User A requests Account 101:
    Access permitted.

    User A requests Account 102:
    Access denied.

Backend queries shall include trusted ownership constraints rather than retrieving arbitrary resources based solely on client-provided identifiers.

### 6.13 Illustrative Authorization Matrix

| Capability | Visitor | Authenticated Owner | Other User | Scoped Internal Worker |
| --- | --- | --- | --- | --- |
| View landing page | Allowed | Allowed | Allowed | Not required |
| Access public demo | Allowed | Allowed | Allowed | Not required |
| View personal financial records | Denied | Allowed | Denied | Scoped |
| Connect financial accounts | Denied | Allowed | Denied | Restricted |
| Import financial statements | Denied | Allowed | Denied | Scoped |
| Review investigations | Denied | Allowed | Denied | Scoped |
| Manage personal offers | Denied | Allowed | Denied | Scoped |
| Modify financial scenarios | Denied | Allowed | Denied | Restricted |
| Request financial data deletion | Denied | Allowed | Denied | Authorized execution only |
| Retrieve banking access tokens | Denied | Denied | Denied | Connector operations only |

Internal worker access shall be limited to the specific service capabilities, resource ownership, and processing purpose associated with an authorized task.

### 6.14 Session Management

Clerk shall manage the primary authentication session lifecycle.

The application shall use short-lived signed session tokens for backend authentication.

Session management shall address:

- Secure provider-managed session handling.
- Automatic token renewal through supported SDK mechanisms.
- Expired and invalid session rejection.
- Logout and session termination.
- Session revocation.
- Authentication failure recovery.
- Reauthentication for sensitive operations where appropriate.

AFIP shall not manually persist additional authentication tokens in browser local storage.

Provider-managed browser session mechanisms shall be configured according to official security guidance.

Locally verified JWTs may remain valid until expiration following provider-side session revocation.

Sensitive operations shall use current session validation or an equivalent revocation-aware mechanism where immediate enforcement is required.

Account deletion and account disabling shall also be enforced through internal application account status.

### 6.15 Frontend Route Protection

Illustrative public routes:

- /
- /sign-in
- /sign-up
- /demo
- /privacy
- /terms

Illustrative protected routes:

- /app/onboarding
- /app/dashboard
- /app/accounts
- /app/transactions
- /app/imports
- /app/reconciliation
- /app/anomalies
- /app/investigations
- /app/assistant
- /app/simulator
- /app/credit-health
- /app/offers
- /app/notifications
- /app/settings

Frontend route protection shall improve navigation and user experience.

Backend authorization shall remain mandatory regardless of frontend route protection.

### 6.16 Public Demo Security Boundary

The public landing page shall include a Try Demo entry point.

The proposed public demo shall use isolated synthetic financial fixtures without requiring visitors to connect personal financial accounts.

The demonstration environment shall:

- Contain no confidential financial records.
- Prevent access to private user accounts.
- Prevent production banking connections.
- Reject unapproved financial statement uploads.
- Use isolated or read-only demonstration state.
- Enforce appropriate AI usage limits.
- Prevent visitors from modifying another visitor's demonstration data.

Plaid Sandbox integration shall remain mandatory for the MVP and shall be validated in an authorized test environment.

Public exposure of Plaid Sandbox account linking may be introduced after appropriate abuse prevention and isolation controls are validated.

### 6.17 Background Worker Authorization

Background workers shall not depend on browser authentication tokens remaining valid throughout long-running operations.

When an authenticated user initiates a background operation:

1. FastAPI validates the user's identity and resource ownership.
2. An authorized task record is created.
3. Internal task and resource identifiers are submitted through the task broker.
4. The worker retrieves the task using trusted application state.
5. The worker verifies resource ownership and applicable consent.
6. The worker executes the permitted operation.
7. The worker persists results under the correct user ownership scope.

Banking access tokens and authentication session tokens shall not be placed in background task payloads.

Scheduled financial synchronization may continue independently of the user's browser session while valid financial consent remains active.

Revoked consent, disabled accounts, and applicable deletion states shall prevent unauthorized continued processing.

### 6.18 AI and MCP Authorization

AI agents shall operate within an application-established user context.

The trusted execution context shall include applicable user, investigation, and tool permission information.

MCP tool handlers shall:

- Validate tool input schemas.
- Resolve trusted user identity.
- Validate requested resource ownership.
- Enforce permitted tool capabilities.
- Restrict financial evidence to the relevant investigation.
- Reject unauthorized resource references.
- Return minimized financial evidence.

The language model shall not be permitted to select or override the trusted user identity.

Language models, model-controlled tool arguments and tool responses shall not receive:

- Banking access tokens.
- Authentication session tokens.
- Encryption keys.
- Database credentials.
- Unrestricted database access.
- Connection-management permissions.
- Payment execution capabilities.

### 6.19 Webhook Authentication

Provider webhook endpoints shall use provider-specific authenticity verification rather than ordinary user-session authentication.

Clerk webhook processing, where implemented, shall verify the provider-supported signature before applying identity lifecycle changes.

Plaid webhooks shall use Plaid's supported signature, freshness, and request-body verification mechanisms.

Verified webhook events shall be resolved against existing trusted application records.

Repeated webhook delivery shall not create duplicate users, financial records, or unauthorized processing.

### 6.20 Authentication and Authorization Security Controls

The following controls shall be implemented:

- HTTPS/TLS for production communication.
- Explicit CORS origin allowlists.
- CSRF protection for cookie-authenticated state-changing endpoints.
- Secure frontend session handling.
- Authentication and API rate limiting.
- Trusted JWT issuer and signing-key validation.
- Resource ownership enforcement.
- Restricted service permissions.
- Sensitive information redaction.
- Security event logging.
- Session expiration and revocation handling.
- Separate development and production identity configuration.
- Secure management of authentication provider secrets.
- Appropriate content security policies.
- Automated authorization and security testing.

CORS shall not be considered an authentication or authorization mechanism.

### 6.21 Authentication and Authorization Testing

The automated test strategy shall include:

- Successful registration and sign-in.
- Verified email enforcement.
- Google sign-in where configured.
- Password recovery.
- Logout and session expiration.
- Missing, invalid, and expired JWT rejection.
- Invalid signature rejection.
- Incorrect issuer and unauthorized origin rejection.
- Audience mismatch rejection where applicable.
- Cross-user financial resource access rejection.
- Unauthorized background task access rejection.
- Unauthorized MCP tool request rejection.
- Duplicate user initialization prevention.
- Disabled account access rejection.
- Session revocation handling.
- Public demo isolation.
- Provider failure handling.
- Account deletion and access termination.
- Prevention of sensitive token exposure.

Authentication provider failures shall fail securely without granting unauthorized access.

### 6.22 Architecture References

- Clerk Documentation: https://clerk.com/docs
- Clerk Session Tokens: https://clerk.com/docs/guides/sessions/session-tokens
- Clerk JWT Verification: https://clerk.com/docs/guides/sessions/manual-jwt-verification
- Clerk Next.js Authentication: https://clerk.com/docs/nextjs/reference/app-router/auth

### 6.23 Architecture Decisions and Limitations

Managed authentication is selected to reduce password-management complexity and accelerate secure application development.

AFIP shall retain responsibility for authorization, financial resource ownership, application user profiles, and financial privacy controls.

Clerk introduces an external identity provider dependency.

Provider availability, production configuration, session security features, usage limits, and applicable costs shall be evaluated before enabling real financial connectivity.

The public demonstration shall initially prioritize isolated synthetic data.

The exact provider configuration, dependency versions, sensitive-operation reauthentication policies, and session revocation mechanisms shall be validated during implementation and detailed security design.


## 7. Plaid Integration and Financial Data Flow

### 7.1 Overview

AFIP shall provide authorized, read-only financial connectivity through a dedicated Plaid connector.

Plaid Sandbox integration shall be mandatory for the full MVP.

The financial connectivity architecture shall support multiple financial institutions, independent statement imports, incremental transaction synchronization, account management, credit health information, and continuous financial monitoring.

Production banking connectivity shall remain conditional on provider approval, applicable costs, institutional coverage, privacy requirements, and successful security validation.

### 7.2 Financial Connectivity Principles

The following principles shall apply:

- Financial connectivity shall remain read-only.
- Users shall explicitly authorize financial account access.
- Banking authentication shall occur through supported Plaid Link and financial institution authorization flows.
- AFIP shall never collect banking passwords, card PINs, CVVs, or bank authentication codes.
- Banking access tokens shall remain restricted to authorized server-side connector operations.
- Financial records shall retain source provenance.
- Manual statement imports shall remain independent of Plaid.
- Repeated financial synchronization shall not create duplicate financial effects.
- Revoked consent shall prevent further unauthorized financial processing.
- Missing financial information shall not be fabricated.
- Financial connectivity shall not provide payment or money-transfer capabilities.

### 7.3 Supported Plaid Capabilities

| Capability | Purpose | MVP Status |
| --- | --- | --- |
| Plaid Sandbox | Development and integration testing | Mandatory |
| Plaid Link | Financial account authorization | Mandatory |
| Items API | Financial connection lifecycle management | Mandatory |
| Accounts API | Authorized account information | Mandatory |
| Transactions API | Financial transaction synchronization | Mandatory |
| Liabilities API | Supported credit card liability information | Required where supported |
| Balance API | Provider-side balance retrieval | Subject to access and cost validation |
| Webhooks | Financial update and connection events | Mandatory |
| Transactions Refresh | Request provider-side transaction refresh | Conditional on entitlement |

AFIP shall request only the financial products and permissions required for its documented capabilities.

Payment initiation, Transfer, and unrelated financial products shall not be enabled.

### 7.4 Financial Connector Architecture

```mermaid
flowchart TD
    USER["Authenticated User"]
    UI["Next.js Application"]
    API["FastAPI"]
    CONNECTOR["Plaid Connector"]
    PLAID["Plaid Sandbox"]
    WORKER["Celery Worker"]
    NORMALIZE["Financial Normalization"]
    DB[("PostgreSQL")]

    USER --> UI
    UI -->|Account linking request| API
    API --> CONNECTOR
    CONNECTOR <-->|Authorized API requests| PLAID
    UI <-->|Plaid Link| PLAID
    API -->|Durable job and outbox| DB
    DB -->|Dispatch through broker| WORKER
    WORKER --> CONNECTOR
    CONNECTOR --> NORMALIZE
    NORMALIZE --> DB
    CONNECTOR -->|Encrypted tokens and sync state| DB
```

The Plaid connector shall encapsulate provider-specific request construction, response validation, token handling, synchronization, connection recovery, and error translation.

Financial domain services shall consume normalized records rather than depending directly on Plaid response structures.

### 7.5 Plaid Item and Account Model

A Plaid Item represents a connection to a financial institution established through an authorized Link flow.

One Item may contain multiple financial accounts.

A user may establish multiple Items across different institutions.

The internal financial model shall distinguish:

- AFIP user.
- Financial institution.
- Financial connection.
- Financial account.
- Financial transaction.
- Financial data source.
- Synchronization state.

Illustrative example:

    AFIP User
    |
    |-- Wells Fargo Connection
    |   |-- Checking Account
    |   |-- Savings Account
    |
    |-- Chase Connection
    |   |-- Credit Card
    |
    |-- American Express Connection
        |-- Credit Card

AFIP shall not assume that one institution always corresponds to one Item.

Internal financial account identifiers shall remain independent of external provider identifiers.

### 7.6 Plaid Token Management

| Token or Identifier | Responsibility |
| --- | --- |
| link_token | Temporary token used to initialize Plaid Link |
| public_token | Temporary token returned after successful initial account linking |
| access_token | Sensitive credential used for authorized server-side financial API requests |
| item_id | External identifier representing a Plaid Item |
| account_id | External identifier representing an authorized financial account |
| transaction_id | External identifier representing a provider transaction |
| cursor | Provider synchronization position used for incremental transaction retrieval |

The access token shall be encrypted before persistent storage.

Link and public tokens shall be used only for their intended account-linking workflows and shall not be retained unnecessarily.

Token values shall not appear in application logs, telemetry, AI prompts, MCP outputs, or background task payloads.

### 7.7 Account Linking Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Next.js
    participant B as FastAPI
    participant P as Plaid
    participant D as PostgreSQL

    U->>F: Connect financial account
    F->>B: Request link token
    B->>B: Validate identity and authorization
    B->>P: Create link token
    P-->>B: link_token
    B-->>F: link_token
    F->>P: Open Plaid Link
    U->>P: Authenticate and authorize accounts
    P-->>F: public_token
    F->>B: Complete account linking
    B->>P: Exchange public_token
    P-->>B: access_token and item_id
    B->>D: Store encrypted token and connection
    B-->>F: Connection created
```

The account-linking process shall include:

1. Authentication and resource authorization.
2. Creation of an internal account-linking operation.
3. Server-side creation of a Plaid Link token.
4. Provider-hosted financial institution authorization.
5. Submission of the temporary public token.
6. Server-side public-token exchange.
7. Encrypted access-token storage.
8. Financial connection and account initialization.
9. Initial synchronization task scheduling.
10. Connection status reporting.

Link completion shall be bound to the authenticated user's authorized linking operation.

Retried completion requests shall not create duplicate financial connection records. The external token exchange and local database commit are not atomic; persist the linking operation and its outcome, reuse a recorded successful result, and handle uncertain exchange outcomes with controlled recovery or a new authorized Link flow rather than blindly replaying the exchange.

Potential duplicate connections to the same institution or financial account shall be detected and presented for appropriate resolution.

### 7.8 Account and Balance Retrieval

Following successful account linking, the connector shall retrieve authorized account information.

Supported account attributes may include:

- Provider account identifier.
- Account name.
- Financial institution.
- Account type and subtype.
- Masked account identifier.
- Currency.
- Current balance.
- Available balance.
- Credit limit where applicable.
- Data retrieval timestamp.

Unavailable account attributes shall remain explicitly unknown.

Account numbers and sensitive identifiers shall be minimized according to application requirements.

AFIP shall distinguish between:

- Provider-reported current balance.
- Provider-reported available balance.
- Statement balance.
- Internally calculated financial totals.
- Cached balance information.
- Fresh provider-side balance retrieval.

A successful AFIP synchronization shall not imply that all provider information was obtained from the financial institution at that exact time.

### 7.9 Initial Transaction Synchronization

After establishing a financial connection, AFIP shall schedule an initial synchronization job.

The worker shall:

1. Retrieve the authorized connection from trusted application state.
2. Validate active financial consent.
3. Retrieve the encrypted provider credential.
4. Decrypt the credential within the authorized connector boundary.
5. Request available transaction updates.
6. Process all required response pages.
7. Normalize and validate financial records.
8. Persist financial records and synchronization state.
9. Schedule applicable downstream processing.
10. Update connection and synchronization status.

The initial transaction history window shall be configurable and established at the appropriate provider initialization stage. Changing an established connection's history window shall follow supported provider behavior.

A provisional initial history target of 90 days shall be evaluated against product requirements, provider capabilities, and data availability.

Historical transaction availability may vary between financial institutions.

An empty initial synchronization response shall not automatically be treated as a permanent failure because historical financial data may still be preparing.

### 7.10 Incremental Transaction Synchronization

The connector shall use Plaid Transactions Sync for incremental transaction retrieval.

Relevant provider response elements include:

- added
- modified
- removed
- next_cursor
- has_more

The connector shall maintain a durable committed cursor for each applicable financial connection.

Illustrative synchronization process:

    Retrieve committed cursor.
    Request transaction updates.
    Collect added, modified, and removed records.
    Continue pagination while additional pages exist.
    Validate the complete update.
    Apply normalized financial changes.
    Commit financial changes, the new cursor and recoverable downstream processing events in a single database transaction.

The synchronization cursor shall not advance before the corresponding financial changes have been successfully committed.

Database failures shall preserve the previously committed synchronization state.

### 7.11 Synchronization Consistency and Pagination

Transaction updates may span multiple provider response pages.

The connector shall preserve the original committed cursor throughout the synchronization operation.

If the provider reports a transaction mutation during pagination, the connector shall restart the pagination sequence using the original cursor.

Incomplete synchronization results shall not be presented as fully committed financial updates.

For the initial MVP, bounded updates may be accumulated before database persistence.

Larger updates may use temporary staging mechanisms where justified by workload measurements.

Per-connection synchronization concurrency shall be controlled to prevent multiple workers from independently advancing the same cursor.

### 7.12 Transaction Lifecycle Management

The connector shall support:

- Newly added transactions.
- Modified transactions.
- Removed transactions.
- Pending transactions.
- Posted transactions.
- Pending-to-posted transaction relationships.

Pending transactions shall remain provisional.

Verified spending and reward calculations shall exclude provisional pending activity until the applicable posting and verification conditions are satisfied.

A posted transaction may replace an earlier pending transaction using a different external identifier.

Where the provider supplies an explicit pending transaction reference, AFIP shall use that relationship to prevent double-counting.

Where explicit relationships are unavailable, uncertain matches shall remain subject to documented identity-resolution rules.

Financial corrections and removals shall trigger reevaluation of affected financial summaries and derived records.

### 7.13 Webhook-Driven Synchronization

A webhook is an event notification delivered by an external provider to an application endpoint.

AFIP shall expose a dedicated Plaid webhook endpoint.

Illustrative endpoint:

    POST /api/v1/webhooks/plaid

Webhook notifications shall trigger authorized processing rather than being treated as complete authoritative transaction records.

```mermaid
flowchart TD
    PLAID["Plaid Webhook"]
    API["FastAPI Webhook Endpoint"]
    VERIFY["Signature and Body Verification"]
    EVENT["Durable Event Record"]
    QUEUE["Redis Task Broker"]
    WORKER["Celery Sync Worker"]
    DB[("PostgreSQL")]
    DOMAIN["Financial Domain Engines"]

    PLAID --> API
    API --> VERIFY
    VERIFY -->|Valid event| EVENT
    EVENT --> DB
    EVENT -->|Recoverable dispatch| QUEUE
    QUEUE --> WORKER
    WORKER -->|Committed sync| DB
    WORKER --> DOMAIN
```

The endpoint shall acknowledge valid events after durable acceptance without waiting for long-running financial synchronization.

Invalid webhook requests shall not trigger financial processing.

Repeated valid webhook deliveries shall not create duplicate financial effects.

### 7.14 Webhook Security

Plaid webhook authenticity shall be verified using the provider-supported verification mechanism.

The verification workflow shall include:

1. Retrieve the Plaid-Verification header.
2. Validate the expected signing algorithm.
3. Resolve the trusted provider verification key.
4. Verify the cryptographic signature.
5. Validate the issued-at timestamp.
6. Calculate the SHA-256 hash of the original request body.
7. Compare the calculated hash with the verified token claim.
8. Reject invalid or stale webhook requests.
9. Resolve valid events against trusted connection records.
10. Record the event for replay-safe processing.

The signing algorithm shall be restricted to ES256 according to the current provider verification contract.

Webhook freshness shall follow the provider-supported verification window, currently five minutes.

Webhook verification keys may be cached securely with appropriate expiration and rotation handling.

The implementation shall use established cryptographic libraries rather than implementing custom signature verification algorithms.

### 7.15 Scheduled Synchronization

Webhook-driven synchronization shall be complemented by scheduled background synchronization.

Celery Beat shall periodically identify active financial connections eligible for synchronization.

The scheduler shall consider:

- Connection authorization status.
- Last successful synchronization.
- Pending synchronization requests.
- Provider rate limits.
- Retry eligibility.
- Recent failures.
- Applicable consent and deletion states.

A provisional synchronization eligibility interval of six hours shall be evaluated during implementation.

Scheduling shall include appropriate jitter and concurrency limits to avoid simultaneous requests across all financial connections.

The selected schedule shall not be represented as a guarantee of real-time bank data.

Scheduled synchronization shall recover available transaction updates when webhook delivery has been delayed or missed.

### 7.16 Manual Refresh

Authenticated connection owners shall be able to request synchronization of their financial information.

AFIP shall distinguish between:

1. Retrieving transaction updates already available through Plaid.
2. Requesting Plaid to retrieve fresh transaction information from the financial institution.

The second operation may require additional provider product access or applicable fees.

Manual refresh requests shall be rate-limited and coalesced where appropriate.

Unsupported provider-side refresh requests shall not be presented as successful fresh bank-data retrieval.

The user interface shall display:

- Synchronization progress.
- Last successful synchronization.
- Available provider data freshness.
- Recoverable errors.
- Reconnection requirements.

### 7.17 Financial Connection States

Illustrative connection states include:

| State | Meaning |
| --- | --- |
| INITIALIZING | Connection created and initial data retrieval pending |
| ACTIVE | Connection authorized and available for synchronization |
| REAUTHORIZATION_REQUIRED | User action required to restore access |
| TEMPORARILY_UNAVAILABLE | Recoverable provider or institution failure |
| REVOCATION_PENDING | Local access disabled while provider revocation is being resolved |
| REVOKED | Financial authorization revoked |
| DISCONNECTED | Connection no longer active |
| DELETION_PENDING | Authorized deletion operation in progress |

Synchronization job states shall be maintained separately from long-term connection authorization states.

Illustrative job states include queued, running, retrying, succeeded, failed, and cancelled.

A connection may remain authorized while an individual synchronization job fails.

### 7.18 Account Reconnection

If a financial connection requires renewed authorization, AFIP shall provide an appropriate reconnection workflow.

The connector shall use Plaid Link update mode where supported.

The workflow shall:

- Validate ownership of the existing connection.
- Create an authorized update-mode Link token.
- Allow the user to complete provider authorization.
- Refresh connection and account access status.
- Resume synchronization from the appropriate committed state.

Standard update-mode completion shall not require a new public-token exchange when the existing Item and access token remain valid.

Replacement connections shall be handled separately and shall include account and transaction overlap checks.

The user interface shall communicate which financial connection requires action.

### 7.19 Account Disconnection and Consent Revocation

Users shall be able to disconnect authorized financial connections.

The disconnection workflow shall:

1. Validate the requesting user's identity and ownership.
2. Disable further ordinary synchronization.
3. Invalidate queued work associated with revoked authorization.
4. Request supported provider-side Item removal.
5. Record provider revocation success or pending failure.
6. Remove the provider access token when revocation is confirmed.
7. Communicate the resulting connection status.

If provider-side revocation fails, AFIP shall maintain a restricted retry mechanism.

A temporarily retained encrypted token shall be usable only for authorized revocation recovery.

Verified provider-initiated consent revocation shall also prevent affected synchronization operations.

Revocation and deletion shall be treated as related but distinct operations.

Existing historical records shall be retained or deleted according to explicit user choices, documented retention policies, and applicable requirements.

Late webhooks and stale background jobs shall not restore revoked financial access.

### 7.20 Financial Data Deletion

The application shall support authorized financial data deletion.

Deletion shall consider affected:

- Financial accounts.
- Connection metadata.
- Provider credentials.
- Financial transactions.
- Source records.
- Reconciliation relationships.
- Financial anomalies.
- Investigation evidence.
- Credit health observations.
- Reward evaluations.
- Cached financial summaries.

Deletion shall trigger appropriate recalculation or removal of derived financial records.

Records shared across multiple authorized sources shall be evaluated according to documented provenance and deletion policies.

Backup retention, audit-record retention, and irreversible deletion requirements shall be finalized in the Security Architecture document.

### 7.21 Independent Statement Import Architecture

CSV and OFX statement ingestion shall operate independently of Plaid.

```mermaid
flowchart TD
    USER["Authenticated User"]
    UPLOAD["Statement Upload"]
    API["FastAPI"]
    WORKER["Celery Import Worker"]
    PARSE["CSV / OFX Parser"]
    VALIDATE["Validation and Normalization"]
    MATCH["Duplicate and Overlap Resolution"]
    DB[("PostgreSQL")]

    USER --> UPLOAD
    UPLOAD --> API
    API -->|Durable upload and job| DB
    DB -->|Dispatch through broker| WORKER
    WORKER --> PARSE
    PARSE --> VALIDATE
    VALIDATE --> MATCH
    MATCH --> DB
```

The statement import process shall support:

- File format and size validation.
- Secure temporary file handling.
- Financial account association.
- Transaction extraction.
- Financial record normalization.
- Duplicate statement detection.
- Cross-source transaction matching.
- Source provenance.
- Import progress reporting.
- Recoverable error handling.

Raw uploaded file retention shall be minimized according to documented processing and privacy requirements.

### 7.22 Cross-Source Financial Identity Resolution

The same financial activity may appear through:

- Plaid synchronization.
- CSV statement imports.
- OFX statement imports.
- Supported manual financial records.

AFIP shall maintain canonical financial transaction records associated with their original source references.

Potential transaction equivalence shall consider:

- Confirmed account identity.
- Currency.
- Exact monetary amount.
- Transaction date.
- Posting date where available.
- Provider or statement identifiers.
- Merchant and description information.
- Applicable transaction lifecycle relationships.

Example:

    Plaid transaction: $75 grocery purchase.
    CSV statement: Same $75 grocery purchase.

    Confirmed overlap:
    One canonical transaction.
    Two preserved source references.
    $75 verified spending.

Matching amounts alone shall not establish transaction equivalence.

Distinct purchases with identical amounts and dates shall not be silently merged.

The detailed account identity and transaction matching rules shall be defined in the Database Design and Low-Level Design documents.

### 7.23 Financial Data Normalization

Financial connectors shall produce a consistent internal financial record representation.

Illustrative normalized transaction attributes include:

| Attribute | Purpose |
| --- | --- |
| transaction_id | Internal canonical transaction identifier |
| account_id | Internal financial account identifier |
| user_id | Trusted resource ownership |
| amount | Exact normalized monetary amount |
| currency | Financial currency |
| direction | Financial inflow or outflow |
| transaction_date | Applicable financial activity date |
| posted_date | Posting date where available |
| description | Normalized transaction description |
| merchant | Available merchant information |
| transaction_status | Pending or posted |
| source_type | Plaid, CSV, OFX, manual, or synthetic |
| source_reference | Original provider or import reference |

Provider-specific amount conventions shall be translated into a documented internal financial convention.

Monetary values shall be normalized using exact decimal or integer-cent representations.

Missing information shall remain distinguishable from zero-valued financial information.

The detailed schema shall be finalized during database design.

### 7.24 Credit Health and Liabilities Integration

The financial connector shall retrieve supported credit card information through authorized Plaid account and Liabilities capabilities.

Available fields may include:

- Current outstanding balance.
- Credit limit.
- Available credit.
- Statement balance.
- Statement issue date.
- Payment due date.
- Minimum payment amount.
- Most recent payment information.
- Applicable APR information.
- Overdue status where supported.

These records shall support the Credit Health Engine.

The engine shall:

- Calculate individual and combined credit utilization.
- Evaluate comparable historical observations.
- Generate supported payment reminders.
- Identify high or increasing utilization.
- Provide evidence-based credit health suggestions.
- Support utilization simulations.

Missing limits, due dates, and payment information shall not be inferred without supporting evidence.

The application shall distinguish provider-reported financial information from user-entered data and simulations.

Ordinary Plaid financial connectivity shall not be presented as official credit score retrieval.

### 7.25 Offers and Cashback Data Integration

Plaid financial connectivity shall not be treated as a source of personalized issuer offers.

The offer ingestion architecture shall remain separate.

The rewards engine shall evaluate documented offer conditions using canonical financial transactions obtained through:

- Plaid synchronization.
- CSV imports.
- OFX imports.
- Supported manual financial records.
- Synthetic demonstration datasets.

Confirmed cross-source overlap shall count once toward qualifying spending.

Transaction modifications, refunds, and removals shall trigger reevaluation of affected reward calculations.

### 7.26 Downstream Financial Processing

Committed financial changes shall initiate applicable downstream processing.

```mermaid
flowchart TD
    A["Plaid Sync or Statement Import"]
    B["Validated Canonical Transactions"]
    C[("PostgreSQL")]
    D["Reconciliation Engine"]
    E["Anomaly Detection"]
    F["Credit Health Engine"]
    G["Rewards Engine"]
    H["Notification Service"]
    I["Dashboard and Investigations"]

    A --> B
    B --> C
    C --> D
    D --> E
    D --> G
    C --> F
    E --> H
    F --> H
    G --> H
    D --> I
    E --> I
    F --> I
    G --> I
```

Downstream processing shall be recoverable if background task submission or execution fails after financial records have been committed.

The proposed reliability mechanism is a PostgreSQL-backed transactional outbox.

Financial changes and corresponding processing events shall be recorded within the same database transaction where applicable.

Workers shall process recorded events using idempotent operations.

Detailed event contracts, dispatch mechanisms, and recovery policies shall be finalized in Low-Level Design.

### 7.27 Provider Error Handling

| Failure | Proposed Handling |
| --- | --- |
| Network timeout | Bounded retry with backoff |
| Provider rate limit | Delayed retry based on supported provider guidance |
| Invalid link token | Restart the authorized linking operation |
| Authentication or consent failure | Reconnection or authorization review |
| Pagination mutation | Restart synchronization from original committed cursor |
| Provider outage | Preserve existing records and expose stale-data status |
| Database transaction failure | Roll back incomplete updates |
| Unsupported financial field | Preserve unknown value |
| Duplicate webhook | Idempotent event processing |
| Revoked authorization | Stop affected financial synchronization |
| Persistent provider error | Record actionable failure and avoid uncontrolled retries |

Failures shall not silently corrupt financial totals or synchronization state.

Independent manual statement imports and previously stored authorized financial information shall remain available where appropriate.

### 7.28 Connector Security Controls

The financial connectivity architecture shall enforce:

- Separate Sandbox and production configuration.
- Secure provider secret storage.
- Authenticated financial account linking.
- Resource-level connection ownership checks.
- Encrypted banking access-token storage.
- Restricted credential decryption.
- Verified webhook requests.
- Secure communication using HTTPS/TLS.
- Input validation and request limits.
- Controlled synchronization concurrency.
- Data minimization.
- Sensitive telemetry redaction.
- Consent validation before financial processing.
- Replay-safe event handling.
- Revocation and deletion enforcement.

Banking credentials and provider access tokens shall remain inaccessible to frontend clients, AI agents, MCP tools, and unrelated application components.

### 7.29 Sandbox Testing Strategy

The Plaid Sandbox integration shall be validated through automated tests and controlled end-to-end workflows.

Required scenarios include:

- Successful account linking.
- Multiple financial institution connections.
- Multiple accounts within a connection.
- Initial transaction retrieval.
- Incremental synchronization.
- Paginated synchronization.
- Transaction additions, modifications, and removals.
- Pending-to-posted transitions.
- Duplicate webhook delivery.
- Invalid webhook signatures.
- Failed synchronization and recovery.
- Provider rate limits and timeouts.
- Reconnection through update mode.
- Consent revocation.
- Account disconnection.
- Encrypted token storage.
- Cross-user connection access rejection.
- Overlapping statement imports.
- Supported credit card liability retrieval.
- Financial dashboard updates.
- Prevention of unauthorized post-revocation processing.

Sandbox-specific endpoints may be used to simulate supported financial updates, webhook events, and connection failures.

Deterministic connector fixtures shall supplement Sandbox integration tests for controlled failure and edge-case validation.

### 7.30 Monitoring and Observability

The financial connector shall record appropriate operational metrics.

| Metric | Purpose |
| --- | --- |
| Synchronization success rate | Evaluate connector reliability |
| Synchronization latency | Measure transaction retrieval and processing duration |
| Last successful synchronization | Identify stale connections |
| Retry count | Monitor recoverable provider failures |
| Connection failure count | Identify authorization and provider issues |
| Invalid webhook count | Monitor rejected external callbacks |
| Duplicate prevention rate | Validate financial ingestion correctness |
| Transaction processing throughput | Evaluate ingestion performance |
| Provider API request count | Monitor usage and applicable costs |
| Revocation completion rate | Evaluate consent lifecycle reliability |

Metrics and logs shall not expose banking credentials or unnecessary confidential financial information.

### 7.31 Architecture Decisions and Limitations

The dedicated Plaid connector is selected to isolate banking-provider dependencies from financial business logic.

The connector shall initially use Plaid Sandbox.

Webhook-driven synchronization shall be complemented by scheduled catch-up processing.

PostgreSQL shall maintain authoritative connection metadata, encrypted provider credentials, financial records, synchronization cursors, and critical processing state.

The proposed initial history window is 90 days and the provisional scheduled synchronization interval is six hours.

These values shall remain configurable and require validation against product requirements and provider limitations.

Production connectivity shall not be enabled until applicable provider access, security, privacy, operational, and cost requirements have been satisfied.

### 7.32 Architecture References

- Plaid Link: https://plaid.com/docs/link/
- Plaid Items API: https://plaid.com/docs/api/items/
- Plaid Transactions API: https://plaid.com/docs/api/products/transactions/
- Plaid Transaction States: https://plaid.com/docs/transactions/transactions-data/
- Plaid Accounts API: https://plaid.com/docs/api/accounts/
- Plaid Liabilities API: https://plaid.com/docs/api/products/liabilities/
- Plaid Webhook Verification: https://plaid.com/docs/api/webhooks/webhook-verification/
- Plaid Link Update Mode: https://plaid.com/docs/link/update-mode/
- Plaid Sandbox: https://plaid.com/docs/sandbox/


## 8. Financial Processing Engines

### 8.1 Overview

The financial processing layer shall provide the authoritative business logic of AFIP.

Financial engines shall transform validated financial records into accurate financial summaries, transaction relationships, anomaly findings, conditional projections, credit health indicators, and reward evaluations.

The financial processing architecture shall remain independent of external language models.

AI agents may coordinate investigations and explain financial results but shall not replace deterministic financial calculations.

### 8.2 Financial Processing Architecture

```mermaid
flowchart TD
    INPUT["Validated Financial Records"]
    DB[("PostgreSQL")]
    REC["Reconciliation Engine"]
    ANOM["Anomaly Detection Engine"]
    SIM["Financial Simulation Engine"]
    CREDIT["Credit Health Engine"]
    REWARD["Rewards and Cashback Engine"]
    VERIFY["Financial Verification Engine"]
    OUTPUT["Financial Results"]
    API["REST API"]
    MCP["Authorized Financial MCP Tools"]

    INPUT --> DB
    DB --> REC
    REC --> ANOM
    REC --> REWARD
    REC --> SIM
    DB --> CREDIT

    REC --> VERIFY
    ANOM --> VERIFY
    SIM --> VERIFY
    CREDIT --> VERIFY
    REWARD --> VERIFY

    VERIFY --> OUTPUT
    OUTPUT --> API
    OUTPUT --> MCP
```

Financial engines shall expose reusable domain interfaces.

REST APIs, background workers, and authorized MCP tools shall reuse these interfaces instead of independently implementing financial algorithms.

### 8.3 Financial Processing Principles

The following principles shall apply:

- Exact monetary arithmetic.
- Deterministic and reproducible calculations.
- Explicit financial assumptions.
- Traceable source evidence.
- Consistent transaction classification.
- Idempotent processing.
- Preservation of ambiguous financial records.
- Resource-level authorization.
- Independent engine testing.
- Controlled financial corrections.
- Explicit treatment of missing information.
- Separation of actual and simulated financial activity.
- Versioned financial calculation rules.

### 8.4 Monetary Representation

Authoritative financial calculations shall use Python Decimal or integer-based monetary representations.

The initial application shall support USD-denominated financial records.

Illustrative integer-cent representation:

| Financial Amount | Integer Representation |
| --- | --- |
| $10.00 | 1000 |
| $19.99 | 1999 |
| $125.50 | 12550 |
| $0.01 | 1 |

Binary floating-point arithmetic shall not be used for authoritative monetary calculations.

PostgreSQL shall use appropriate exact numeric or integer-based storage types.

Rounding conventions shall be documented for applicable financial calculations, including percentage-based rewards and projected financial amounts.

The detailed monetary representation shall be finalized during database and low-level design.

### 8.5 Financial Transaction Classification

Normalized financial transactions shall support classifications such as:

- Income.
- Purchase or expense.
- Internal transfer.
- Credit card repayment.
- Refund.
- Financial fee.
- Interest charge.
- Interest income.
- Cashback or reward credit.
- Adjustment.
- Unknown or unclassified activity.

Transaction classification shall distinguish financial movement from its economic purpose.

For example, a verified credit card repayment represents movement between a user's financial accounts rather than an additional consumption expense.

Uncertain classifications shall remain visible for review.

User corrections shall be preserved with appropriate provenance and audit history.

### 8.6 Financial Reconciliation Engine

#### 8.6.1 Purpose

The reconciliation engine shall identify relationships between financial transactions and prevent inaccurate financial totals caused by double-counted or incorrectly classified financial activity.

#### 8.6.2 Supported Reconciliation Types

The MVP shall support:

- Internal transfers between user-owned accounts.
- Credit card payments.
- Refunds associated with original purchases.
- Potential duplicate financial records.
- Confirmed cross-source transaction overlap.

Cross-source identity resolution shall distinguish duplicate representations of the same transaction from relationships between separate financial transactions.

For example, a purchase appearing in both Plaid and a CSV statement represents one economic transaction with multiple source references.

A credit card repayment involving two financial accounts represents related but distinct financial records.

#### 8.6.3 Candidate Identification

The reconciliation engine shall identify potential matches using:

- Financial account identity.
- Resource ownership.
- Transaction amount.
- Transaction currency.
- Transaction direction.
- Transaction and posting dates.
- Merchant information.
- Normalized descriptions.
- Transaction classifications.
- Provider-supplied references.
- User-provided supporting evidence.

Candidate generation shall use indexed and bounded financial queries rather than comparing every transaction against every other transaction.

#### 8.6.4 Matching Workflow

```mermaid
flowchart TD
    A["Eligible Financial Transactions"]
    B["Candidate Identification"]
    C["Hard Constraint Validation"]
    D["Match Quality Evaluation"]
    E{"Match Classification"}
    F["Verified Match"]
    G["Manual Review"]
    H["Unmatched Transaction"]

    A --> B
    B --> C
    C --> D
    D --> E
    E -->|Sufficient evidence| F
    E -->|Ambiguous evidence| G
    E -->|Insufficient evidence| H
```

The engine shall:

1. Retrieve eligible financial transactions.
2. Identify potential matching candidates.
3. Apply mandatory matching constraints.
4. Evaluate available supporting evidence.
5. Calculate an explainable match-quality indicator.
6. Resolve sufficiently supported relationships.
7. Preserve ambiguous candidates for manual review.
8. Update affected financial summaries.
9. Record the reconciliation decision and supporting evidence.

#### 8.6.5 Match-Quality Evaluation

Illustrative matching factors include:

| Factor | Purpose |
| --- | --- |
| Amount compatibility | Identify financially compatible transactions |
| Date proximity | Identify potentially related financial activity |
| Account relationship | Verify that relevant accounts belong to the authorized user |
| Transaction direction | Identify compatible inflow and outflow relationships |
| Description similarity | Evaluate supporting textual evidence |
| Provider references | Identify explicitly related financial records |
| Candidate uniqueness | Reduce ambiguous or conflicting matches |

The initial MVP shall prioritize deterministic matching rules and explainable scoring.

Matching scores shall not be presented as calibrated statistical probabilities unless appropriate calibration has been performed.

Exact weights, matching windows, and decision thresholds shall be defined and evaluated during Low-Level Design.

#### 8.6.6 Internal Transfer Reconciliation

An internal transfer represents movement of funds between financial accounts owned by the same user.

Illustrative example:

    Wells Fargo checking: $500 outgoing
    Wells Fargo savings: $500 incoming

    Verified result:
    Internal transfer amount: $500
    Additional consumption spending: $0
    Additional earned income: $0

Both financial records shall remain available for account-level analysis.

Verified internal transfers shall be excluded from applicable consolidated income and spending calculations.

Transfer fees shall remain separately classified financial expenses where supported.

#### 8.6.7 Credit Card Payment Reconciliation

The engine shall identify relationships between credit card payment records and corresponding financial account outflows.

Illustrative example:

    Credit card purchase: $1,000
    Checking account repayment: $1,000

    Verified consumption spending: $1,000

A verified repayment shall reduce the appropriate financial liability without being counted as another consumption expense.

The engine shall distinguish consumption spending, account-level cash movement, and liability changes.

#### 8.6.8 Refund Reconciliation

The engine shall associate supported refund transactions with their original purchases.

Supported scenarios include:

- Full refunds.
- Partial refunds.
- Multiple refund credits associated with one documented purchase.
- Missing expected refund amounts.

Illustrative example:

    Original purchase: $300
    Expected refund: $300
    Verified refund received: $180
    Unreconciled refund amount: $120

The engine shall distinguish documented refund expectations from independently observed financial credits.

Uncertain refund relationships shall remain subject to review.

#### 8.6.9 Reconciliation Output

Illustrative reconciliation output shall include:

- Internal reconciliation identifier.
- Authorized user identifier.
- Related financial transaction identifiers.
- Relationship type.
- Match-quality indicator.
- Supporting evidence.
- Verification status.
- Applied calculation rules.
- User review status.
- Rule version.
- Creation and modification timestamps.

Reconciliation decisions shall remain traceable and reversible where appropriate.

### 8.7 Financial Anomaly Detection Engine

#### 8.7.1 Purpose

The anomaly detection engine shall identify financial activity that may require user review or further investigation.

An anomaly shall represent a potentially irregular financial condition rather than a confirmed fraudulent transaction.

#### 8.7.2 MVP Detection Categories

| Anomaly Type | Detection Objective |
| --- | --- |
| Potential duplicate charge | Identify suspiciously similar distinct purchases |
| Unexpected fee | Identify supported unusual financial fees |
| Recurring payment increase | Detect meaningful changes in recurring financial commitments |
| Missing refund | Identify an expected refund without sufficient matching credits |
| Incomplete refund | Identify a verified refund below the documented expected amount |
| Missing reward | Identify an expected promotional credit that has not been observed |
| Unmatched repayment | Identify potentially unresolved credit card payment relationships |
| Post-cancellation charge | Identify supported charges following a documented cancellation |

#### 8.7.3 Detection Workflow

```mermaid
flowchart TD
    A["Committed Financial Records"]
    B["Relevant Financial History"]
    C["Detection Rule Evaluation"]
    D{"Potential Anomaly?"}
    E["Create Evidence-Backed Finding"]
    F["Notification or Review"]
    G["No New Finding"]

    A --> B
    B --> C
    C --> D
    D -->|Yes| E
    D -->|No| G
    E --> F
```

The engine shall evaluate relevant financial changes using documented detection rules.

Existing anomaly records shall be updated or resolved when new evidence changes the underlying financial condition.

Repeated processing shall not create duplicate anomaly findings.

#### 8.7.4 Recurring Payment Analysis

Recurring payment detection may consider:

- Merchant identity.
- Transaction description.
- Payment interval.
- Historical payment amounts.
- Transaction frequency.
- Relevant account information.

Illustrative example:

    Historical monthly payments: $50
    Current monthly payment: $85

    Absolute increase: $35
    Percentage increase: 70%

The engine shall identify meaningful changes using documented absolute and relative thresholds.

Thresholds shall account for the amount of available historical evidence and relevant transaction characteristics.

A detected increase shall not automatically establish that a charge is incorrect.

#### 8.7.5 Missing Financial Credit Detection

Expected refunds and promotional credits shall be represented using documented expectations.

The engine shall compare:

- Expected amount.
- Expected eligibility conditions.
- Expected posting date or applicable time window.
- Verified financial credits.
- Relevant source evidence.

Missing or incomplete financial credits shall be flagged only when sufficient evidence supports the finding.

#### 8.7.6 Anomaly Severity

The proposed severity levels are:

- Informational.
- Low.
- Medium.
- High.

Severity evaluation may consider financial amount, evidence quality, persistence, and relevant deadlines.

Severity shall not be presented as a fraud probability.

Exact severity policies shall be finalized and tested during Low-Level Design.

#### 8.7.7 Advanced Detection

Machine learning-based anomaly detection shall remain a potential later enhancement.

The initial MVP shall prioritize transparent financial rules, reproducible results, and explainable evidence.

Statistical or machine learning techniques shall be introduced only when validated datasets demonstrate meaningful improvements.

### 8.8 Financial Scenario Simulation Engine

#### 8.8.1 Purpose

The financial simulation engine shall evaluate the potential impact of user-defined future financial assumptions.

Simulation results shall represent conditional projections rather than guaranteed financial outcomes.

#### 8.8.2 Supported Scenario Inputs

- Starting account balances.
- Expected income.
- Recurring expenses.
- Housing expenses.
- Employment changes.
- One-time purchases.
- Debt repayments.
- Planned savings.
- Supported credit card purchases and repayments.
- Simulation time horizon.

#### 8.8.3 Simulation Workflow

1. Retrieve or accept the initial financial assumptions.
2. Validate dates, amounts, and recurring event definitions.
3. Construct the financial event timeline.
4. Apply income, expenses, and supported financial movements.
5. Calculate projected balances.
6. Identify potential shortfalls.
7. Compare alternative scenarios.
8. Return financial results and assumptions.

#### 8.8.4 Basic Cash-Flow Calculation

Illustrative formula:

    Ending Balance =
        Starting Balance
        + External Cash Inflows
        - External Cash Outflows

Account-level projections shall additionally account for relevant transfers and account-specific liability movements.

Consolidated financial projections shall avoid double-counting internal transfers.

#### 8.8.5 Scenario Comparison

Illustrative example:

    Starting cash balance: $5,000
    Monthly income: $4,000
    Monthly expenses: $2,500

    Baseline monthly surplus: $1,500

    Alternative scenario:
    Additional monthly vehicle expense: $600

    Projected monthly surplus: $900

The application shall display differences between baseline and alternative scenarios.

#### 8.8.6 Simulation Boundaries

Simulations shall not modify authoritative financial transactions.

Simulation assumptions and results shall be stored separately from observed financial records.

Uncertain future expenses, financing terms, and external financial changes shall remain explicitly documented assumptions.

Advanced probabilistic simulations shall not be mandatory for the initial MVP.

### 8.9 Credit Card and Credit Health Engine

#### 8.9.1 Purpose

The credit health engine shall help users understand documented card obligations, utilization, financial trends, and behaviors that may positively or negatively affect credit health.

#### 8.9.2 Financial Inputs

Supported inputs may include:

- Outstanding credit card balances.
- Documented credit limits.
- Statement balances.
- Payment due dates.
- Minimum payment amounts.
- Available payment information.
- Historical financial observations.
- User-entered credit scores.
- Supported Plaid Liabilities information.

Missing inputs shall remain explicitly unavailable.

#### 8.9.3 Individual Credit Utilization

Individual utilization shall be calculated as:

    Individual Utilization =
        Eligible Outstanding Balance
        / Documented Credit Limit
        * 100

Example:

    Outstanding balance: $1,500
    Credit limit: $5,000
    Individual utilization: 30%

The engine shall require a valid positive credit limit and a suitable balance definition; invalid or missing inputs shall produce an unavailable result rather than zero.

Credit balances, over-limit balances, and unsupported account types shall be handled according to documented calculation rules.

Utilization above 100 percent shall not be silently capped at 100 percent.

#### 8.9.4 Combined Credit Utilization

Combined utilization shall be calculated as:

    Combined Utilization =
        Sum of Eligible Outstanding Balances
        / Sum of Corresponding Eligible Credit Limits
        * 100

Example:

    Card A:
        Balance: $500
        Credit limit: $2,000

    Card B:
        Balance: $200
        Credit limit: $500

    Combined outstanding balance: $700
    Combined credit limit: $2,500

    Combined utilization: 28%

The engine shall use the same eligible cards in both the numerator and denominator.

Missing or incompatible financial information shall be excluded with explicit coverage disclosure. Eligible cards shall use comparable currency and balance definitions. If no eligible cards exist, combined utilization shall be unavailable.

Combined utilization shall not be calculated by simply averaging individual utilization percentages.

#### 8.9.5 Credit Health Indicators

The engine shall evaluate supported conditions such as:

- High individual utilization.
- High combined utilization.
- Increasing utilization across comparable observations.
- Approaching payment deadlines.
- Documented overdue payment status where available.
- Missing or stale financial information.
- Changes in documented credit limits.
- Changes in outstanding balances.

Risk indicators shall be based on documented evidence.

The application shall not infer missed payments or delinquency solely from an outstanding balance.

#### 8.9.6 Personalized Credit Health Suggestions

The engine shall provide evidence-based suggestions concerning:

- On-time payment behavior.
- Credit utilization management.
- Outstanding balance reduction.
- Awareness of payment due dates.
- Potential consequences of unnecessary new credit applications.
- General effects of account age and credit mix.
- Avoidance of unnecessary spending for promotional rewards.

Suggestions shall distinguish observed account information from general financial education, connect supported observations to the guidance, and cite reliable educational sources (for example, the CFPB credit score factors resource cited in PRD FR-119). Missing evidence shall be disclosed.

Illustrative suggestion:

    Your documented balance is $2,100 and your
    credit limit is $5,000.

    Current utilization: 42%.

    Under the stated assumptions, reducing the
    outstanding balance by $600 would reduce
    utilization to 30%.

    This may support healthier credit utilization,
    but does not guarantee a credit score change.

Recommendations shall consider available financial context and shall not encourage actions that compromise essential expenses or financial obligations.

#### 8.9.7 Credit Health Alert Policies

The MVP shall support configurable product rules for utilization warnings and payment reminders.

Provisional alert rules may include:

- Utilization reaching a configurable warning threshold.
- Utilization reaching a configurable elevated-risk threshold.
- A meaningful utilization increase between comparable observations.
- Payment due within seven days.
- Payment due within three days.
- Payment due within one day.

These thresholds and reminder intervals represent application policies rather than universal credit scoring rules.

Alerts shall respect notification preferences and avoid repeated duplicate reminders.

Final thresholds, reminder timing, evidence freshness, and severity definitions shall be established during detailed design.

#### 8.9.8 Credit Utilization Simulation

Users shall be able to simulate planned credit card purchases and repayments.

Illustrative calculation:

    Projected Outstanding Balance =
        Current Outstanding Balance
        + Planned Purchases
        - Planned Repayments

    Projected Utilization =
        Eligible Projected Outstanding Balance
        / Applicable Credit Limit
        * 100

The simulator shall account for valid credit balance handling and documented assumptions. It shall show baseline and projected individual and combined utilization, with consistent eligible-card coverage and disclosed assumptions.

Actual financial records shall remain unchanged.

The application shall not convert utilization projections into invented credit score predictions.

#### 8.9.9 Credit Score History

The MVP shall support adding, correcting and deleting manually entered dated credit score records, visibly labeled as user-entered. Historical credit health trends shall use dated comparable observations.

Illustrative fields include:

- User-entered score.
- Observation date.
- Scoring model where supplied.
- Score source where supplied.
- User-provided notes.

User-entered scores shall remain distinguishable from independently retrieved financial information.

Scores from different scoring models shall not be presented as directly comparable without appropriate context.

Authorized credit bureau integrations and automated official score retrieval shall remain post-MVP capabilities.

### 8.10 Credit Card Promotion and Rewards Engine

#### 8.10.1 Purpose

The rewards engine shall evaluate documented credit card promotions, merchant offers, coupons, and cashback conditions.

#### 8.10.2 Offer Rule Representation

Supported offer attributes shall include:

- Associated issuer or merchant.
- Eligible credit card or financial account.
- Required spending categories.
- Eligible merchants.
- Activation requirements.
- Qualification period.
- Spending threshold.
- Reward percentage or fixed amount.
- Maximum reward amount.
- Applicable exclusions.
- Refund treatment.
- Expiration date.
- Source evidence.

Offer eligibility shall depend on documented terms rather than assumptions generated by AI.

#### 8.10.3 Eligibility Evaluation

The engine shall evaluate:

1. Offer ownership and availability.
2. Offer activation requirements.
3. Transaction posting and qualification dates.
4. Eligible financial accounts.
5. Merchant and category restrictions.
6. Qualifying transaction amounts.
7. Applicable refunds and exclusions.
8. Reward caps and spending requirements.
9. Existing reward credits.
10. Expiration and remaining eligibility.

The same evaluation rules shall apply to imported and synchronized financial transactions.

#### 8.10.4 Qualifying Spending

Illustrative calculation:

    Qualifying Spending =
        Sum of Eligible Posted Purchases
        - Applicable Eligible Refunds

    Remaining Spending Requirement =
        Maximum of:
        0
        or
        Required Spending - Qualifying Spending

Example:

    Required qualifying spending: $500
    Eligible purchases: $350
    Remaining requirement: $150

Confirmed duplicate representations shall count only once.

#### 8.10.5 Percentage-Based Cashback

Illustrative calculation:

    Estimated Cashback =
        Minimum of:
        Applicable Reward Cap
        or
        Eligible Spending * Reward Percentage

Example:

    Eligible spending: $200
    Cashback rate: 5%
    Maximum reward: $15

    Estimated cashback: $10

Actual evaluation shall follow documented issuer or merchant terms, including applicable rounding and reward-cap periods.

#### 8.10.6 Fixed Promotional Rewards

For promotions requiring a documented spending threshold, the engine shall evaluate whether all supported qualification conditions are satisfied.

An estimated reward shall not be presented as earned or received merely because a spending threshold appears to have been met.

#### 8.10.7 Reward Lifecycle

Illustrative reward evaluation states include:

- Unverified.
- Available.
- Activation required.
- In progress.
- Qualification conditions satisfied.
- Expected reward.
- Reward observed.
- Expired.
- Potentially missing reward.

State transitions shall depend on documented offer conditions and supporting financial evidence.

#### 8.10.8 Offer Combinations

Multiple promotions may be evaluated together only when their documented conditions permit combination.

Unknown stacking conditions shall remain uncertain.

The engine shall not encourage unnecessary purchases solely to qualify for rewards.

### 8.11 Financial Verification Engine

#### 8.11.1 Purpose

The financial verification engine shall independently validate financial calculations, source references, and financial assertions used by application workflows and AI investigations.

#### 8.11.2 Verification Responsibilities

- Recalculate authoritative financial totals.
- Validate source record references.
- Validate transaction relationships.
- Verify refund discrepancy calculations.
- Verify credit utilization calculations.
- Verify reward eligibility calculations.
- Validate simulation results against documented assumptions.
- Detect unsupported numerical assertions.
- Identify inconsistent or insufficient evidence.
- Validate applicable financial invariants.

#### 8.11.3 Verification Workflow

```mermaid
flowchart TD
    A["Financial or AI-Generated Finding"]
    B["Retrieve Authorized Evidence"]
    C["Independent Financial Calculation"]
    D["Compare Claim and Verified Result"]
    E{"Verification Outcome"}
    F["Verified Finding"]
    G["Rejected or Unsupported Finding"]
    H["Insufficient Evidence"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    E --> G
    E --> H
```

Verification shall not depend on the language model's confidence or explanation quality.

Unsupported financial claims shall be corrected, rejected, or explicitly identified as uncertain.

### 8.12 Financial Engine Execution Model

Financial engines shall support both synchronous and asynchronous invocation where appropriate.

Lightweight operations may execute within authorized API requests.

Computationally intensive operations and processing of large financial datasets shall execute through background workers.

Examples include:

| Operation | Proposed Execution |
| --- | --- |
| Retrieve calculated dashboard totals | Synchronous |
| Calculate a small utilization projection | Synchronous |
| Process a large statement import | Asynchronous |
| Reconcile a large transaction dataset | Asynchronous |
| Reevaluate affected reward conditions | Asynchronous where appropriate |
| Execute a multi-step AI investigation | Asynchronous |
| Evaluate scheduled credit health conditions | Asynchronous |

Execution boundaries shall be evaluated using measured workload characteristics.

### 8.13 Financial Consistency and Derived Results

Committed source changes shall trigger reevaluation of affected financial results.

The processing architecture shall support:

- Transaction additions.
- Transaction modifications.
- Transaction removals.
- User classification corrections.
- Reconciliation corrections.
- Updated credit limits and balances.
- Updated promotional terms.
- Financial data deletion.

Derived financial results shall retain appropriate references to their source records and calculation rules.

The proposed transactional outbox shall support recoverable downstream processing.

Workers shall use idempotent operations.

The application shall expose appropriate processing or freshness status when derived results have not yet incorporated recent financial changes.

### 8.14 Financial Engine Performance

The financial processing architecture shall prioritize:

- Indexed candidate retrieval.
- Bounded matching windows.
- Incremental reevaluation.
- Appropriate transaction batching.
- Efficient aggregation.
- Controlled background worker concurrency.
- Avoidance of unnecessary full-dataset recomputation.
- Cache invalidation after relevant financial changes.
- Reusable normalized financial records.

The initial reconciliation implementation shall avoid unrestricted quadratic comparisons between all financial transactions.

Advanced optimization techniques shall be introduced only after workload measurements identify meaningful bottlenecks.

### 8.15 Financial Engine Testing

Financial engine tests shall include:

- Exact monetary arithmetic.
- Financial rounding rules.
- Internal transfer matching.
- Credit card payment matching.
- Full and partial refunds.
- Duplicate transaction prevention.
- Ambiguous matching cases.
- Identical purchases that must remain distinct.
- Pending-to-posted transaction transitions.
- Recurring payment changes.
- Missing financial credits.
- Credit utilization accuracy.
- Missing or invalid credit limits.
- Over-limit credit utilization.
- Payment reminder eligibility.
- Credit health alert deduplication.
- Utilization simulation.
- Financial scenario comparison.
- Cashback and reward caps.
- Offer activation requirements.
- Applicable refunds and exclusions.
- Transaction correction and deletion.
- Repeated background processing.
- Independent financial verification.

Property-based testing shall be used where appropriate to validate financial invariants across generated datasets.

### 8.16 Financial Evaluation Metrics

| Metric | Purpose |
| --- | --- |
| Monetary calculation accuracy | Validate exact supported financial calculations |
| Reconciliation precision | Measure correctness of identified relationships |
| Reconciliation recall | Measure coverage of expected relationships |
| Anomaly detection precision | Measure correctness of generated anomaly findings |
| Anomaly detection recall | Measure detection coverage against known cases |
| Duplicate prevention | Measure unwanted duplicate financial effects |
| Credit utilization accuracy | Verify individual and combined calculations |
| Reward calculation accuracy | Validate documented promotional calculations |
| Simulation accuracy | Compare results with independently calculated projections |
| Processing throughput | Measure financial processing capacity |
| Engine execution latency | Evaluate computational performance |
| Verification accuracy | Measure correctness of financial verification outcomes |

Evaluation shall use reproducible datasets containing known financial relationships, anomalies, credit health observations, promotional conditions, and expected results.

Performance and accuracy claims shall not be published before implementation and evaluation.

### 8.17 Architecture Decisions and Limitations

The initial MVP shall prioritize deterministic financial algorithms, explainable matching rules, exact financial arithmetic, and evidence-backed evaluation.

Advanced machine learning, complex graph optimization, and probabilistic financial projections shall not be mandatory MVP dependencies.

Financial engines shall remain reusable across application workflows, REST endpoints, background workers, and authorized MCP interfaces.

The proposed matching rules, credit health thresholds, financial calculation policies, and execution boundaries shall be finalized during Low-Level Design.

The application shall not guarantee financial outcomes, credit score changes, refund eligibility, or promotional reward fulfillment.

Financial findings shall depend on available source records, documented conditions, and verified calculations.


## 9. Agentic AI and MCP Architecture

### 9.1 Overview

The agentic AI architecture shall provide controlled financial investigation, contextual reasoning, evidence retrieval, and explanation capabilities.

AFIP shall integrate LangGraph, Google Gemini, a restricted Financial MCP server, deterministic financial services, and persistent investigation state.

The AI architecture shall complement authoritative financial processing rather than replace it.

Language models shall not independently determine financial truth, execute financial transactions, or access unrestricted financial resources.

### 9.2 Agentic AI Architecture Goals

The architecture shall support:

- Multi-step financial investigations.
- Specialized agent responsibilities.
- Controlled workflow orchestration.
- Authorized financial tool execution.
- Persistent investigation state.
- Contextual conversation continuity.
- Evidence-grounded financial explanations.
- Deterministic calculation verification.
- Explicit uncertainty handling.
- Controlled execution costs.
- Recoverable workflow execution.
- Financial data privacy.

### 9.3 Agentic AI Architecture Diagram

```mermaid
flowchart TD
    USER["User Question"]
    API["FastAPI"]
    CASE["Investigation Service"]
    SUP["LangGraph Supervisor"]
    AGENT["Specialized Financial Agents"]
    CLIENT["Financial MCP Client"]
    SERVER["Restricted MCP Server"]
    DOMAIN["Deterministic Financial Services"]
    VERIFY["Evidence Verification"]
    REPORT["Verified Investigation Report"]
    GEMINI["Gemini Model Adapter"]
    DB[("PostgreSQL")]

    USER --> API
    API --> CASE
    CASE -->|Durable job dispatch| JOB["Celery Worker"]
    JOB --> SUP
    SUP --> AGENT
    SUP <--> GEMINI
    AGENT <--> GEMINI
    AGENT <--> CLIENT
    CLIENT <--> SERVER
    SERVER <--> DOMAIN
    DOMAIN <--> DB
    AGENT --> VERIFY
    VERIFY <--> DOMAIN
    VERIFY --> REPORT
    REPORT --> CASE
    CASE <--> DB
    API -->|Read persisted status and report| CASE
    SUP <-->|Scoped workflow state| CHECKPOINT["Trusted Checkpoint Adapter"]
    CHECKPOINT <--> DB
```

The investigation service shall own case initialization and lifecycle management.

LangGraph shall coordinate authorized investigation workflows.

MCP tools shall provide structured access to approved financial services.

Financial verification shall occur before investigation findings are presented as established financial results.

### 9.4 Agent Responsibilities

The agentic architecture shall use specialized logical agents with bounded responsibilities.

| Agent | Primary Responsibility | Implementation Priority |
| --- | --- | --- |
| Supervisor Agent | Interpret requests, select workflows, coordinate agents, enforce execution boundaries | P0 |
| Evidence Retrieval Agent | Retrieve relevant financial records and supporting evidence | P0 |
| Financial Investigation Agent | Evaluate financial discrepancies and competing explanations | P0 |
| Financial Analysis Agent | Interpret verified summaries and financial relationships | Incremental |
| Document Understanding Agent | Interpret supported financial documents and extract candidate information | Incremental |
| Financial Planning Agent | Interpret financial simulation requests and verified projections | P1 |
| Credit Health Agent | Explain utilization, payment obligations, and documented credit health indicators | P1 |
| Rewards Intelligence Agent | Explain offer eligibility, promotional progress, and cashback opportunities | P1 |

These agents shall represent logical workflow capabilities rather than independently deployed microservices.

The focused refund investigation shall be the initial P0 agentic workflow.

Additional specialized workflows shall be introduced incrementally according to validated product requirements.

### 9.5 Supervisor Agent

The supervisor agent shall coordinate financial investigation workflows.

Responsibilities include:

- Interpret the user's financial question.
- Identify the investigation category.
- Determine the required financial capabilities.
- Select appropriate specialized agents.
- Identify required evidence.
- Maintain workflow execution state.
- Evaluate whether additional investigation is necessary.
- Detect unsupported requests.
- Enforce execution and resource limits.
- Route findings to deterministic verification.
- Terminate completed or unsupported investigations.

The supervisor may propose an investigation plan using Gemini.

All proposed execution paths shall remain restricted by application-defined workflow rules.

The supervisor shall not dynamically grant itself additional financial permissions.

### 9.6 Evidence Retrieval Agent

The evidence retrieval agent shall identify and retrieve relevant financial records through authorized MCP tools.

Potential evidence includes:

- Financial transactions.
- Financial account summaries.
- Reconciliation relationships.
- Financial anomaly records.
- Refund confirmations.
- Credit health observations.
- Documented promotional terms.
- Existing investigation findings.
- Supported user-provided records.

Evidence retrieval shall use scoped queries, bounded date ranges, pagination, and result limits.

The agent shall request only information relevant to the authorized investigation.

Retrieved evidence shall include appropriate internal identifiers, provenance, observation dates, and verification status.

### 9.7 Financial Investigation Agent

The financial investigation agent shall evaluate financial discrepancies using available evidence.

Supported investigation categories may include:

- Missing or incomplete refunds.
- Potential duplicate charges.
- Unexpected financial fees.
- Changes in recurring payments.
- Unmatched credit card payments.
- Missing promotional credits.
- Documented charges after cancellation.

The initial P0 workflow shall prioritize refund investigations.

The agent shall evaluate plausible explanations without presenting unsupported hypotheses as established facts.

Where the available evidence cannot determine a cause, the investigation shall explicitly communicate uncertainty.

### 9.8 Financial Analysis and Planning Agents

The Financial Analysis Agent shall interpret verified financial summaries and transaction relationships.

The Financial Planning Agent shall interpret supported user requests involving:

- Income changes.
- Expense changes.
- Major purchases.
- Debt repayments.
- Cash-flow projections.
- Credit utilization simulations.
- Scenario comparisons.

These agents shall retrieve calculations from deterministic financial services.

They shall not independently invent projected balances or authoritative financial totals.

Simulation results shall remain conditional on documented assumptions.

### 9.9 Credit Health and Rewards Agents

The Credit Health Agent shall explain:

- Individual and combined credit utilization.
- Documented payment obligations.
- Historical credit health observations.
- Credit health alerts.
- Potential utilization changes under simulated purchases or repayments.
- Evidence-based credit health suggestions.

The agent shall not invent official credit scores or guarantee score changes.

The Rewards Intelligence Agent shall explain:

- Documented offer eligibility.
- Promotional spending requirements.
- Remaining qualification progress.
- Expected cashback.
- Recorded reward credits.
- Approaching expiration dates.
- Uncertain or unsupported promotional conditions.

Reward calculations shall originate from deterministic financial services.

Agents shall not recommend unnecessary spending solely to obtain rewards.

### 9.10 Document Understanding Agent

The Document Understanding Agent shall interpret supported user-provided financial content where required.

Potential capabilities include:

- Extract candidate refund confirmation information.
- Identify documented promotional conditions.
- Interpret supported financial statement descriptions.
- Retrieve relevant document references.
- Identify missing or ambiguous extracted fields.

Structured CSV and OFX processing shall primarily use deterministic parsers rather than language models.

AI-extracted information shall undergo schema validation and applicable user confirmation before being treated as authoritative financial data.

Broad PDF interpretation and OCR shall remain post-MVP enhancements.

Uploaded documents and extracted text shall be treated as untrusted input.

### 9.11 LangGraph Workflow Architecture

LangGraph shall provide explicit stateful investigation orchestration.

The proposed workflow shall consist of:

1. Request validation.
2. Intent classification.
3. Investigation planning.
4. Authorized evidence retrieval.
5. Specialized financial analysis.
6. Preliminary finding generation.
7. Deterministic verification.
8. Additional evidence retrieval where necessary.
9. Final report construction.
10. Investigation completion.

Workflow transitions shall be controlled using application-defined conditions.

The language model may propose tool calls and investigation actions, but application policies shall determine whether execution is permitted.

Unrestricted agent-to-agent communication and uncontrolled autonomous execution shall not be supported.

### 9.12 Investigation Workflow Diagram

```mermaid
flowchart TD
    START["Authorized Investigation Request"]
    INTENT["Classify Financial Intent"]
    PLAN["Create Investigation Plan"]
    EVIDENCE["Retrieve Authorized Evidence"]
    ANALYZE["Specialized Financial Analysis"]
    VERIFY["Deterministic Verification"]
    CHECK{"Verification Outcome"}
    REPORT["Generate Verified Report"]
    REVIEW["Request Additional Evidence"]
    UNCERTAIN["Report Insufficient Evidence"]
    END["Persist Investigation Outcome"]

    START --> INTENT
    INTENT --> PLAN
    PLAN --> EVIDENCE
    EVIDENCE --> ANALYZE
    ANALYZE --> VERIFY
    VERIFY --> CHECK
    CHECK -->|Verified| REPORT
    CHECK -->|More evidence required| REVIEW
    CHECK -->|Cannot establish result| UNCERTAIN
    REVIEW -->|Within execution limits| EVIDENCE
    REVIEW -->|Execution limit reached| UNCERTAIN
    REPORT --> END
    UNCERTAIN --> END
```

Additional evidence retrieval shall remain bounded by configured execution limits.

Verification failures shall not automatically lead to unrestricted repeated model calls.

### 9.13 Investigation State Management

Each investigation shall maintain a structured execution state.

Illustrative state attributes include:

| Attribute | Purpose |
| --- | --- |
| investigation_id | Persistent investigation identifier |
| question | User's financial question |
| investigation_type | Classified investigation category |
| execution_status | Current workflow state |
| active_node | Current LangGraph execution stage |
| investigation_plan | Approved investigation steps |
| evidence_references | References to retrieved financial evidence |
| hypotheses | Candidate explanations |
| calculation_results | Verified financial calculation references |
| verification_status | Current verification outcome |
| tool_call_count | Number of executed financial tool calls |
| model_usage | Model usage and applicable execution metrics |
| missing_information | Information required for stronger findings |
| final_report | Validated investigation outcome |
| created_at | Investigation creation time |
| updated_at | Most recent state modification time |

The trusted user identity and applicable permissions shall be established independently of model-generated workflow state.

The application shall not expose banking access tokens, authentication secrets, or database credentials through investigation state.

### 9.14 Persistent Workflow Execution

The proposed persistence mechanism shall use PostgreSQL-backed LangGraph checkpointing.

Workflow checkpoints shall support:

- Recovery after application interruption.
- Continuation of incomplete investigations.
- Controlled investigation retries.
- Conversation continuity within an investigation.
- Human review and clarification.
- Investigation execution traceability.

Checkpoint identifiers shall be scoped to authorized investigation records.

The application shall validate investigation ownership before loading or resuming workflow state.

Financial operations associated with workflow recovery shall remain idempotent.

Replaying a graph node shall not create duplicate financial records, investigation cases, or notifications.

Checkpoint contents shall be minimized and subject to retention and deletion policies.

PostgreSQL investigation records shall remain authoritative for the application-visible investigation lifecycle.

### 9.15 Conversation Memory Architecture

AFIP shall distinguish three types of memory.

| Memory Type | Purpose |
| --- | --- |
| Short-term conversation context | Maintain continuity within the current assistant conversation |
| Investigation memory | Preserve relevant evidence references, workflow state, and investigation findings |
| Application-level user context | Retrieve authorized preferences and financial information when required |

Conversation memory shall not be treated as the authoritative source of financial information.

When a user asks a question requiring current balances, transactions, or reward progress, the AI workflow shall retrieve the relevant financial records through authorized tools.

Previous conversation statements shall not override more recent authoritative financial evidence.

Long-term memory shall remain user-scoped and subject to privacy and deletion requirements.

Unbounded conversation history shall not be included in every language model request.

Context summarization may be used where appropriate, while preserving references to authoritative evidence.

### 9.16 Google Gemini Integration

Gemini shall serve as the initial language model provider.

The model shall be accessed through a dedicated provider adapter using supported Google SDKs or APIs.

The provider adapter shall support:

- Structured financial intent classification.
- Investigation plan generation.
- Function-call proposals.
- Evidence interpretation.
- Hypothesis generation.
- Structured report generation.
- Request timeouts.
- Controlled retries.
- Token usage recording.
- Provider error translation.

The application shall define a provider-independent model interface.

Additional supported model providers may be integrated later without changing authoritative financial engines or MCP tool contracts.

The exact Gemini model and dependency versions shall be selected during implementation based on capability, cost, latency, availability, and evaluation results.

### 9.17 Model Output Validation

Language model outputs shall be treated as untrusted application inputs.

Structured outputs shall be validated using application-defined schemas.

Validation shall include:

- Expected output structure.
- Required fields.
- Supported data types.
- Valid investigation categories.
- Allowed tool names.
- Valid argument structures.
- Evidence reference validity.
- Applicable financial value constraints.

Schema-valid outputs shall not automatically be considered financially correct.

Financial assertions shall additionally undergo semantic, evidence, and calculation verification.

Invalid model outputs may trigger a bounded correction attempt.

Repeated invalid outputs shall result in a controlled failure or an inconclusive investigation.

### 9.18 Model Context Protocol Architecture

The Model Context Protocol shall provide a standardized interface between AI workflows and approved financial tools.

The proposed architecture shall include:

- MCP host within the AFIP agent orchestration environment.
- MCP client responsible for protocol communication.
- Financial MCP server exposing approved financial tools.
- Tool contracts defining validated inputs and outputs.
- Application-established authorization context.
- Shared deterministic financial domain services.

The initial implementation shall use the official Python MCP SDK.

MCP shall not replace application authentication, authorization, financial business logic, or database access policies.

### 9.19 Financial MCP Interaction Diagram

```mermaid
flowchart LR
    AGENT["LangGraph Agent"]
    HOST["MCP Host and Client"]
    SERVER["Financial MCP Server"]
    AUTH["Tool Authorization"]
    SERVICE["Financial Domain Service"]
    DATA[("PostgreSQL")]

    AGENT -->|Tool proposal| HOST
    HOST <-->|MCP communication| SERVER
    SERVER --> AUTH
    AUTH -->|Authorized invocation| SERVICE
    SERVICE <--> DATA
    SERVICE -->|Verified result| SERVER
    SERVER -->|Structured evidence| HOST
    HOST --> AGENT
```

Tool discovery and tool invocation shall remain restricted to application-approved capabilities.

The model shall not dynamically connect to arbitrary external MCP servers.

### 9.20 Financial MCP Tool Catalog

| Tool | Responsibility |
| --- | --- |
| get_account_summary | Retrieve authorized financial account summaries |
| get_transactions | Retrieve scoped financial transactions |
| get_reconciliation_results | Retrieve verified transaction relationships |
| get_anomalies | Retrieve relevant financial anomaly records |
| get_refund_evidence | Retrieve documented refund expectations and related credits |
| calculate_refund_discrepancy | Calculate an unreconciled refund amount |
| calculate_credit_utilization | Calculate documented individual or combined utilization |
| get_credit_health_indicators | Retrieve supported credit health findings |
| simulate_credit_utilization | Evaluate conditional utilization scenarios |
| find_eligible_offers | Retrieve potentially eligible documented offers |
| calculate_cashback | Calculate expected rewards using documented terms |
| simulate_cashflow | Calculate conditional financial projections |

The initial tool catalog shall be introduced incrementally.

P0 tools shall prioritize transaction retrieval, reconciliation evidence, refund evidence, and deterministic refund discrepancy verification.

Other tools shall be implemented as their corresponding financial services become available.

### 9.21 MCP Tool Contracts

Every financial MCP tool shall define:

- Tool name.
- Purpose and description.
- Input schema.
- Output schema.
- Required permissions.
- Applicable resource restrictions.
- Execution limits.
- Supported error responses.
- Evidence provenance requirements.

Illustrative tool contract:

    Tool: calculate_refund_discrepancy

    Inputs:
        expected_refund_reference
        related_transaction_references

    Trusted execution context:
        Authorized AFIP user
        Investigation identifier
        Permitted tool capabilities

    Outputs:
        Expected refund amount
        Verified received amount
        Unreconciled amount
        Currency
        Evidence references
        Verification status

Trusted execution context shall be supplied and verified by application infrastructure.

It shall not be controlled through model-generated tool arguments.

### 9.22 MCP Tool Authorization

Every protected financial tool invocation shall enforce:

1. Trusted execution identity.
2. Tool allowlist validation.
3. Input schema validation.
4. Resource ownership validation.
5. Investigation scope validation.
6. Applicable financial data access policies.
7. Execution limits.
8. Output minimization.

Financial MCP tools shall reject unauthorized resource identifiers even when those identifiers originate from a previously authenticated agent workflow.

AI agents shall not receive access to:

- Arbitrary SQL execution.
- Unrestricted filesystem operations.
- Arbitrary network requests.
- Banking access tokens.
- Database credentials.
- Authentication session tokens.
- Provider secret management.
- Payment execution.
- Financial connection management.

Tool annotations and descriptions shall not be treated as authorization controls.

### 9.23 MCP Transport and Deployment

The initial Financial MCP server shall remain internal to AFIP's backend architecture.

The proposed MVP approach shall use a private MCP transport supported by the selected Python SDK.

A local stdio transport or protected internal HTTP transport shall be evaluated during implementation.

The selected transport shall support trusted execution context and prevent unauthorized cross-user access.

If an internal HTTP transport is selected, requests shall use authenticated service communication and appropriate resource and audience validation.

The MCP server shall not be exposed as an unrestricted public endpoint.

Transport-level authentication shall complement, rather than replace, tool-level resource authorization.

The exact MCP protocol revision, SDK version, and transport configuration shall be finalized in the detailed AI and MCP architecture document.

### 9.24 Evidence-Grounded Financial Reasoning

AI investigations shall retrieve supporting evidence before generating authoritative financial conclusions.

Each financial finding shall identify:

- Relevant financial records.
- Source provenance.
- Applicable observation dates.
- Verified financial calculation results.
- Documented assumptions.
- Remaining uncertainty.

Evidence may originate from:

- Plaid-synchronized financial records.
- CSV or OFX statement imports.
- Supported manually entered financial records.
- Documented refund confirmations.
- Financial reconciliation results.
- Credit health observations.
- Documented promotional conditions.

User-provided evidence shall remain distinguishable from independently observed financial activity.

An AI-generated explanation shall not itself become independently verified evidence.

### 9.25 Retrieval-Augmented Financial Investigation

AFIP shall use evidence retrieval to provide financial context to language models.

The initial retrieval architecture shall prioritize:

- Structured PostgreSQL queries.
- Indexed financial record retrieval.
- Account-scoped filtering.
- Date-range filtering.
- Merchant and description matching.
- Reconciliation and evidence references.
- Bounded contextual retrieval.

The application shall retrieve the minimum relevant financial information before requesting model reasoning.

A vector database and semantic embedding pipeline are not mandatory MVP dependencies.

Semantic retrieval may be evaluated later for supported unstructured financial documents where conventional structured retrieval is insufficient.

Financial retrieval shall remain subject to authorization and source-provenance requirements.

### 9.26 Deterministic Verification Architecture

Every authoritative numerical finding shall be validated through deterministic financial services.

The verification component shall:

- Validate referenced financial records.
- Confirm resource ownership.
- Verify calculation inputs.
- Recalculate authoritative financial values.
- Compare proposed findings with verified results.
- Validate applicable financial invariants.
- Reject unsupported numerical claims.
- Identify missing or contradictory evidence.

Verification shall distinguish numerical correctness from causal certainty.

For example, a verified $120 refund discrepancy does not independently establish why the discrepancy occurred.

The verification component shall operate independently of language model confidence.

### 9.27 Human-in-the-Loop Review

Certain investigations may require user clarification or review.

Illustrative situations include:

- Ambiguous transaction relationships.
- Missing refund confirmation details.
- Uncertain promotional conditions.
- Conflicting financial records.
- Unsupported financial classifications.
- Incomplete simulation assumptions.

The workflow shall support pausing or terminating an investigation when additional information is required.

Users shall be able to provide supporting information through authorized application workflows and reopen supported completed or inconclusive cases when new evidence becomes available. Prior findings shall remain traceable; renewed findings shall use revalidated evidence.

Human confirmation shall remain necessary for consequential changes to financial records and reconciliation decisions.

AI tools shall remain read-only.

### 9.28 Investigation Result Structure

The final investigation report shall contain:

- Investigation title.
- Original user question.
- Investigation category.
- Executive summary.
- Verified findings.
- Supporting evidence references.
- Relevant calculations.
- Potential explanations.
- Unresolved questions.
- Applicable assumptions.
- Suggested next steps.
- Verification status.
- Evidence freshness.
- Completion timestamp.

Illustrative verification outcomes include:

| Outcome | Meaning |
| --- | --- |
| Verified | Available evidence establishes the stated financial finding |
| Partially verified | Some findings are established but additional uncertainty remains |
| Insufficient evidence | Available records cannot establish a supported conclusion |
| Failed | Investigation could not complete due to a controlled execution failure |

Verification status shall not be represented as a guarantee that every financial record available from external providers is complete or accurate.

### 9.29 Refund Investigation Example

Illustrative user request:

    A merchant confirmed a $300 refund.
    Only $180 appears in my financial records.
    Why have I not received the remaining amount?

Proposed investigation workflow:

1. Classify the request as a refund investigation.
2. Retrieve the documented refund confirmation.
3. Retrieve the original purchase.
4. Search authorized records for potentially related credits.
5. Evaluate documented split refunds and applicable adjustments.
6. Calculate the verified received amount.
7. Calculate the unreconciled refund difference.
8. Validate the supporting evidence.
9. Identify unresolved explanations.
10. Generate and persist the investigation report.

Verified financial calculation:

    Expected refund: $300
    Verified refund received: $180
    Unreconciled refund amount: $120

The report shall distinguish the verified discrepancy from any unverified explanation for its cause.

### 9.30 Agent Execution Limits

The agentic workflow shall enforce configurable execution limits.

Provisional development defaults include:

| Limit | Proposed Initial Policy |
| --- | --- |
| Total investigation duration | 90 seconds |
| Model calls | Maximum 8 per investigation |
| Financial tool calls | Maximum 15 per investigation |
| Recoverable retries | Maximum 2 additional attempts per operation |
| Verification correction attempts | Maximum 2 |
| Model input and output tokens | Configurable provider-specific budgets |
| Concurrent investigations | Limited per user and deployment |

These values represent provisional application policies rather than provider requirements.

Execution limits shall be enforced by application infrastructure.

The application shall stop further model or tool execution when the relevant budget is exhausted.

Partial verified findings may be preserved where appropriate.

Final limits shall be selected after measuring supported investigation workflows.

### 9.31 Asynchronous Investigation Execution

Long-running investigations shall execute through Celery background workers.

The proposed workflow shall include:

1. Authenticate the user.
2. Validate the investigation request.
3. Create a persistent investigation record.
4. Submit an authorized background task.
5. Initialize or resume LangGraph execution.
6. Perform authorized model and MCP calls.
7. Verify financial findings.
8. Persist the completed or inconclusive report.
9. Generate the applicable notification.

The API shall return an investigation identifier and initial execution status without waiting for the complete workflow.

Illustrative investigation states include:

- QUEUED
- RUNNING
- RETRYING
- AWAITING_USER_INPUT
- COMPLETED
- INCONCLUSIVE
- FAILED
- CANCELLED

The frontend shall initially retrieve investigation progress through authenticated status polling.

Server-Sent Events or another controlled streaming mechanism may be evaluated for improved user experience.

Unverified intermediate model responses shall not be displayed as final financial conclusions.

### 9.32 AI Security and Privacy

The AI architecture shall enforce:

- Data minimization.
- User-scoped evidence retrieval.
- Restricted tool execution.
- Sensitive data redaction.
- Secure provider communication.
- Prompt-injection protection.
- Structured output validation.
- Execution limits.
- Investigation ownership validation.
- Secure checkpoint storage.
- User-controlled data deletion.
- Environment isolation.

Financial records submitted to external AI providers shall be limited to information required for the authorized task.

Production use involving real financial records shall require evaluation of provider data handling, retention, privacy terms, and appropriate user disclosures.

Public demonstrations shall use synthetic or approved Sandbox data only.

### 9.33 Prompt-Injection Protection

Untrusted content may contain instructions designed to manipulate an AI workflow.

Potential sources include:

- User-provided financial documents.
- Transaction descriptions.
- Merchant names.
- Promotional text.
- Retrieved external content.
- Tool response text.

The application shall treat such content as financial data rather than trusted system instructions.

Protection mechanisms shall include:

- Separation of application instructions from retrieved evidence.
- Restricted tool allowlists.
- Trusted execution context.
- Resource-level authorization.
- Structured tool argument validation.
- Output schema validation.
- Sensitive data redaction.
- Independent financial verification.
- Controlled model and tool execution limits.

Prompt filtering alone shall not be treated as sufficient protection.

Unauthorized financial access and operations shall be prevented by enforceable application controls.

### 9.34 AI Failure Handling

| Failure | Proposed Handling |
| --- | --- |
| Model provider timeout | Controlled retry within execution limits |
| Invalid model response | Schema rejection and bounded correction attempt |
| Unauthorized tool request | Reject and record the security event |
| Missing financial evidence | Request clarification or return an inconclusive finding |
| Financial verification failure | Correct, reject, or mark the finding as unsupported |
| MCP tool failure | Controlled error handling and permitted retry |
| Worker interruption | Resume from validated persistent workflow state where possible |
| Execution budget exhausted | Stop execution and preserve appropriate partial findings |
| AI provider unavailable | Maintain independent non-AI financial functionality |

AI failures shall not modify or invalidate authoritative financial records.

### 9.35 AI Observability and Cost Management

The architecture shall record appropriate execution metadata.

| Metric | Purpose |
| --- | --- |
| Investigation latency | Measure complete investigation duration |
| Model call count | Monitor language model usage |
| Input and output token usage | Evaluate model consumption |
| Tool call count | Monitor financial tool execution |
| Tool execution latency | Identify tool performance bottlenecks |
| Verification failure rate | Identify unsupported or inconsistent findings |
| Investigation completion rate | Evaluate workflow reliability |
| Unsupported conclusion rate | Evaluate financial grounding |
| Estimated model execution cost | Monitor provider expenditure |
| Unauthorized tool rejection count | Monitor AI security controls |

Operational telemetry shall avoid storing unrestricted financial prompts, confidential tool outputs, and sensitive model context.

Detailed debugging information shall be subject to appropriate access and retention policies.

Public demo investigations shall have stricter resource and usage limits where necessary.

### 9.36 AI and MCP Testing Strategy

Testing shall include:

- Financial intent classification.
- Supervisor routing.
- Specialized investigation workflows.
- Authorized financial tool discovery.
- Tool input and output schema validation.
- Resource ownership enforcement.
- Cross-user evidence access rejection.
- Evidence citation validity.
- Exact refund discrepancy verification.
- Incorrect numerical claim rejection.
- Unsupported causal explanation handling.
- Missing financial evidence handling.
- Prompt-injection resistance.
- Malicious tool argument rejection.
- Investigation state persistence.
- Workflow interruption and recovery.
- Execution budget enforcement.
- Duplicate investigation side-effect prevention.
- Model provider failure handling.
- Unauthorized credential access prevention.
- Financial data deletion and checkpoint cleanup.

Deterministic tests shall use controlled model responses and tool fixtures.

Live-model evaluation shall use reproducible synthetic financial investigation cases.

### 9.37 Agentic AI Evaluation Strategy

The evaluation shall compare:

1. Direct LLM-only financial investigation.
2. Evidence-grounded investigation using authorized financial tools.
3. AFIP's controlled multi-agent workflow with deterministic verification.

Evaluation metrics shall include:

- Investigation accuracy.
- Financial calculation accuracy.
- Evidence citation accuracy.
- Unsupported conclusion rate.
- Appropriate abstention rate.
- Tool execution success rate.
- Investigation latency.
- Model usage and estimated execution cost.

The evaluation shall use held-out synthetic investigation datasets with independently established expected findings.

The architecture shall not claim that multi-agent execution is inherently more accurate than simpler approaches.

Additional agents and workflow stages shall be retained only where evaluation demonstrates meaningful value.

### 9.38 Architecture Decisions and Limitations

The proposed agentic architecture shall use LangGraph for controlled workflow orchestration and Gemini as the initial model provider.

The Financial MCP server shall expose restricted tools backed by deterministic financial services.

PostgreSQL-backed workflow checkpointing is proposed for persistent investigation execution.

The initial MVP shall prioritize the focused refund investigation before introducing broader financial reasoning workflows.

A separate vector database, unrestricted autonomous agents, advanced semantic document retrieval, and independently deployed agent microservices shall not be mandatory MVP dependencies.

Exact model selection, MCP transport, prompt templates, tool schemas, execution budgets, and evaluation datasets shall be finalized during detailed AI architecture and implementation.

### 9.39 Architecture References

- LangGraph Documentation: https://docs.langchain.com/oss/python/langgraph/overview
- LangGraph Persistence: https://docs.langchain.com/oss/python/langgraph/persistence
- Gemini Function Calling: https://ai.google.dev/gemini-api/docs/function-calling
- Gemini Structured Outputs: https://ai.google.dev/gemini-api/docs/structured-output
- Model Context Protocol: https://modelcontextprotocol.io/
- Official Python MCP SDK: https://github.com/modelcontextprotocol/python-sdk



## 10. Background Processing and Caching

### 10.1 Overview

AFIP shall use asynchronous background processing and temporary caching to support responsive user interactions, reliable financial processing, and efficient resource utilization.

Celery shall provide background task execution, Redis shall provide task-broker and caching capabilities, and PostgreSQL shall maintain authoritative financial records and critical processing state.

The architecture shall support recoverable task execution without introducing duplicate financial effects.

### 10.2 Architecture Goals

The background processing and caching architecture shall support:

- Responsive application APIs.
- Asynchronous financial processing.
- Scheduled financial synchronization.
- Independent worker execution.
- Recoverable task failures.
- Controlled execution concurrency.
- Idempotent financial operations.
- Reduced redundant database queries.
- Consistent financial cache invalidation.
- Background task monitoring.
- Controlled infrastructure utilization.
- User-level resource isolation.

### 10.3 Background Processing Architecture

```mermaid
flowchart TD
    API["FastAPI"]
    SCHED["Celery Beat"]
    DB[("PostgreSQL")]
    OUTBOX["Outbox Dispatcher"]
    BROKER["Redis Task Broker"]
    WORKER["Celery Workers"]
    DOMAIN["Financial Services"]
    CACHE[("Redis Cache")]

    API -->|Persist task and event| DB
    SCHED -->|Periodic trigger| BROKER
    BROKER -->|Maintenance task| OUTBOX
    DB --> OUTBOX
    OUTBOX --> BROKER
    BROKER --> WORKER
    WORKER --> DOMAIN
    DOMAIN -->|Commit results| DB
    DOMAIN -->|Invalidate affected summaries| CACHE
    API --> CACHE
    API -->|Retrieve authoritative data| DB
```

Background workers shall reuse the same application services and repository interfaces as the FastAPI backend.

Financial business logic shall not be duplicated within task definitions.

### 10.4 Background Processing Responsibilities

| Component | Responsibility |
| --- | --- |
| FastAPI | Validate requests and initialize authorized background operations |
| Celery | Coordinate background task execution |
| Redis Broker | Transport task messages between producers and workers |
| Celery Workers | Execute authorized financial and AI operations |
| Celery Beat | Trigger recurring application workflows |
| PostgreSQL | Store authoritative processing state and financial results |
| Outbox Dispatcher | Reliably dispatch committed processing events |
| Redis Cache | Store temporary derived financial information |

Redis shall not serve as the authoritative store for financial records.

### 10.5 Synchronous and Asynchronous Operations

Operations shall be classified according to execution duration, computational complexity, external dependencies, and user experience requirements.

| Operation | Execution Model |
| --- | --- |
| User profile retrieval | Synchronous |
| Financial dashboard retrieval | Synchronous |
| Transaction filtering | Synchronous |
| Plaid Link token creation | Synchronous |
| Statement import | Asynchronous |
| Initial Plaid synchronization | Asynchronous |
| Incremental transaction synchronization | Asynchronous |
| Large-scale reconciliation | Asynchronous |
| Scheduled anomaly detection | Asynchronous |
| Small utilization simulation | Synchronous |
| Large financial simulation | Asynchronous where appropriate |
| Multi-agent investigation | Asynchronous |
| Credit health monitoring | Asynchronous |
| Reward reevaluation | Asynchronous where appropriate |
| Notification generation | Asynchronous |
| Financial data deletion | Asynchronous where appropriate |

Execution boundaries shall be validated through workload measurements.

Asynchronous API endpoints alone shall not be considered a replacement for background task execution.

### 10.6 Background Task Catalog

Illustrative background tasks include:

| Task | Responsibility |
| --- | --- |
| process_statement_import | Parse, validate, and persist financial statement records |
| sync_plaid_transactions | Retrieve and commit available transaction updates |
| refresh_account_information | Retrieve supported account and balance information |
| sync_credit_liabilities | Retrieve supported credit card liability information |
| reconcile_transactions | Evaluate affected financial transaction relationships |
| evaluate_anomalies | Detect and update financial anomaly findings |
| evaluate_credit_health | Calculate credit health observations and indicators |
| evaluate_rewards | Reevaluate promotional eligibility and cashback |
| execute_investigation | Execute an authorized LangGraph workflow |
| resume_investigation | Resume an eligible interrupted investigation |
| generate_notifications | Create applicable financial notifications |
| dispatch_outbox_events | Publish committed processing events |
| recover_stalled_jobs | Identify recoverable incomplete operations |
| revoke_financial_connection | Complete authorized provider revocation |
| delete_financial_data | Execute an authorized deletion workflow |
| cleanup_expired_resources | Remove expired temporary resources |

Task names and contracts shall be finalized during Low-Level Design.

### 10.7 Background Task Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Queued
    Queued --> Running
    Queued --> Cancelled
    Running --> Succeeded
    Running --> Retrying
    Retrying --> Queued
    Running --> AwaitingInput
    AwaitingInput --> Queued
    AwaitingInput --> Cancelled
    Running --> Failed
    Running --> Cancelled
    Retrying --> Failed
    Succeeded --> [*]
    Failed --> [*]
    Cancelled --> [*]
```

Each important background operation shall maintain a persistent application-level execution record.

Illustrative job states include:

- QUEUED
- RUNNING
- RETRYING
- AWAITING_USER_INPUT
- SUCCEEDED
- FAILED
- CANCELLED

Individual job types may define additional lifecycle states where required.

Cancellation shall be cooperative.

A cancelled operation shall not imply that previously committed financial changes have automatically been reversed.

### 10.8 Background Task Metadata

Illustrative persistent task attributes include:

| Attribute | Purpose |
| --- | --- |
| job_id | Internal background operation identifier |
| user_id | Trusted resource ownership |
| task_type | Authorized operation category |
| resource_id | Associated application resource |
| status | Current execution state |
| attempt_count | Number of execution attempts |
| max_attempts | Applicable retry limit |
| idempotency_key | Duplicate operation prevention |
| available_at | Earliest eligible execution time |
| lease_expires_at | Active execution claim expiration |
| execution_version | Stale worker execution prevention |
| progress | Measurable processing progress |
| error_code | Sanitized failure classification |
| correlation_id | Operational request correlation |
| created_at | Job creation timestamp |
| started_at | Execution start timestamp |
| completed_at | Completion timestamp |

PostgreSQL shall remain authoritative for important task metadata.

The final database representation shall be defined during Database Design.

### 10.9 Background Task Submission

The task submission workflow shall include:

1. Authenticate the requesting user where applicable.
2. Validate operation permissions and resource ownership.
3. Validate the operation input.
4. Create a persistent background job record.
5. Record the corresponding dispatch event.
6. Commit the database transaction.
7. Return the job identifier and execution status after the durable commit, including when the broker is temporarily unavailable.
8. Publish the eligible task through the outbox dispatcher; immediate dispatch is optional and failures remain recoverable.

Illustrative API response:

    HTTP 202 Accepted

    {
        "job_id": "internal-job-uuid",
        "status": "QUEUED",
        "message": "Financial processing scheduled"
    }

The application shall not indicate that financial processing has completed merely because a task has been accepted.

### 10.10 Task Payload Design

Task messages shall contain minimal internal execution information.

Illustrative payload:

    {
        "job_id": "internal-job-uuid",
        "correlation_id": "request-correlation-uuid"
    }

Workers shall retrieve trusted processing parameters from persistent application state.

Task messages shall not contain:

- Banking access tokens.
- Authentication session tokens.
- Database credentials.
- Encryption keys.
- Complete financial statements.
- Unrestricted transaction datasets.
- Confidential AI prompts.

JSON serialization shall be preferred for background task communication.

Unsafe serialization formats shall not be enabled.

### 10.11 Transactional Outbox Pattern

#### 10.11.1 Purpose

The transactional outbox shall provide recoverable coordination between PostgreSQL transactions and asynchronous background processing.

Without a recoverable event-dispatch mechanism, a database transaction may succeed while the corresponding task publication fails.

This can leave authoritative financial records updated without triggering required downstream processing.

#### 10.11.2 Outbox Architecture

```mermaid
flowchart TD
    A["Financial Data Update"]
    B["Single Database Transaction"]
    C["Financial Records"]
    D["Outbox Event"]
    E["Commit Transaction"]
    F["Outbox Dispatcher"]
    G["Redis Task Broker"]
    H["Celery Worker"]
    I["Idempotent Financial Processing"]

    A --> B
    B --> C
    B --> D
    C --> E
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
```

Authoritative financial changes and their corresponding outbox events shall be persisted within the same PostgreSQL transaction where applicable.

If the transaction fails, neither the financial update nor its associated outbox event shall be committed.

#### 10.11.3 Outbox Event Metadata

Illustrative event attributes include:

- Event identifier.
- Event type.
- Authorized user identifier.
- Associated resource identifier.
- Resource version.
- Minimal event payload.
- Dispatch status.
- Dispatch attempt count.
- Next eligible dispatch time.
- Creation timestamp.
- Publication timestamp.
- Correlation identifier.

#### 10.11.4 Outbox Event Catalog

Illustrative event types include:

- statement.import.requested
- statement.import.completed
- financial.transactions.changed
- financial.account.updated
- financial.connection.revoked
- reconciliation.updated
- credit.health.updated
- offer.updated
- investigation.requested
- investigation.completed
- financial.data.deletion.requested

Events shall reference committed financial records rather than embedding unnecessary confidential financial information.

#### 10.11.5 Outbox Dispatch and Recovery

The outbox dispatcher shall:

1. Identify eligible unpublished events.
2. Claim events using a concurrency-safe mechanism.
3. Publish corresponding background task messages.
4. Record publication status.
5. Retry recoverable publication failures.
6. Monitor persistent dispatch failures.

A failure after message publication but before recording publication success may result in duplicate message delivery.

Consumers shall therefore remain idempotent.

Publication success shall not be treated as proof that the worker completed its operation.

A recovery process shall identify committed jobs that have not completed and safely redispatch eligible work.

The transactional outbox shall not be presented as a guarantee of exactly-once execution.

### 10.12 Idempotent Task Execution

Background tasks may be executed more than once because of retries, duplicate messages, worker failures, or recovery operations.

Idempotency ensures repeated execution does not create unintended duplicate effects.

Illustrative example:

    Task:
    Import financial statement A.

    First execution:
    500 validated transactions committed.

    Repeated execution:
    Existing import and transaction identities detected.

    Final financial result:
    The same 500 transactions remain.
    No duplicate financial records are introduced.

Idempotency controls shall include:

- Stable operation identifiers.
- Database uniqueness constraints.
- Provider record identity validation.
- Transactional state transitions.
- Existing result detection.
- Resource version checks.
- Conditional financial updates.
- Duplicate notification prevention.
- Repeatable financial calculations.

Idempotency shall be enforced through persistent application state.

Temporary Redis locks alone shall not guarantee financial correctness.

### 10.13 Task Delivery and Acknowledgment

The background processing architecture shall assume that tasks may be delivered or executed more than once.

Critical tasks shall use appropriate acknowledgment and worker-loss recovery configurations.

Late task acknowledgment shall be evaluated for idempotent operations that require recovery following worker interruption.

Redis broker visibility timeout configuration shall account for permitted task execution duration and recovery requirements.

An excessively short visibility timeout may cause premature task redelivery.

An excessively long timeout may delay recovery after worker failure.

Durable PostgreSQL job records and recovery processes shall complement broker-level delivery mechanisms.

The application shall not claim exactly-once task execution.

### 10.14 Retry and Backoff Strategy

Recoverable background task failures shall use bounded retry policies.

| Failure Type | Retry Policy |
| --- | --- |
| Temporary network failure | Retry with exponential backoff |
| External provider timeout | Bounded retry |
| Provider rate limiting | Respect supported retry guidance |
| Temporary database unavailability | Bounded retry |
| Invalid financial input | Do not automatically retry |
| Invalid authentication | Reject or require reauthentication |
| Revoked financial consent | Stop affected processing |
| Unsupported file format | Reject and notify the user |
| Permanent provider error | Record actionable failure |

Exponential backoff shall progressively increase retry delays.

Jitter shall be included where appropriate to prevent many tasks from retrying simultaneously.

Illustrative retry intervals:

    Initial retry: 5 seconds
    Second retry: 10 seconds
    Third retry: 20 seconds
    Fourth retry: 40 seconds

These values are illustrative rather than mandatory defaults.

Retry policies shall remain specific to the operation and applicable provider restrictions.

AI investigations shall remain subject to the execution budgets defined in Section 9.

### 10.15 Failed Task Management

Tasks that exhaust their retry budgets shall enter an appropriate failed state.

The architecture shall provide:

- Persistent failure records.
- Sanitized error information.
- Failure classification.
- Retry attempt history.
- Operational monitoring.
- Authorized manual recovery where appropriate.
- User-facing failure messages.

A PostgreSQL-backed failed-job registry is proposed for the MVP.

A dedicated dead-letter queue may be introduced when justified by operational requirements.

Failed tasks shall not retry indefinitely.

### 10.16 Worker Concurrency Architecture

AFIP shall support controlled concurrent background execution.

Illustrative worker groups include:

| Worker Group | Responsibilities |
| --- | --- |
| Ingestion Workers | Statement imports and financial normalization |
| Synchronization Workers | Plaid transaction and account synchronization |
| Financial Workers | Reconciliation, anomaly detection, and reward evaluation |
| AI Workers | Agentic financial investigations |
| Maintenance Workers | Notifications, cleanup, recovery, and event dispatch |

The initial deployment may combine several worker groups within a single worker process or deployment.

Independent worker deployments shall be introduced only where workload isolation or resource requirements justify them.

### 10.17 Queue Routing and Workload Isolation

The proposed logical task queues include:

- ingestion
- synchronization
- financial_processing
- investigations
- maintenance

Queue routing shall allow the application to distinguish different workload types.

Long-running AI investigations shall not indefinitely delay short financial synchronization or notification tasks.

Worker allocation shall consider:

- CPU requirements.
- Memory requirements.
- External provider rate limits.
- Database connection capacity.
- Task execution duration.
- User-facing urgency.
- Infrastructure costs.

Logical queue separation alone shall not be considered sufficient workload isolation.

Worker concurrency and queue consumption policies shall be configured appropriately.

### 10.18 Concurrency and Synchronization Controls

Concurrent background operations shall not corrupt financial state.

Required controls include:

- Per-connection synchronization coordination.
- Conditional task claiming.
- Persistent execution leases.
- Worker heartbeat or lease renewal where applicable.
- Stale execution detection.
- Database transaction isolation.
- Resource version validation.
- Unique database constraints.
- Atomic financial state transitions.

For example, two workers shall not independently advance the synchronization cursor of the same Plaid connection.

Redis-based coordination may be used as an optimization.

PostgreSQL-backed consistency controls shall remain responsible for protecting authoritative financial state.

### 10.19 Scheduled Background Processing

Celery Beat shall coordinate recurring application workflows.

Proposed initial schedules include:

| Scheduled Operation | Provisional Frequency |
| --- | --- |
| Plaid catch-up synchronization | Evaluate eligibility every 6 hours |
| Credit health monitoring | Daily and after relevant financial updates |
| Payment reminder evaluation | Daily |
| Promotional deadline evaluation | Daily |
| Outbox event dispatch | Every 10 seconds |
| Stalled job recovery | Every 5 minutes |
| Expired temporary resource cleanup | Daily |

Schedules shall remain configurable.

Only one active scheduler shall manage a given periodic schedule unless a concurrency-safe scheduling mechanism is introduced.

Individual scheduled executions shall remain idempotent.

Payment reminders shall consider the user's configured timezone and notification preferences.

Scheduled synchronization shall not be represented as real-time bank connectivity.

### 10.20 Backpressure and Resource Protection

The background processing architecture shall prevent uncontrolled workload growth.

Proposed controls include:

- Per-user task submission limits.
- Concurrent investigation limits.
- Financial statement size limits.
- Transaction count validation.
- Worker concurrency limits.
- Bounded task execution times.
- Provider-specific rate limits.
- Duplicate request coalescing.
- Queue depth monitoring.
- Controlled task prefetching.

When capacity limits are reached, the application shall communicate appropriate processing delays or temporary unavailability.

Users shall not be permitted to create unlimited expensive AI or financial processing operations.

### 10.21 Caching Architecture

Redis shall provide temporary storage for eligible derived application data.

The proposed caching strategy shall use the cache-aside pattern.

PostgreSQL shall remain the authoritative source of financial records.

Caching shall improve performance without replacing financial verification, authorization, or persistent storage.

### 10.22 Cache-Aside Workflow

```mermaid
flowchart TD
    A["Authenticated API Request"]
    B["Authorization and Ownership Validation"]
    C["Check Redis Cache"]
    D{"Valid Cached Result?"}
    E["Return Cached Result"]
    F["Retrieve Authoritative Data"]
    G["Calculate or Retrieve Financial Summary"]
    H["Populate Cache"]
    I["Return Financial Result"]

    A --> B
    B --> C
    C --> D
    D -->|Yes| E
    D -->|No| F
    F --> G
    G --> H
    H --> I
```

The application shall:

1. Authenticate and authorize the request.
2. Construct a user-scoped cache key.
3. Check for an eligible cached result.
4. Return a valid cached result when available.
5. Retrieve authoritative data when the cache is unavailable or invalid.
6. Populate the cache with an eligible derived result.
7. Return the financial information.

Authorization shall occur before cached financial information is returned.

### 10.23 Cacheable Information

Eligible cached information may include:

- Dashboard financial summaries.
- Spending category totals.
- Financial account summary views.
- Transaction aggregation results.
- Credit utilization summaries.
- Promotional progress summaries.
- Notification counts.
- Non-sensitive application reference data.

The following information shall not be stored in ordinary financial summary caches:

- Banking access tokens.
- Authentication credentials.
- Encryption keys.
- Raw financial statements.
- Unrestricted financial transaction histories.
- Confidential AI prompts.
- Sensitive investigation evidence.

Additional cached information shall require explicit security and performance evaluation.

### 10.24 Cache Key Design

Cache keys shall incorporate appropriate ownership and resource scope.

Illustrative cache keys:

    afip:dashboard:{user_id}:{data_version}:{period}

    afip:credit-health:{user_id}:{data_version}

    afip:rewards:{user_id}:{data_version}

    afip:account-summary:{user_id}:{account_id}:{data_version}

    afip:notifications:{user_id}:{notification_version}

Identifiers shall be generated from trusted application context.

Cache keys shall not contain banking credentials, email addresses, transaction descriptions, or unnecessary personal information.

Cache namespaces shall distinguish development, testing, demonstration, and production environments.

### 10.25 Cache Expiration Policies

Cached information shall use appropriate time-to-live policies.

Provisional cache expiration values include:

| Cached Information | Proposed TTL |
| --- | --- |
| Dashboard summaries | 60 seconds |
| Spending aggregations | 120 seconds |
| Account summary views | 60 seconds |
| Credit health summaries | 60 seconds |
| Promotional progress | 120 seconds |
| Notification counts | 30 seconds |
| Non-sensitive reference data | 24 hours |

These values represent initial engineering assumptions.

Final expiration policies shall be determined through performance and consistency testing.

TTL expiration shall complement rather than replace explicit cache invalidation.

### 10.26 Cache Invalidation

Cached financial results shall be invalidated or versioned when relevant authoritative data changes.

Invalidation events may include:

- Transaction additions.
- Transaction modifications.
- Transaction removals.
- Completed statement imports.
- Account balance changes.
- Reconciliation corrections.
- Credit limit changes.
- Updated promotional terms.
- Reward reevaluation.
- Notification state changes.
- Financial account deletion.
- User account deletion.

The proposed consistency strategy shall use persisted financial data versions and recoverable invalidation events. Derived-result versions shall identify the source generation actually processed; an older derived result shall not be relabeled as current merely because a source generation advanced.

Financial mutations shall update the corresponding data version within the authoritative database transaction.

Cache entries associated with older versions shall no longer be selected for subsequent version-aware requests.

This strategy shall reduce the risk of stale cache entries being recreated by concurrent requests.

Time-to-live expiration shall remove unused historical cache entries.

### 10.27 Financial Data Freshness

The application shall distinguish:

- Cached financial result generation time.
- Last successful AFIP synchronization.
- Available provider-reported financial data freshness.
- Last completed downstream financial calculation.

A recently generated cache entry does not necessarily indicate recently retrieved bank information.

Derived financial results shall communicate appropriate processing or freshness status when downstream calculations have not yet incorporated committed financial changes.

Cached data shall not be presented as a guarantee of current financial institution balances.

### 10.28 Cache Stampede Prevention

A cache stampede occurs when many concurrent requests attempt to regenerate the same expired cached result.

The architecture may use:

- Short-lived regeneration locks.
- Expiration jitter.
- Request coalescing.
- Bounded cache regeneration.
- Controlled database fallback concurrency.

These mechanisms shall be introduced where performance measurements justify them.

Cache regeneration coordination shall not become an authoritative financial consistency mechanism.

### 10.29 Redis Broker and Cache Isolation

The proposed deployment shall distinguish Redis broker and cache responsibilities.

Broker requirements include:

- Appropriate persistence configuration.
- Restricted memory eviction.
- Recoverable task delivery.
- Controlled resource allocation.

Cache requirements include:

- Bounded memory usage.
- Appropriate expiration policies.
- Safe eviction of temporary data.
- User-scoped key namespaces.

Separate Redis instances are preferred where infrastructure permits.

A shared Redis instance may be used during early development.

Separate logical Redis databases alone do not provide independent memory limits, eviction policies, or process-level failure isolation.

If a shared instance is selected, its configuration shall protect task messages from inappropriate cache eviction.

PostgreSQL-backed task recovery shall remain available in either deployment configuration.

### 10.30 Failure Recovery and Graceful Degradation

| Failure | Proposed Handling |
| --- | --- |
| Redis cache unavailable | Retrieve authoritative data from PostgreSQL with controlled fallback |
| Redis broker unavailable | Preserve accepted jobs and outbox events for later dispatch |
| Worker crashes | Recover eligible jobs through redelivery or persistent job recovery |
| Scheduler unavailable | Identify overdue eligible work after recovery |
| PostgreSQL unavailable | Fail securely and avoid acknowledging uncommitted work |
| Outbox publication fails | Retain event and retry |
| Duplicate task delivered | Apply idempotent processing |
| Cache invalidation fails | Use version-aware reads and retry applicable invalidation |
| AI provider unavailable | Preserve independent financial functionality |
| Provider consent revoked | Stop unauthorized processing |

Recovery mechanisms shall preserve financial correctness and resource ownership.

Previously committed financial results shall not be lost solely because Redis becomes unavailable.

### 10.31 Task Security

Background processing shall enforce:

- Trusted job ownership.
- Operation-specific permissions.
- Financial consent validation.
- Account status validation.
- Restricted worker capabilities.
- Private broker access.
- Secure task serialization.
- Sensitive payload minimization.
- Credential isolation.
- Bounded execution.
- Sanitized failure messages.
- Relevant audit logging.

Workers shall retrieve protected information only when required for the authorized task.

Workers shall not trust user identity supplied by unverified task arguments.

Financial consent and deletion states shall be checked before relevant external operations and financial result commits. Revocation or deletion shall atomically advance the relevant authorization or resource generation and invalidate queued and in-flight work. Workers shall condition final commits on the current generation and eligible state within the same database transaction, discarding late results. Already-issued external requests may not be recallable; no further ordinary requests or stale commits may be authorized after local revocation. Restricted provider-revocation work is the explicit exception.

### 10.32 Task Monitoring and User Experience

The frontend shall provide appropriate operation status information.

Examples include:

- Import queued.
- Processing statement.
- Synchronizing financial accounts.
- Evaluating transaction relationships.
- Running financial investigation.
- Waiting for additional information.
- Processing completed.
- Processing failed.

The initial application shall retrieve progress through authenticated status polling.

Polling frequency shall be bounded and adjusted for operation duration.

Progress percentages shall be reported only when the underlying operation provides measurable progress.

Long-running operations without reliable percentage information shall display meaningful execution stages.

### 10.33 Observability Metrics

| Metric | Purpose |
| --- | --- |
| Queue depth | Monitor pending workload |
| Oldest queued job age | Identify processing delays |
| Job execution latency | Evaluate background processing performance |
| Job completion rate | Monitor operational reliability |
| Retry rate | Identify temporary failures |
| Failed task count | Identify persistent processing failures |
| Worker utilization | Evaluate resource capacity |
| Outbox dispatch lag | Monitor downstream event publication |
| Stalled job count | Identify interrupted operations |
| Cache hit ratio | Evaluate caching effectiveness |
| Cache miss ratio | Identify repeated database fallback |
| Cache regeneration latency | Measure summary generation performance |
| Redis memory utilization | Monitor infrastructure capacity |
| Database connection utilization | Prevent connection exhaustion |

Application logs and metrics shall avoid exposing confidential financial information.

High-cardinality personal identifiers shall not be used as unrestricted operational metric labels.

### 10.34 Testing Strategy

Background processing and caching tests shall include:

- Successful task submission.
- Persistent task state transitions.
- Background worker execution.
- Duplicate message delivery.
- Idempotent statement imports.
- Retry and backoff behavior.
- Permanent failure classification.
- Worker interruption and recovery.
- Outbox publication failure.
- Crash after database commit.
- Crash after task publication.
- Recovery of published but unfinished jobs.
- Concurrent Plaid synchronization requests.
- Stale worker execution prevention.
- Scheduled job duplication prevention.
- Task ownership validation.
- Revoked consent handling.
- Task cancellation.
- Cache hit and miss behavior.
- Cache expiration.
- Cache invalidation.
- Concurrent cache regeneration.
- Stale cache version rejection.
- Cross-user cache access prevention.
- Redis broker unavailability.
- Redis cache unavailability.
- Recovery after infrastructure interruption.

Integration tests shall use representative PostgreSQL and Redis environments.

Failure injection shall be used where appropriate to validate recovery mechanisms.

### 10.35 Architecture Decisions and Limitations

AFIP shall use Celery for asynchronous background execution and Redis for task transport and temporary caching.

PostgreSQL shall maintain authoritative financial records, critical job state, and transactional outbox events.

The transactional outbox is selected to reduce the risk of losing required downstream processing following committed financial changes.

Task execution shall tolerate duplicate delivery through idempotent operations and persistent consistency controls.

Cache-aside is selected as the initial caching strategy.

Version-aware cache keys and explicit invalidation shall support financial consistency.

The initial deployment shall prioritize a limited number of worker processes and logical task queues.

Dedicated worker deployments, distributed scheduling, and additional messaging infrastructure shall be introduced only when justified by measured workloads.

The proposed scheduling intervals, cache expiration values, worker concurrency settings, acknowledgment configurations, and retry budgets shall be validated during detailed design and implementation.

### 10.36 Architecture References

- Celery Documentation:
  https://docs.celeryq.dev/en/stable/

- Celery Task Documentation:
  https://docs.celeryq.dev/en/stable/userguide/tasks.html

- Celery Redis Broker Documentation:
  https://docs.celeryq.dev/en/stable/getting-started/backends-and-brokers/redis.html

- Celery Periodic Tasks:
  https://docs.celeryq.dev/en/stable/userguide/periodic-tasks.html

- Redis Cache-Aside:
  https://redis.io/docs/latest/develop/use-cases/cache-aside/

- Redis Eviction Policies:
  https://redis.io/docs/latest/reference/eviction/

- PostgreSQL Documentation:
  https://www.postgresql.org/docs/


## 11. Security Architecture Overview

### 11.1 Overview

AFIP shall implement a defense-in-depth security architecture to protect user identities, financial information, banking credentials, application infrastructure, and AI investigation workflows.

Security controls shall be incorporated throughout the application lifecycle rather than introduced after implementation.

The architecture shall prioritize confidentiality, integrity, availability, privacy, and financial correctness.

Production financial connectivity shall remain disabled until the applicable security and privacy requirements have been satisfied.

### 11.2 Security Objectives

The security architecture shall support:

- Protection of confidential financial information.
- Secure authentication and session management.
- User-level financial data isolation.
- Prevention of unauthorized resource access.
- Protection of external provider credentials.
- Secure financial data ingestion.
- Protection against malicious application inputs.
- Restricted AI and MCP capabilities.
- Financial data integrity.
- Secure infrastructure configuration.
- Security monitoring and incident recovery.
- User-controlled financial consent and deletion.
- Secure software development practices.

### 11.3 Security Architecture Diagram

```mermaid
flowchart TD
    USER["User / Browser"]
    EDGE["HTTPS and Network Protection"]
    UI["Next.js"]
    IDP["Clerk Identity Provider"]
    API["FastAPI Security Boundary"]
    AUTH["Authentication and Authorization"]
    DOMAIN["Financial Domain Services"]
    CONNECTOR["Authorized Plaid Connector"]
    MCP["Restricted Financial MCP Tools"]
    AI["AI Orchestration"]
    DB[("Protected PostgreSQL")]
    REDIS[("Private Redis")]
    KMS["Key and Secret Management"]
    PLAID["Plaid API"]
    GEMINI["Gemini API"]

    USER --> EDGE
    EDGE --> UI
    UI <--> IDP
    UI --> API
    API --> AUTH
    AUTH --> DOMAIN
    DOMAIN --> DB
    DOMAIN --> REDIS
    DOMAIN --> CONNECTOR
    CONNECTOR --> KMS
    CONNECTOR <--> PLAID
    AUTH --> AI
    AI --> MCP
    MCP --> DOMAIN
    AI -->|Minimized authorized context| GEMINI
```

Security boundaries shall exist between public clients, application services, internal processing infrastructure, persistent storage, and external providers.

### 11.4 Security Design Principles

The following principles shall apply:

- Defense in depth.
- Least-privilege access.
- Deny access by default.
- Secure configuration by default.
- Data minimization.
- Explicit trust boundaries.
- Separation of responsibilities.
- Verification before execution.
- Restricted external communication.
- Secure failure handling.
- Continuous security validation.

Internal network access shall not automatically establish authorization.

### 11.5 Financial Data Classification

AFIP shall classify information according to its sensitivity.

| Classification | Examples | Protection Requirements |
| --- | --- | --- |
| Public | Landing page, synthetic demonstration records | Standard application security |
| Internal | Architecture metadata, operational configuration | Restricted application or developer access |
| Confidential | Transactions, balances, financial investigations, credit score history, user profiles | Encryption, ownership validation, restricted access |
| Highly Restricted | Plaid access tokens, provider secrets, encryption keys, authentication credentials | Dedicated credential protection and tightly restricted access |

Security controls shall reflect the sensitivity and intended use of each information category.

Financial information shall not become public merely because it has been transformed into summaries or AI-generated explanations.

### 11.6 Trust Boundaries

AFIP shall establish explicit trust boundaries between:

1. Public browsers and application services.
2. Authenticated users and protected financial resources.
3. FastAPI and background processing infrastructure.
4. Application services and persistent storage.
5. Financial connectors and external banking providers.
6. AI agents and authorized financial tools.
7. Application infrastructure and external AI providers.
8. Development, testing, demonstration, and production environments.

All protected operations crossing these boundaries shall undergo appropriate identity, authorization, input, and communication validation.

### 11.7 Encryption in Transit

Production application communication shall use HTTPS and TLS.

Protected communication shall include:

- Browser-to-frontend communication.
- Frontend-to-backend API requests.
- Authentication provider communication.
- Plaid API requests.
- Gemini API requests.
- Internal service communication where applicable.
- Database connections.
- Redis connections where supported.
- External webhook delivery.

TLS certificate verification shall remain enabled.

TLS 1.2 or newer shall be required for production communication, with TLS 1.3 preferred where supported.

Local development exceptions shall remain isolated from production configuration.

### 11.8 Encryption at Rest

Persistent financial information shall be protected through appropriate storage-level encryption.

Protected storage shall include:

- PostgreSQL database storage.
- Database backups.
- Financial investigation checkpoints.
- Temporary financial statement storage.
- Relevant persistent application volumes.
- Sensitive stored configuration.

Highly restricted financial provider credentials shall receive additional application-level authenticated encryption.

Storage-level encryption alone shall not be considered sufficient protection for banking access tokens.

### 11.9 Banking Access Token Encryption

Plaid access tokens shall be encrypted before persistent storage.

The proposed application-level encryption algorithm is AES-256-GCM.

AES-GCM shall provide confidentiality and integrity protection for encrypted credentials.

The implementation shall use an established cryptographic library or managed cryptographic service.

Custom encryption algorithms shall not be implemented.

Illustrative encrypted credential attributes include:

| Attribute | Purpose |
| --- | --- |
| encrypted_token | Encrypted Plaid access token |
| nonce | Unique encryption nonce |
| authentication_tag | Ciphertext integrity verification |
| key_version | Encryption key identification |
| algorithm_version | Cryptographic configuration identification |
| connection_id | Associated authorized financial connection |
| created_at | Credential creation timestamp |

The selected library may combine ciphertext and authentication tag into a single representation.

Encryption nonces shall not be reused with the same encryption key.

Associated authenticated data shall bind encrypted credentials to the intended financial connection and application environment where appropriate.

### 11.10 Banking Credential Access Boundary

```mermaid
flowchart TD
    PLAID["Plaid Access Token"]
    ENC["Authenticated Encryption"]
    KEY["Protected Key Management"]
    DB[("Encrypted Credential Storage")]
    CONNECTOR["Authorized Financial Connector"]
    API["Plaid API"]

    PLAID --> ENC
    KEY --> ENC
    ENC --> DB
    DB --> CONNECTOR
    KEY --> CONNECTOR
    CONNECTOR --> API
```

Only authorized connector operations shall decrypt banking access tokens. The language model and model-controlled tools shall never receive credentials. In the modular monolith, code-level separation is not equivalent to process isolation; production release shall validate scoped service/database roles and key access, with stronger connector process isolation if required.

Plaintext access tokens shall exist only for the duration required to complete authorized provider operations.

Banking access tokens shall not be included in:

- Frontend responses.
- Browser storage.
- Redis cache entries.
- Background task messages.
- Application logs.
- Error messages.
- AI prompts.
- MCP tool responses.
- Analytics events.
- Source code repositories.

Encrypted credential storage shall not be presented as protection against every form of application compromise.

### 11.11 Encryption Key Management

Encryption keys shall remain separate from encrypted financial provider credentials.

The key management architecture shall support:

- Cryptographically secure key generation.
- Restricted key access.
- Key version identification.
- Encryption key rotation.
- Emergency key replacement.
- Auditable key usage.
- Secure key retirement.
- Recovery of authorized encrypted records.

A managed Key Management Service is preferred for production financial connectivity.

Envelope encryption shall be evaluated for production credential protection.

An authorized local development key or protected hosting secret may be used for Sandbox testing.

Local development key storage shall not automatically be considered sufficient for production use.

The final key management provider shall be selected during deployment and detailed security design.

### 11.12 Secret Management

Protected application secrets may include:

- Plaid API credentials.
- Gemini API credentials.
- Clerk backend credentials.
- Database credentials.
- Redis authentication credentials.
- Encryption keys.
- Webhook verification secrets.
- Internal service authentication credentials.

Secrets shall be supplied through approved server-side secret management mechanisms.

The application shall maintain separate credentials for development, testing, demonstration, and production.

The repository may include an .env.example file containing configuration names and non-sensitive placeholders.

Actual secret values shall never be committed to version control.

Secrets shall not be exposed through public frontend environment variables.

Build artifacts and Docker images shall not contain embedded production secrets.

Any exposed credential shall be treated as compromised and rotated or revoked.

### 11.13 Authentication Security

The authentication architecture defined in Section 6 shall use Clerk as the proposed managed identity provider.

Security controls shall include:

- Verified identity establishment.
- Secure session handling.
- Signed JWT verification.
- Trusted issuer validation.
- Token expiration enforcement.
- Authorized frontend origin validation.
- Audience validation where configured.
- Disabled account enforcement.
- Session revocation handling.
- Secure account recovery.
- Sensitive-operation reauthentication where appropriate.

AFIP shall not implement custom password storage while managed authentication is used.

Multi-factor authentication requirements shall be evaluated before enabling production financial connectivity.

### 11.14 Resource-Level Authorization

Every protected financial resource shall be associated with a trusted application ownership scope.

Protected queries shall include ownership constraints established through authenticated server-side context.

Client-provided resource identifiers shall not independently establish permission.

Authorization shall apply to:

- REST API requests.
- Financial repository operations.
- Background jobs.
- MCP tool execution.
- Investigation checkpoint retrieval.
- Cached financial summaries.
- Financial data exports.
- Financial consent and deletion operations.

UUIDs and other unpredictable identifiers shall not replace resource ownership validation.

### 11.15 Database Security

PostgreSQL shall operate within a restricted application infrastructure boundary.

The database security architecture shall include:

- Private network access where available.
- Encrypted connections.
- Restricted database credentials.
- Separate application and migration permissions.
- Parameterized database queries.
- Appropriate database constraints.
- Transactional financial updates.
- User-scoped repository operations.
- Encrypted backups.
- Restricted administrative access.

Application database roles shall not receive unnecessary administrative or schema-management privileges.

PostgreSQL Row-Level Security shall be evaluated as an additional defense-in-depth control.

Application-level ownership enforcement shall remain mandatory regardless of the selected database policies.

### 11.16 API Security

FastAPI shall provide the primary application security entry point.

API security controls shall include:

- Authentication and authorization.
- Request schema validation.
- Response schema validation.
- Explicit resource ownership checks.
- Request size limits.
- Pagination limits.
- Rate limiting.
- Explicit CORS configuration.
- Appropriate CSRF protection.
- Security headers.
- Sanitized error responses.
- Controlled external API communication.

The API shall not expose unnecessary database attributes or internal application configuration.

Unexpected or unsupported request fields shall be handled through documented validation policies.

The OWASP API Security Top 10 shall provide a reference framework for API threat evaluation.

### 11.17 Frontend Security

The Next.js frontend shall implement appropriate browser security controls.

These shall include:

- Secure authentication integration.
- Protected application routes.
- Context-appropriate output encoding.
- Content Security Policy.
- Clickjacking protection.
- Secure browser session handling.
- Restricted third-party scripts.
- Safe rendering of AI-generated content.
- Prevention of sensitive information in URLs.
- Prevention of unintended financial data caching.

Content Security Policy shall accommodate only the required trusted authentication, Plaid Link, and application origins.

Sensitive financial API responses shall use appropriate private or no-store caching directives.

Personalized financial content shall not enter shared CDN caches.

Untrusted HTML and AI-generated content shall not be rendered without appropriate sanitization.

### 11.18 Financial Statement Upload Security

Financial statement uploads shall be treated as untrusted input.

Initial supported statement formats shall include CSV and OFX.

The upload architecture shall enforce:

- Authenticated upload requests.
- File size and transaction count limits.
- File content and format validation.
- Safe generated temporary filenames.
- Restricted temporary storage.
- Parser execution limits.
- Malformed record handling.
- Safe temporary resource cleanup.
- Resource ownership validation.

XML-based OFX parsing shall disable unsafe external entity resolution and unnecessary network access.

Uploaded filenames shall not be trusted as filesystem paths.

Raw financial statements shall not be publicly accessible.

If CSV exports are introduced, spreadsheet formula injection shall be addressed when producing exported data.

Public demonstration environments shall reject real financial statement uploads.

### 11.19 Financial Connector Security

The Plaid connector shall operate within a restricted server-side boundary.

Security requirements include:

- Authorized account-linking requests.
- Secure public-token exchange.
- Encrypted access-token storage.
- Minimal financial product permissions.
- Financial consent validation.
- Provider request validation.
- Restricted credential decryption.
- Provider response validation.
- Bounded retries.
- Secure connection revocation.

The connector shall not expose payment initiation or money movement capabilities.

AFIP shall not request or store:

- Banking passwords.
- Credit card PINs.
- CVV values.
- Bank authentication codes.
- Full payment card numbers.

Provider-issued account identifiers and masked account details shall be used where appropriate.

### 11.20 Webhook Security

External webhook requests shall be authenticated using provider-supported verification mechanisms.

The security architecture shall support:

- Signature verification.
- Trusted verification key retrieval.
- Request body integrity verification.
- Freshness validation.
- Replay-safe event processing.
- Trusted resource association.
- Request size limitations.
- Idempotent event handling.

Invalid webhook requests shall not trigger financial processing.

Webhook content shall not independently establish user ownership or grant new financial permissions.

Detailed Plaid webhook handling shall follow Section 7.

### 11.21 Background Processing Security

Background workers shall execute only approved application tasks.

The security architecture shall enforce:

- Trusted task identification.
- Persistent job ownership.
- Operation-specific permissions.
- Restricted task payloads.
- Consent validation.
- Controlled worker concurrency.
- Secure serialization.
- Stale execution rejection.
- Restricted credential access.
- Sensitive information redaction.

Tasks associated with revoked consent, disabled accounts, or deletion operations shall be blocked from unauthorized financial processing.

Job identifiers alone shall not establish permission to access job results.

### 11.22 Redis Security

Redis shall remain inaccessible to unauthorized public clients.

Redis security controls shall include:

- Private network connectivity.
- Appropriate authentication and access control.
- Encrypted connections where supported.
- Restricted administrative commands.
- Environment-specific configuration.
- Scoped financial cache keys.
- Bounded memory consumption.
- Sensitive data minimization.

Redis shall not contain plaintext banking access tokens or application encryption keys.

Broker and cache configuration shall follow the isolation requirements defined in Section 10.

### 11.23 AI and MCP Security

AI workflows shall operate within application-enforced security boundaries.

Required controls include:

- Approved agent capabilities.
- Restricted MCP tool discovery.
- Tool allowlists.
- Trusted execution context.
- Resource ownership validation.
- Structured argument validation.
- Financial evidence minimization.
- Prompt-injection resistance.
- Execution budget enforcement.
- Deterministic financial verification.
- Controlled model-provider communication.

The AI model shall not be trusted to enforce authorization.

Financial MCP tools shall remain read-only with respect to authoritative financial records.

Unauthorized financial actions shall be prevented by application infrastructure regardless of the language model's instructions or output.

### 11.24 External AI Provider Privacy

Financial evidence shall be minimized before being transmitted to external AI providers.

The application shall avoid transmitting unnecessary:

- Personal names.
- Email addresses.
- Full account identifiers.
- Authentication information.
- Banking access tokens.
- Complete financial statements.
- Unrelated financial transactions.
- Confidential provider credentials.

The initial development and public demonstration environments shall use synthetic financial evidence for external AI requests.

Unpaid Gemini services shall not receive sensitive, confidential, or personal information.

Public demo AI inputs shall be restricted to approved synthetic scenarios or another validated input mechanism that prevents transmission of private information.

Before processing real financial information through an external AI provider, AFIP shall evaluate:

- Provider data-processing terms.
- Model training and data usage policies.
- Prompt and response retention.
- Data residency requirements.
- Applicable provider agreements.
- User disclosures and consent.
- Secure deployment configuration.

The application shall retain independent non-AI financial functionality if external AI processing is unavailable or unauthorized.

### 11.25 Threat Modeling

AFIP shall use threat modeling to identify potential security risks and corresponding architectural controls.

STRIDE shall be the proposed threat-modeling framework.

| Threat Category | AFIP Example | Proposed Protection |
| --- | --- | --- |
| Spoofing | Impersonating another user | Managed authentication and token verification |
| Tampering | Modifying financial records without authorization | Authorization, validation, transactions, audit records |
| Repudiation | Disputing a sensitive account operation | Traceable security and application events |
| Information Disclosure | Accessing another user's transactions | Resource-level authorization and encryption |
| Denial of Service | Excessive imports or AI investigations | Rate limits, bounded queues, execution budgets |
| Elevation of Privilege | Obtaining administrative or connector permissions | Least privilege and restricted service capabilities |

Detailed threat models shall identify protected assets, attack surfaces, trust boundaries, security controls, and residual risks.

### 11.26 Application Threat and Control Matrix

| Security Threat | Proposed Control |
| --- | --- |
| Broken object-level authorization | User-scoped queries and ownership validation |
| SQL injection | Parameterized queries and validated inputs |
| Cross-site scripting | Output encoding and safe content rendering |
| Cross-site request forgery | Applicable anti-CSRF controls and secure sessions |
| Server-side request forgery | Restricted outbound destinations and URL validation |
| Credential exposure | Secret management and application-level encryption |
| Malicious file uploads | File validation and restricted parsing |
| Webhook forgery | Cryptographic signature verification |
| Replayed financial operations | Persistent idempotency controls |
| Prompt injection | Restricted tools and trusted execution policies |
| Cross-user cache leakage | Ownership-scoped cache keys |
| Stale worker execution | Execution versions and persistent consistency controls |
| Resource exhaustion | Rate limits, queue limits, and execution budgets |
| Dependency compromise | Dependency scanning and controlled software updates |
| Data leakage through logs | Structured logging and sensitive data redaction |

Security controls shall be validated through automated tests and controlled security assessments.

### 11.27 Rate Limiting and Abuse Prevention

The application shall apply appropriate usage limits to sensitive and resource-intensive operations.

Protected operations shall include:

- Account-linking requests.
- Manual financial synchronization.
- Statement uploads.
- Financial investigation requests.
- Expensive financial simulations.
- Authentication-related application endpoints.
- Public demonstration requests.

Rate limits shall consider authenticated user identity, endpoint purpose, deployment capacity, and appropriate network identifiers.

Public demo operations shall use stricter execution and spending limits where required.

Rate limiting shall complement authorization rather than replace it.

Exact thresholds shall be finalized after workload testing.

### 11.28 Audit Logging

AFIP shall record appropriate security-sensitive application events.

Illustrative audit events include:

- Account creation.
- Authentication-related security events.
- Financial account linking.
- Financial connection revocation.
- Financial statement imports.
- Reconciliation corrections.
- Sensitive profile changes.
- Financial data export where supported.
- Financial data deletion requests.
- Unauthorized resource access attempts.
- Encryption key administration.
- Significant administrative operations.

Audit records may contain:

- Event identifier.
- Event type.
- Authorized actor reference.
- Resource reference.
- Operation result.
- Timestamp.
- Correlation identifier.

Audit records shall exclude plaintext credentials and unnecessary confidential financial information.

Audit records shall be protected against unauthorized modification and deletion.

### 11.29 Data Minimization and Privacy

AFIP shall collect and retain only information required for documented financial capabilities.

The application shall avoid unnecessary collection of personal and financial identifiers.

Users shall receive appropriate information about:

- Financial data collected.
- Purpose of financial processing.
- External banking integrations.
- AI provider involvement.
- Financial synchronization.
- Notification preferences.
- Consent management.
- Financial data retention.
- Account and data deletion.

Production privacy disclosures shall accurately reflect implemented application behavior.

Financial information shall not be used for unrelated purposes without appropriate authorization.

### 11.30 Data Retention Architecture

The application shall define retention policies for:

- Normalized financial records.
- Financial source references.
- Temporary uploaded documents.
- Investigation reports.
- Conversation history.
- LangGraph checkpoints.
- Security audit records.
- Background task metadata.
- Financial cache entries.
- Database backups.

Temporary financial documents shall be removed after successful processing or expiration unless explicitly required for a documented purpose.

Financial records shall remain subject to user consent, provider restrictions, deletion requests, and applicable retention obligations.

Exact retention periods shall be finalized in the dedicated Security Architecture document.

### 11.31 Consent Revocation and Data Deletion

AFIP shall distinguish financial connection disconnection, provider consent revocation, financial data deletion, and complete account deletion.

The deletion architecture shall address:

- Immediate restriction of ordinary financial access.
- Prevention of unauthorized background processing.
- Provider-side revocation.
- Encrypted credential removal.
- Financial record deletion.
- Source provenance evaluation.
- Derived financial record recalculation.
- Investigation and checkpoint cleanup.
- Cache invalidation.
- Temporary file removal.
- Applicable backup retention.
- External identity account deletion where requested.

Deletion shall remain recoverable and traceable until the required cleanup operations have completed.

Restored database backups shall not silently reactivate deleted accounts or revoked financial connections. A protected deletion and revocation ledger, recoverable independently of the restored database snapshot, shall be reapplied before reopening affected resources or resuming synchronization. If the ledger cannot be reconciled, affected access shall remain disabled. Retention and privacy controls for this minimal ledger shall be defined in detailed security design.

External AI provider retention shall be considered separately from application-controlled storage.

### 11.32 Environment Isolation

AFIP shall maintain distinct application environments.

| Environment | Permitted Data |
| --- | --- |
| Local Development | Synthetic and authorized Sandbox data |
| Automated Testing | Controlled test fixtures |
| Staging | Synthetic and authorized Sandbox data |
| Public Demo | Isolated synthetic financial records |
| Production | Real financial data only after explicit release approval |

Environment isolation shall include:

- Separate databases.
- Separate provider credentials.
- Separate Redis configuration.
- Separate authentication environments.
- Separate encryption keys.
- Separate deployment configuration.

Production financial records shall not be copied into ordinary development or automated testing environments.

### 11.33 Secure Software Development

Security shall be integrated into the development workflow.

Proposed development controls include:

- Git-based version control.
- Automated security tests.
- Dependency vulnerability scanning.
- Secret scanning.
- Static application security testing.
- Container image scanning.
- Controlled dependency upgrades.
- Review of security-sensitive code.
- Restricted CI/CD permissions.
- Secure deployment configuration.

Candidate security tools include:

| Tool | Purpose |
| --- | --- |
| Bandit | Python security-oriented static analysis |
| pip-audit | Python dependency vulnerability auditing |
| npm audit | JavaScript dependency vulnerability auditing |
| Gitleaks | Repository secret scanning |
| Trivy | Container and dependency scanning |
| OWASP ZAP | Controlled application security testing |

Tools shall be selected according to validated application requirements.

Security scanning shall supplement rather than replace code review and authorization testing.

AI-generated code shall undergo the same security validation as manually written code.

Real banking credentials, production secrets, and confidential financial datasets shall not be submitted to development AI assistants.

### 11.34 Security Monitoring and Incident Response

The application shall monitor appropriate security-related conditions, including:

- Repeated authentication failures.
- Unauthorized financial resource requests.
- Invalid webhook requests.
- Excessive background task submission.
- Unauthorized MCP tool invocations.
- Abnormal financial connector activity.
- Unexpected configuration changes.
- Dependency vulnerability findings.
- Credential exposure indicators.

The proposed incident response lifecycle shall include:

1. Detect and assess the incident.
2. Restrict affected access.
3. Contain compromised components.
4. Rotate or revoke affected credentials.
5. Preserve appropriate investigation evidence.
6. Resolve the underlying vulnerability.
7. Recover authorized application functionality.
8. Document findings and corrective actions.
9. Complete required notifications where applicable.

Detailed incident response procedures shall be established before production financial connectivity is enabled.

### 11.35 Backup and Recovery Security

Database backups shall be encrypted and accessible only through authorized recovery operations.

The backup architecture shall address:

- Automated backup availability.
- Restricted backup access.
- Encryption key availability.
- Documented retention periods.
- Periodic recovery testing.
- Protection against accidental deletion.
- Recovery of committed financial records.
- Preservation of account deletion and consent revocation requirements.

Backup and recovery objectives shall be finalized in the deployment and scalability sections.

### 11.36 Security Testing Strategy

Security validation shall include:

- Missing and invalid JWT rejection.
- Expired session rejection.
- Incorrect issuer rejection.
- Cross-user financial access prevention.
- Unauthorized financial record modification prevention.
- SQL injection resistance.
- Malicious file handling.
- Unsafe XML parser behavior prevention.
- Invalid webhook rejection.
- Duplicate webhook processing.
- Banking token encryption verification.
- Ciphertext tampering rejection.
- Secret exposure prevention.
- Redis access restrictions.
- Cross-user cache isolation.
- Unauthorized background job access rejection.
- Prompt-injection resistance.
- Unauthorized MCP tool invocation rejection.
- Financial consent revocation enforcement.
- Account deletion verification.
- Financial backup recovery.
- Public demonstration isolation.

Security findings shall be tracked until resolved or explicitly assessed as acceptable residual risks.

Tests involving financial information shall use controlled synthetic or approved Sandbox data.

### 11.37 Production Security Release Gates

Real financial connectivity shall not be enabled until the following requirements have been evaluated and satisfied:

- Required Plaid production access and applicable agreements.
- Verified authentication and authorization controls.
- Production-grade credential and key management.
- Financial data encryption.
- Financial consent management.
- Cross-user security testing.
- External AI provider privacy evaluation.
- Secure deployment configuration.
- Data retention and deletion policies.
- Backup and recovery validation.
- Incident response procedures.
- Applicable privacy and regulatory requirements.
- Resolution of critical and high-risk security findings.

A successful Sandbox demonstration shall not establish production security readiness.

### 11.38 Architecture Decisions and Limitations

AFIP shall use defense in depth, managed authentication, resource-level authorization, authenticated credential encryption, restricted financial connectors, and controlled AI tool access.

AES-256-GCM is proposed for application-level protection of banking access tokens.

Managed key management is preferred for production deployment.

STRIDE and OWASP API security guidance shall support threat modeling and security validation.

PostgreSQL Row-Level Security and additional infrastructure security controls shall be evaluated during detailed security design.

AFIP shall not claim SOC 2, PCI DSS, ISO 27001, or other formal security certifications without independently established compliance.

The security architecture defined in this document represents proposed engineering controls rather than implemented or independently audited security guarantees.

### 11.39 Architecture References

- OWASP API Security Project:
  https://owasp.org/www-project-api-security/

- OWASP Cryptographic Storage Cheat Sheet:
  https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html

- OWASP Secrets Management Cheat Sheet:
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html

- OWASP Key Management Cheat Sheet:
  https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html

- Plaid API Documentation:
  https://plaid.com/docs/api/

- Plaid Launch Checklist:
  https://plaid.com/docs/launch-checklist/

- Gemini API Terms of Service:
  https://ai.google.dev/gemini-api/terms

- Clerk Documentation:
  https://clerk.com/docs


## 12. Deployment Architecture

### 12.1 Overview

AFIP shall adopt a containerized deployment architecture supporting local development, automated testing, public demonstration, hosted MVP operation, and future production financial connectivity.

The deployment architecture shall prioritize:

- Infrastructure affordability.
- Reproducible application environments.
- Secure configuration.
- Persistent financial data storage.
- Independent background processing.
- Automated testing and deployment.
- Operational monitoring.
- Recoverable application failures.
- Future infrastructure scalability.

The application shall remain portable across supported hosting providers.

### 12.2 Deployment Technology Stack

| Technology | Responsibility |
| --- | --- |
| Docker | Application containerization |
| Docker Compose | Local multi-component orchestration |
| Vercel | Proposed Next.js frontend hosting |
| Render | Proposed backend and background worker hosting |
| PostgreSQL | Persistent financial database |
| Redis / Valkey | Task broker and temporary caching |
| GitHub Actions | Continuous integration and deployment |
| GitHub | Source code and infrastructure version control |
| OpenTelemetry | Application instrumentation |
| Prometheus | Operational metrics where justified |
| Managed KMS | Production encryption key management |

Hosting provider selections shall remain conditional on technical compatibility, security requirements, resource capacity, and deployment costs.

### 12.3 Environment Strategy

AFIP shall maintain separate application environments.

| Environment | Purpose | Permitted Data |
| --- | --- | --- |
| Local Development | Feature implementation and debugging | Synthetic and authorized Sandbox data |
| Automated Testing | Repeatable automated validation | Controlled test fixtures |
| Staging | Integration and pre-release validation | Synthetic and authorized Sandbox data |
| Public Demo | Portfolio demonstration | Isolated synthetic financial records |
| Production | Future approved consumer deployment | Authorized real financial records |

Each environment shall maintain independent configuration and appropriate data isolation.

Production credentials and financial records shall not be reused in development or public demonstration environments.

### 12.4 Local Development Architecture

Docker Compose shall coordinate the local application infrastructure.

```mermaid
flowchart TD
    DEV["Developer / Browser"]
    UI["Next.js Container"]
    API["FastAPI Container"]
    DB[("PostgreSQL Container")]
    REDIS[("Redis Container")]
    WORKER["Celery Worker Container"]
    BEAT["Celery Beat Container"]

    DEV --> UI
    UI --> API
    API --> DB
    API --> REDIS
    BEAT --> REDIS
    REDIS --> WORKER
    WORKER --> DB
```

The local environment shall allow the developer to execute and validate the complete application without requiring paid cloud infrastructure.

External integrations shall use appropriate development credentials and Sandbox environments.

### 12.5 Docker Container Architecture

The following application containers are proposed:

| Container | Responsibility |
| --- | --- |
| afip-frontend | Next.js frontend |
| afip-backend | FastAPI application |
| afip-worker | Celery background task execution |
| afip-scheduler | Celery Beat periodic scheduling |
| afip-postgres | Local PostgreSQL database |
| afip-redis | Local Redis infrastructure |

An additional Redis cache container may be introduced to isolate broker and caching responsibilities.

An optional monitoring container may be introduced when observability requirements justify it.

The backend, worker, and scheduler shall reuse a common backend image with different execution commands.

The Financial MCP server shall initially operate within the private application execution architecture.

A separate MCP container shall be introduced only if required by the selected transport and security design.

### 12.6 Docker Image Design

Application Docker images shall follow secure and reproducible build practices.

The proposed practices include:

- Appropriate official base images.
- Version-controlled dependency manifests.
- Reproducible dependency installation.
- Multi-stage builds where beneficial.
- Restricted container privileges.
- Non-root application execution where supported.
- Minimal production runtime dependencies.
- Exclusion of development secrets.
- Appropriate health checks.
- Graceful process termination.
- Automated image vulnerability scanning.

Docker images shall not contain environment-specific financial credentials.

Runtime configuration shall be supplied through approved environment and secret-management mechanisms.

### 12.7 Local Port Configuration

The proposed local development ports are:

| Component | Port | Exposure |
| --- | --- | --- |
| Next.js | 3000 | Local browser |
| FastAPI | 9000 | Local application API |
| PostgreSQL | 5432 | Private container network by default |
| Redis | 6379 | Private container network |
| Financial MCP | 9001 | Optional internal HTTP transport |
| Prometheus | 9090 | Optional local monitoring |

Illustrative local application URLs:

    Frontend:
    http://localhost:3000

    Backend:
    http://localhost:9000

    API Documentation:
    http://localhost:9000/docs

    OpenAPI Specification:
    http://localhost:9000/openapi.json

PostgreSQL may optionally expose a localhost-only port for authorized developer tools such as DBeaver.

The MCP port shall only be required if an internal HTTP transport is selected.

Cloud deployments shall use hosting-provider-assigned port configuration where required.

### 12.8 Persistent Local Storage

Docker Compose shall use persistent volumes for appropriate stateful components.

Persistent storage may include:

- PostgreSQL database records.
- Redis broker persistence where configured.
- Development-only operational resources.

Application containers shall be replaceable without losing authoritative financial records.

Temporary application files shall not be treated as permanent financial storage.

Sensitive local storage shall remain restricted to authorized development environments.

### 12.9 Cloud Deployment Architecture

The proposed hosted MVP shall use Vercel and Render.

```mermaid
flowchart TD
    USER["User Browser"]
    UI["Vercel / Next.js"]
    API["Render / FastAPI"]
    WORKER["Render / Celery Worker"]
    BEAT["Render / Celery Beat"]
    DB[("Managed PostgreSQL")]
    BROKER[("Redis-Compatible Broker")]
    CACHE[("Temporary Cache")]
    CLERK["Clerk"]
    PLAID["Plaid Sandbox"]
    GEMINI["Gemini"]

    USER --> UI
    UI <--> CLERK
    UI -->|HTTPS| API
    UI <--> PLAID

    API --> DB
    API --> BROKER
    API --> CACHE
    BEAT --> DB
    BEAT --> BROKER
    BROKER --> WORKER
    WORKER --> DB
    WORKER --> CACHE

    API --> CLERK
    API <--> PLAID
    PLAID -->|Verified webhooks| API
    WORKER <--> PLAID
    WORKER <--> GEMINI
```

The broker and cache shown in the architecture represent logical responsibilities.

The initial deployment may use shared infrastructure with appropriate isolation and resource protection.

Separate datastore instances shall be preferred when reliability, security, or workload requirements justify them.

### 12.10 Frontend Deployment

The Next.js application shall initially target Vercel.

Frontend deployment shall support:

- Public landing page.
- Authentication interfaces.
- Protected application routes.
- Financial onboarding.
- Interactive financial dashboards.
- Public demonstration access.
- Financial investigation interfaces.
- Responsive user experiences.
- Environment-specific API configuration.
- HTTPS communication.

The frontend shall not contain banking access tokens, backend secrets, or database credentials.

Personalized financial responses shall not be stored in shared public caches.

The Vercel Hobby plan may be used for the non-commercial portfolio demonstration, subject to its terms and usage limits.

Commercial deployment shall require an appropriate hosting plan.

### 12.11 Backend Deployment

FastAPI shall initially target a Render web service.

The backend shall provide:

- Versioned REST APIs.
- Authentication and authorization enforcement.
- Financial workflow coordination.
- Provider integration endpoints.
- Verified webhook endpoints.
- Background job initialization.
- Health and readiness endpoints.

The backend shall be packaged using Docker.

The deployed API process shall bind to the hosting provider's assigned network port.

Backend application instances shall remain stateless with respect to authoritative financial records.

Persistent financial and processing state shall remain within PostgreSQL and approved supporting infrastructure.

### 12.12 Background Worker Deployment

Celery workers shall initially target Render background worker services.

The worker deployment shall:

- Reuse the backend Docker image.
- Execute authorized task queues.
- Retrieve persistent job state.
- Apply controlled concurrency.
- Enforce execution limits.
- Recover eligible interrupted jobs.
- Support graceful worker shutdown.
- Record operational execution metrics.

The initial hosted deployment shall prioritize a limited number of worker instances.

Independent AI, ingestion, and financial processing workers shall be introduced when workload measurements justify separation.

The proposed Render background worker configuration assumes paid compute. Current provider pricing and plan restrictions shall be revalidated before deployment.

The local development environment shall remain the primary no-cost environment for validating the complete background processing architecture.

### 12.13 Scheduler Deployment

Celery Beat shall coordinate scheduled financial operations.

The proposed hosted MVP shall use a dedicated scheduler process.

Scheduled responsibilities shall include:

- Financial synchronization eligibility checks.
- Credit health monitoring.
- Payment reminder evaluation.
- Promotional deadline evaluation.
- Outbox dispatch.
- Stalled job recovery.
- Temporary resource cleanup.

Only one active scheduler shall manage the same periodic schedule unless a concurrency-safe scheduling mechanism is implemented.

The scheduler shall not directly perform long-running financial calculations.

Scheduled tasks shall remain recoverable and idempotent.

### 12.14 Database Deployment

PostgreSQL shall serve as the authoritative persistent database.

The proposed hosted MVP shall use managed Render PostgreSQL.

The database deployment shall support:

- Persistent financial record storage.
- Transactional financial updates.
- Database constraints and indexing.
- Restricted database roles.
- Encrypted connections.
- Automated backups where supported.
- Controlled database migrations.
- Connection pooling.
- Authorized recovery operations.

Render's free PostgreSQL offering is not selected for persistent hosted MVP operation because it expires after 30 days and does not provide managed backups.

Alternative managed PostgreSQL providers may be evaluated before deployment.

### 12.15 Redis-Compatible Infrastructure Deployment

The proposed hosted task broker shall use Render Key Value.

New Render Key Value instances use Valkey, a Redis-compatible datastore.

The application shall validate compatibility with the selected Celery and Redis client versions.

The broker configuration shall prioritize:

- Private infrastructure access.
- Restricted authentication.
- Appropriate persistence.
- Protection against message eviction.
- Controlled memory utilization.
- Recoverable background job execution.

Temporary financial caching shall follow the cache consistency and isolation requirements defined in Section 10.

A shared broker and cache instance shall use a configuration that prevents inappropriate task-message eviction.

Separate broker and cache instances shall be considered for higher workloads.

Free in-memory Key Value instances shall not be treated as durable task infrastructure.

### 12.16 Financial Statement Storage

Uploaded financial statements may require temporary storage before asynchronous processing.

The frontend, backend, and background workers shall not assume access to a shared local filesystem.

The proposed small-scale MVP shall evaluate bounded, access-controlled temporary upload storage backed by PostgreSQL.

Larger workloads may use private object storage.

Temporary statement storage shall support:

- Authorized resource access.
- File size limits.
- Encryption.
- Temporary resource identifiers.
- Worker access.
- Expiration and cleanup.
- Financial data deletion.

Raw uploaded documents shall not be publicly accessible.

Temporary application container filesystems shall not serve as the sole storage mechanism for accepted asynchronous import jobs.

The final storage mechanism shall be selected during detailed design.

### 12.17 Network Architecture

The deployment architecture shall expose only required public application endpoints.

Publicly accessible components may include:

- Next.js frontend.
- FastAPI application endpoints.
- Verified external webhook endpoints.

Restricted infrastructure shall include:

- PostgreSQL.
- Redis-compatible datastores.
- Celery workers.
- Celery scheduler.
- Financial MCP services.
- Internal monitoring interfaces.
- Encryption key management.

The backend and supporting Render services should operate within the same region and appropriate private infrastructure network.

Network isolation shall complement application authentication and authorization.

External provider communication shall use approved secure endpoints.

### 12.18 Domain and Endpoint Configuration

Illustrative hosted endpoints include:

    Frontend:
    https://afip.vercel.app

    Backend:
    https://afip-api.onrender.com

    Versioned API:
    https://afip-api.onrender.com/api/v1

    Plaid Webhook:
    https://afip-api.onrender.com/api/v1/webhooks/plaid

These URLs represent proposed naming conventions rather than registered or currently deployed resources.

Actual domains shall be selected based on availability.

Production deployments may use a dedicated custom domain.

### 12.19 Configuration Management

Application configuration shall be maintained through environment-specific settings.

Illustrative configuration variables include:

    APP_ENV
    APP_NAME
    API_BASE_URL
    DATABASE_URL
    REDIS_BROKER_URL
    REDIS_CACHE_URL
    FRONTEND_ORIGIN
    CLERK_SECRET_KEY
    CLERK_ISSUER
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    PLAID_CLIENT_ID
    PLAID_SECRET
    PLAID_ENV
    PLAID_WEBHOOK_URL
    GEMINI_API_KEY
    TOKEN_ENCRYPTION_KEY
    LOG_LEVEL

The repository shall include an .env.example file containing documented configuration names and safe placeholders.

Public frontend configuration shall be explicitly distinguished from backend secrets.

Actual secret values shall be managed through authorized local or hosting-provider secret mechanisms.

Applications shall validate required configuration during startup and fail securely when mandatory settings are missing.

### 12.20 Infrastructure as Code

Deployment configuration shall be version-controlled where supported.

Proposed infrastructure configuration files include:

    docker-compose.yml
    frontend/Dockerfile
    backend/Dockerfile
    render.yaml
    .env.example
    .github/workflows/ci.yml
    .github/workflows/deploy.yml

Additional infrastructure configuration shall be introduced as required.

Terraform and Kubernetes are not mandatory MVP dependencies.

The initial infrastructure shall prioritize understandable, reproducible configuration without unnecessary orchestration complexity.

### 12.21 Continuous Integration Architecture

GitHub Actions shall provide automated integration validation.

```mermaid
flowchart TD
    A["Code Commit or Pull Request"]
    B["Frontend Validation"]
    C["Backend Validation"]
    D["Security Checks"]
    E["Integration Tests"]
    F["Docker Image Build"]
    G{"All Checks Passed?"}
    H["Eligible for Deployment"]
    I["Reject Release"]

    A --> B
    A --> C
    A --> D
    B --> E
    C --> E
    D --> E
    E --> F
    F --> G
    G -->|Yes| H
    G -->|No| I
```

The CI workflow shall include appropriate:

- Dependency installation.
- Frontend linting.
- TypeScript type checking.
- Backend linting and static checks.
- Unit tests.
- Financial engine tests.
- Integration tests.
- Database migration validation.
- Secret scanning.
- Dependency vulnerability checks.
- Application build validation.
- Container image validation.

Test environments shall use controlled fixtures and isolated service configurations.

Production financial credentials shall not be supplied to untrusted CI workflows.

### 12.22 Continuous Deployment Architecture

Deployment shall occur only after required validation checks have passed.

The proposed release workflow shall include:

1. Commit reviewed application changes.
2. Execute automated validation.
3. Build deployable application artifacts.
4. Validate deployment configuration.
5. Apply required database migrations.
6. Deploy compatible application components.
7. Execute health and readiness checks.
8. Execute smoke tests.
9. Confirm release status.
10. Roll back or recover failed deployments where appropriate.

Provider-native GitHub integrations may be used for deployment.

Deployment triggers shall prevent unvalidated application changes from being automatically released.

Production financial connectivity shall require additional explicit security release approval.

### 12.23 Database Migration Strategy

Alembic shall manage database schema evolution.

Database migrations shall:

- Remain version-controlled.
- Support reproducible environment initialization.
- Be validated against representative test databases.
- Preserve authoritative financial records.
- Avoid unnecessary destructive schema changes.
- Maintain compatibility during application deployment.
- Include appropriate recovery procedures.

Migration execution shall be coordinated as a controlled release operation.

Multiple application replicas shall not independently execute the same schema migration without coordination.

Potentially destructive migrations shall require additional review and appropriate backup validation.

### 12.24 Deployment Versioning and Rollback

Application releases shall be associated with identifiable source code revisions.

The deployment architecture shall support:

- Git commit identification.
- Versioned application artifacts.
- Environment-specific release tracking.
- Compatible backend and worker versions.
- Controlled rollback procedures.
- Database migration recovery planning.

Application rollback shall not automatically imply that database schema or financial state can safely be rolled back.

Database changes shall follow compatibility and recovery policies appropriate to their risk.

### 12.25 Health and Readiness Monitoring

Illustrative backend endpoints include:

    GET /health/live
    GET /health/ready

Liveness checks shall indicate whether the application process is functioning.

Readiness checks shall indicate whether the application can safely serve its required operations.

Operational dependency health may include:

- PostgreSQL connectivity.
- Redis broker connectivity.
- Outbox dispatch status.
- Background worker availability.
- Scheduler availability.
- External provider error conditions.

Temporary external AI or banking provider failures shall not unnecessarily disable independent application functionality.

Health endpoints shall not expose credentials or confidential infrastructure details.

### 12.26 Operational Observability

The deployment architecture shall support:

- Structured application logging.
- Request correlation identifiers.
- Background job monitoring.
- Database performance metrics.
- Queue depth monitoring.
- Error rate monitoring.
- Application latency monitoring.
- External provider failure metrics.
- Infrastructure resource utilization.
- Model usage and estimated cost monitoring.

OpenTelemetry shall be evaluated for standardized instrumentation.

Prometheus may be introduced for metrics collection where justified.

An additional monitoring dashboard may be introduced after meaningful operational metrics have been established.

Sensitive operational interfaces shall not be publicly accessible.

### 12.27 Backup and Recovery Architecture

The hosted database shall support appropriate backup and recovery capabilities.

Provisional hosted MVP recovery objectives include:

| Objective | Proposed Target |
| --- | --- |
| Recovery Point Objective | Maximum 24 hours of data loss following a qualifying disaster |
| Recovery Time Objective | Restore eligible application functionality within 4 hours |

These values represent preliminary engineering targets rather than measured guarantees.

Backup retention, restoration procedures, encryption key recovery, and provider-specific recovery capabilities shall be validated.

Restored environments shall preserve financial consent revocations and applicable deletion requirements.

Production financial connectivity shall require a separate evaluation of acceptable recovery objectives.

### 12.28 Public Demonstration Deployment

The public portfolio demonstration shall prioritize accessible, interactive, synthetic financial workflows.

The demonstration may include:

- Product landing page.
- Financial dashboard.
- Sample financial accounts.
- Synthetic transaction histories.
- Reconciliation examples.
- Sample anomaly findings.
- Financial scenario simulation.
- Credit utilization visualization.
- Promotional progress.
- Example verified AI investigation reports.

Public demonstration data shall not include real confidential financial records.

A no-cost demonstration may use precomputed synthetic financial results where continuously running background infrastructure is unavailable.

Precomputed results shall be clearly distinguished from live processing.

Live Sandbox connectivity and complete asynchronous workflows shall be validated separately using the local or full hosted MVP environment.

### 12.29 Deployment Cost Strategy

The infrastructure strategy shall prioritize no-cost local development.

Three deployment levels are proposed:

| Deployment Level | Purpose | Estimated Hosting Cost |
| --- | --- | --- |
| Local Development | Complete local application and Sandbox validation | $0 per month |
| Public Portfolio Demo | Interactive synthetic demonstration | $0 per month target |
| Full Hosted MVP | Continuously running backend, workers, scheduler, and persistent storage | Approximately $37 or more per month |

Illustrative entry-level hosted MVP costs:

| Component | Estimated Monthly Cost |
| --- | --- |
| Vercel Hobby frontend | $0 |
| Render backend | $7 |
| Render background worker | $7 |
| Render scheduler | $7 |
| Managed PostgreSQL compute | $6 |
| Persistent Key Value | $10 |
| Total | $37 |

Pricing estimates are based on provider-listed entry-level pricing reviewed in December 2026.

Additional storage, higher resource capacity, separate cache instances, bandwidth, AI provider usage, financial provider access, identity provider features, key management, taxes, and other operational expenses are excluded.

The estimated configuration shall not be considered sufficient until application resource requirements have been measured.

No paid infrastructure shall be provisioned without an explicit deployment decision.

### 12.30 Infrastructure Scalability Strategy

The initial deployment shall prioritize a small operational footprint.

Future scalability options include:

- Increasing backend compute capacity.
- Increasing background worker capacity.
- Separating workload-specific workers.
- Increasing database compute resources.
- Optimizing database indexes and queries.
- Increasing broker capacity.
- Separating caching infrastructure.
- Introducing private object storage.
- Adding advanced monitoring.
- Evaluating database read replicas.
- Evaluating additional service separation.

Infrastructure shall scale according to measured bottlenecks rather than anticipated workload alone.

### 12.31 Production Deployment Release Gates

Real financial connectivity shall remain disabled until:

- Required provider access is approved.
- Security architecture controls are implemented and validated.
- Production-grade key management is configured.
- Authentication and authorization requirements are satisfied.
- Financial data retention and deletion policies are established.
- External AI provider privacy requirements are satisfied.
- Backup recovery has been validated.
- Monitoring and incident response procedures are established.
- Applicable privacy and regulatory requirements are evaluated.
- Infrastructure capacity has been tested.
- Operational costs have been evaluated.

A successful public demonstration shall not establish production financial deployment readiness.

### 12.32 Deployment Testing Strategy

Deployment validation shall include:

- Clean Docker environment initialization.
- Reproducible dependency installation.
- Application container startup.
- Database migration execution.
- Backend health and readiness checks.
- Frontend-to-backend connectivity.
- Authentication integration.
- Plaid Sandbox webhook accessibility.
- Background worker execution.
- Scheduler execution.
- Persistent financial data recovery.
- Temporary upload accessibility across workers.
- Environment isolation.
- Secret management validation.
- Application restart recovery.
- Database backup restoration.
- Failed deployment recovery.
- Worker interruption and task recovery.
- Public demo isolation.
- Infrastructure performance validation.

### 12.33 Architecture Decisions and Limitations

Docker Compose shall serve as the primary local development environment.

Vercel and Render are selected as provisional hosting providers.

The application shall use PostgreSQL for authoritative persistent storage and Redis-compatible infrastructure for asynchronous task transport and caching.

GitHub Actions shall provide automated integration validation and controlled deployment workflows.

A no-cost public demonstration shall prioritize synthetic financial workflows.

The complete hosted MVP may require paid infrastructure because reliable persistent storage and continuously running background workers are not universally available through free hosting plans.

Kubernetes, Terraform, and additional microservice infrastructure are not required for the initial MVP.

Exact deployment plans, resource sizing, storage configuration, backup policies, and provider costs shall be validated before cloud infrastructure is provisioned.

### 12.34 Architecture References

- Docker Documentation:
  https://docs.docker.com/

- Docker Compose:
  https://docs.docker.com/compose/

- Vercel Pricing:
  https://vercel.com/pricing

- Render Pricing:
  https://render.com/pricing

- Render Free Hosting Limitations:
  https://render.com/docs/free

- Render Background Workers:
  https://render.com/docs/background-workers

- Render Celery Deployment:
  https://render.com/docs/deploy-celery

- Render Key Value:
  https://render.com/docs/key-value

- GitHub Actions:
  https://docs.github.com/en/actions

- OpenTelemetry:
  https://opentelemetry.io/docs/

- Alembic:
  https://alembic.sqlalchemy.org/


## 13. Scalability and Fault Tolerance

### 13.1 Overview

AFIP shall adopt a scalable and fault-aware architecture capable of supporting increasing financial data volumes, concurrent application requests, background processing workloads, and AI investigation requirements.

The architecture shall prioritize financial correctness, operational reliability, efficient resource utilization, and recoverable application failures.

Scalability improvements shall be driven by measured workload characteristics rather than premature infrastructure complexity.

### 13.2 Scalability Objectives

The architecture shall support:

- Increasing concurrent user activity.
- Increasing financial account and transaction volumes.
- Efficient financial data retrieval.
- Independently scalable background processing.
- Controlled AI investigation workloads.
- Reduced redundant financial calculations.
- Efficient database connection utilization.
- Recoverable infrastructure failures.
- Predictable external provider usage.
- Cost-aware infrastructure growth.

### 13.3 Initial Performance Targets

The initial performance objectives shall align with AFIP PRD v1.2.

| Performance Metric | Initial Target |
| --- | --- |
| API response latency | p95 below 500 milliseconds for eligible non-long-running operations |
| Dashboard loading | Below 3 seconds under the defined benchmark conditions |
| Financial statement processing | 10,000 transactions within 30 seconds |
| Concurrent active users | At least 25 |
| Core financial engine test coverage | At least 90% |
| Overall backend test coverage | At least 80% |
| Financial calculation correctness | Exact expected results for supported deterministic calculations |
| Cross-user financial access | Zero successful unauthorized accesses in defined security tests |
| Duplicate financial effects | Zero unintended duplicates in validated retry and recovery scenarios |

Performance objectives shall be evaluated using documented workload conditions.

External provider-dependent operations shall be measured separately where appropriate.

These objectives represent engineering targets rather than currently demonstrated performance.

### 13.4 Scalability Architecture

```mermaid
flowchart TD
    USER["Concurrent Users"]
    EDGE["Frontend / CDN"]
    LB["Load Balancer"]
    API1["FastAPI Instance 1"]
    API2["FastAPI Instance 2"]
    API3["Additional API Instances"]
    DB[("PostgreSQL")]
    CACHE[("Redis Cache")]
    BROKER["Redis Task Broker"]
    W1["Financial Worker"]
    W2["AI Worker"]
    W3["Additional Workers"]

    USER --> EDGE
    EDGE --> LB
    LB --> API1
    LB --> API2
    LB --> API3

    API1 --> DB
    API2 --> DB
    API3 --> DB

    API1 --> CACHE
    API2 --> CACHE
    API3 --> CACHE

    API1 --> BROKER
    API2 --> BROKER
    API3 --> BROKER

    BROKER --> W1
    BROKER --> W2
    BROKER --> W3

    W1 --> DB
    W2 --> DB
    W3 --> DB
```

The diagram represents a potential scaled deployment rather than mandatory initial infrastructure.

The MVP shall begin with a limited number of application and worker instances.

### 13.5 Vertical Scaling

Vertical scaling shall increase the computational resources available to an existing application component.

Potential improvements include:

- Additional CPU capacity.
- Increased memory allocation.
- Increased database compute resources.
- Increased storage performance.
- Increased broker memory capacity.

Vertical scaling shall be considered when an individual component experiences resource saturation.

This approach may provide operational simplicity during the early stages of AFIP development.

Vertical scaling shall remain subject to infrastructure limits and cost considerations.

### 13.6 Horizontal Scaling

Horizontal scaling shall increase the number of application or worker instances.

Eligible horizontally scalable components include:

- FastAPI application instances.
- Celery financial processing workers.
- Celery synchronization workers.
- Celery AI investigation workers.
- Supporting event-dispatch processes with concurrency-safe coordination.

Application instances shall remain stateless with respect to authoritative financial records.

Shared persistent state shall reside within approved storage infrastructure.

Horizontal scaling shall not introduce duplicate scheduling, inconsistent financial updates, or unauthorized resource access.

### 13.7 Load Balancing

Multiple backend application instances may receive requests through a hosting-provider-supported load balancer.

The load balancing architecture shall support:

- Distribution of incoming application requests.
- Health-aware request routing.
- Removal of unavailable application instances.
- Controlled application scaling.
- Graceful deployment transitions.

Backend authentication and authorization shall remain consistent across application instances.

The architecture shall avoid unnecessary dependence on sticky application sessions.

Provider-managed authentication and shared persistent application state shall support stateless request processing.

A dedicated custom load balancer is not required for the initial MVP.

### 13.8 Frontend Scalability

The Next.js frontend shall optimize application delivery through appropriate rendering and caching strategies.

Proposed optimization techniques include:

- Static rendering of eligible public content.
- CDN delivery of public static assets.
- Image optimization.
- Component-level code splitting.
- Lazy loading where appropriate.
- Paginated financial data retrieval.
- Efficient chart rendering.
- Avoidance of unnecessary API requests.
- Controlled background status polling.

Sensitive personalized financial content shall not be stored in shared public caches.

Frontend performance shall be evaluated independently from backend financial processing performance.

### 13.9 Backend Scalability

FastAPI shall provide efficient request processing through:

- Appropriate asynchronous request handling.
- Lightweight API endpoint responsibilities.
- Controlled database access.
- Pagination and filtering.
- Reusable financial services.
- Background execution of long-running operations.
- Bounded request sizes.
- Connection pooling.
- Controlled external provider communication.

Blocking operations shall not unnecessarily occupy asynchronous application execution resources.

Computationally intensive financial operations shall be delegated to appropriate execution mechanisms.

### 13.10 Database Scalability

PostgreSQL shall remain the authoritative financial database.

Database scalability shall initially prioritize:

- Appropriate schema normalization.
- Efficient relational queries.
- Database indexing.
- Connection pooling.
- Transaction batching.
- Bounded query result sizes.
- Efficient aggregation.
- Query execution analysis.
- Controlled transaction duration.

Database optimization shall precede unnecessary database distribution.

Read replicas, table partitioning, and database sharding shall not be mandatory MVP requirements.

### 13.11 Database Indexing Strategy

Indexes shall support frequently executed financial queries and relationship lookups.

Illustrative indexing candidates include:

| Entity | Candidate Indexed Attributes |
| --- | --- |
| Financial accounts | User identifier, account status |
| Financial connections | User identifier, provider Item identifier |
| Transactions | User identifier, account identifier, transaction date |
| Provider transaction records | Provider, connection scope, external transaction identifier |
| Reconciliation records | User identifier, related transaction references |
| Financial anomalies | User identifier, status, detection timestamp |
| Investigations | User identifier, execution status, creation timestamp |
| Background jobs | Status, next eligible execution time |
| Outbox events | Dispatch status, next eligible dispatch time |
| Notifications | User identifier, read status, creation timestamp |

Composite and unique indexes shall be selected according to actual query patterns and consistency requirements.

Index creation shall consider both query performance and additional write overhead.

The final index definitions shall be established during Database Design.

### 13.12 Database Connection Pooling

Application services shall reuse database connections through controlled connection pools.

Connection pooling shall:

- Reduce repeated connection establishment.
- Limit concurrent database connections.
- Support efficient database resource utilization.
- Reduce connection exhaustion risks.

The total connection allocation shall consider:

- FastAPI process count.
- Celery worker process count.
- Worker concurrency.
- Scheduler connections.
- Migration operations.
- Investigation checkpoint storage.
- Database administrative connections.

The combined connection usage shall remain within the selected database deployment limits.

An external connection pooler such as PgBouncer may be evaluated if required.

Exact connection pool settings shall be determined through workload testing.

### 13.13 Financial Algorithm Scalability

Financial engines shall avoid unnecessary computational complexity.

Optimization strategies shall include:

- Indexed candidate generation.
- Bounded matching windows.
- Incremental transaction reevaluation.
- Efficient financial aggregation.
- Controlled processing batches.
- Reusable normalized financial records.
- Avoidance of unrestricted all-pairs transaction comparisons.

For example, unrestricted comparison of every transaction against every other transaction may produce quadratic computational growth.

The reconciliation engine shall instead identify bounded candidate sets based on relevant account, amount, date, and transaction attributes.

Financial algorithm optimization shall preserve calculation correctness.

### 13.14 Background Worker Scalability

Celery workers shall support independent scaling of background workloads.

Potential worker categories include:

- Financial ingestion.
- Financial synchronization.
- Reconciliation and anomaly detection.
- AI investigations.
- Credit health and reward evaluation.
- Maintenance and notifications.

Worker scaling shall consider queue depth, task duration, CPU utilization, memory utilization, database capacity, and provider rate limits.

Increasing the number of workers shall not automatically improve performance when another shared resource is saturated.

The architecture shall prevent uncontrolled worker concurrency from overwhelming PostgreSQL or external providers.

### 13.15 AI Workload Scalability

AI investigations shall remain subject to controlled resource consumption.

The architecture shall support:

- Per-user investigation limits.
- Bounded concurrent investigations.
- Model input and output budgets.
- Restricted financial tool calls.
- Bounded execution duration.
- Controlled retry policies.
- Provider quota management.
- Reuse of eligible deterministic financial results.
- Minimal financial context retrieval.

AI workload capacity shall scale independently from ordinary financial dashboard requests where practical.

Financial questions that can be answered directly by deterministic services shall not unnecessarily invoke multi-agent workflows.

### 13.16 Cache Scalability

Redis-compatible caching infrastructure shall reduce redundant financial data retrieval and repeated aggregation.

The caching architecture shall support:

- User-scoped cache keys.
- Version-aware cached results.
- Appropriate expiration policies.
- Explicit invalidation.
- Bounded memory consumption.
- Controlled cache regeneration.
- Graceful database fallback.

Cache effectiveness shall be evaluated using measured hit ratios, regeneration latency, and database query reduction.

Cache infrastructure shall not replace authoritative financial storage.

### 13.17 Backpressure and Admission Control

The application shall prevent incoming workloads from exceeding sustainable processing capacity.

Backpressure mechanisms may include:

- API rate limits.
- Per-user submission quotas.
- Maximum statement sizes.
- Concurrent job limits.
- Queue depth limits.
- Request coalescing.
- Bounded processing batches.
- Worker concurrency limits.
- Provider-specific request throttling.

When processing capacity is exhausted, the application shall provide controlled retry guidance or temporary unavailability responses.

Resource protection shall prevent one user from monopolizing shared application capacity.

### 13.18 External Provider Scalability

AFIP shall account for external provider limitations.

Relevant providers include:

- Plaid.
- Clerk.
- Google Gemini.
- Managed infrastructure services.

The application shall monitor:

- Provider request volume.
- Provider response latency.
- Rate-limit responses.
- Usage quotas.
- Provider availability.
- Applicable execution costs.

Additional internal application capacity shall not bypass external provider rate limits or authorized usage restrictions.

Provider calls shall use bounded timeouts, controlled concurrency, and appropriate retry policies.

### 13.19 Fault Tolerance Principles

The fault tolerance architecture shall prioritize:

- Failure isolation.
- Persistent processing state.
- Recoverable background execution.
- Idempotent operations.
- Controlled retries.
- Graceful degradation.
- Transactional consistency.
- Explicit data freshness.
- Secure failure handling.
- Validated backup recovery.

Financial correctness shall take priority over returning apparently successful but inaccurate financial results.

The application shall fail securely when trusted authorization or authoritative financial state cannot be established.

### 13.20 Failure Classification

Application failures shall be classified according to their characteristics.

| Failure Classification | Example |
| --- | --- |
| Transient | Temporary network timeout |
| Permanent | Unsupported financial file format |
| Dependency-related | External banking provider unavailable |
| Infrastructure-related | Redis broker interruption |
| Data-related | Invalid financial transaction record |
| Security-related | Unauthorized resource access |
| Resource-related | Worker memory or execution limit reached |
| Consistency-related | Stale synchronization cursor update |

Failure classification shall determine applicable retry, recovery, rejection, and notification behavior.

Permanent failures shall not trigger uncontrolled retry attempts.

### 13.21 Failure Recovery Matrix

| Failure Scenario | Proposed Recovery |
| --- | --- |
| FastAPI process failure | Restart the process and recover shared persistent state |
| Celery worker interruption | Recover eligible unfinished jobs |
| Redis cache interruption | Use controlled authoritative database fallback |
| Redis broker interruption | Preserve committed jobs and outbox events |
| PostgreSQL interruption | Reject unsafe operations and recover database connectivity |
| Failed database transaction | Roll back incomplete financial changes |
| Plaid service interruption | Preserve existing authorized records and expose freshness limitations |
| Gemini service interruption | Preserve non-AI functionality |
| Authentication provider interruption | Fail securely for operations requiring unavailable identity validation |
| Scheduler interruption | Identify overdue eligible work after recovery |
| Duplicate task delivery | Apply persistent idempotency controls |
| Outbox dispatcher interruption | Recover eligible unpublished events |
| Failed deployment | Roll back or recover compatible application components |

The recovery strategy shall depend on the affected operation and available authoritative state.

### 13.22 Graceful Degradation

Independent application capabilities shall remain available when unrelated components fail.

Illustrative scenarios include:

1. If Gemini is unavailable, dashboards, financial calculations, and deterministic reconciliation may remain available.

2. If Plaid is unavailable, previously synchronized authorized records and independent statement imports may remain accessible.

3. If Redis caching is unavailable, eligible reads may fall back to PostgreSQL.

4. If background processing is delayed, users may continue accessing previously completed financial results with appropriate freshness information.

5. If authoritative database access is unavailable, protected financial operations shall fail safely.

Graceful degradation shall not weaken authentication or authorization requirements.

### 13.23 Timeout and Retry Architecture

External communication and background processing shall use bounded execution policies.

The architecture shall define appropriate:

- Connection timeouts.
- Request timeouts.
- Database statement timeouts.
- Background task execution limits.
- Investigation execution limits.
- Retry budgets.
- Exponential backoff.
- Randomized retry jitter.

Retry policies shall consider operation idempotency and external provider behavior.

Retries shall not unnecessarily amplify infrastructure failures.

Exact timeout and retry values shall be established through detailed design and integration testing.

### 13.24 Circuit Breaker Strategy

A circuit breaker may be introduced to reduce repeated requests to an unavailable external dependency.

Illustrative circuit states include:

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Open: Failure threshold exceeded
    Open --> HalfOpen: Recovery interval elapsed
    HalfOpen --> Closed: Successful trial requests
    HalfOpen --> Open: Trial request failed
```

Closed:

Normal dependency requests are permitted.

Open:

Ordinary dependency requests are temporarily restricted.

Half-open:

A limited number of trial requests evaluate dependency recovery.

Circuit breakers may be evaluated for Plaid and Gemini integrations.

The initial implementation shall prioritize bounded retries and timeouts before introducing unnecessary distributed circuit-breaker infrastructure.

### 13.25 Transactional Consistency

Authoritative financial updates shall use appropriate PostgreSQL transactions.

Transactional consistency shall protect:

- Canonical financial transaction creation.
- Source provenance relationships.
- Financial synchronization cursor updates.
- Reconciliation state changes.
- Financial data version changes.
- Persistent job state transitions.
- Transactional outbox events.

Incomplete financial changes shall not be presented as successfully committed operations.

Cross-module downstream processing may complete asynchronously.

The application shall distinguish committed source records from derived financial results awaiting reevaluation.

### 13.26 Consistency Model

AFIP shall use different consistency requirements according to operation type.

| Operation | Required Consistency |
| --- | --- |
| Financial resource authorization | Immediate enforcement |
| Canonical transaction identity | Transactional consistency |
| Synchronization cursor advancement | Atomic consistency with corresponding committed updates |
| Financial consent revocation | Immediate local access restriction |
| Financial record persistence | Transactional consistency |
| Dashboard aggregations | Version-aware eventual consistency |
| Anomaly reevaluation | Recoverable eventual consistency |
| Reward reevaluation | Recoverable eventual consistency |
| Notifications | Recoverable eventual consistency |
| AI investigation completion | Persistent and verified execution state |

Eventual consistency shall not imply that outdated derived financial results may be presented without appropriate freshness information.

### 13.27 Single Points of Failure

The initial MVP may contain infrastructure components without redundant deployments.

Potential single points of failure include:

- Primary PostgreSQL database.
- Redis-compatible broker.
- Celery scheduler.
- Individual backend deployments.
- External identity provider.
- External banking provider.
- External AI provider.

The initial architecture shall reduce the impact of these dependencies through persistent state, recovery mechanisms, provider isolation, and secure degradation.

High-availability infrastructure shall be introduced when operational requirements and available resources justify it.

The MVP shall not be represented as a highly available production financial system.

### 13.28 Backup and Disaster Recovery

The disaster recovery architecture shall support restoration of eligible application functionality following significant infrastructure failures.

Recovery requirements shall include:

- Encrypted database backups.
- Restricted backup access.
- Documented backup retention.
- Verified backup restoration.
- Recovery of required encryption keys.
- Recovery of persistent background job state.
- Recovery of synchronization cursors.
- Preservation of financial consent restrictions.
- Reapplication of required deletion and revocation records.

Recovery procedures shall be tested using controlled non-production environments.

Restoring a database backup shall not silently reactivate revoked financial connections or deleted user accounts.

### 13.29 Recovery Objectives

The proposed hosted MVP recovery objectives are:

| Objective | Proposed Initial Target |
| --- | --- |
| Recovery Point Objective (RPO) | Maximum 24 hours of data loss following a qualifying disaster |
| Recovery Time Objective (RTO) | Restore eligible application functionality within 4 hours |

Recovery Point Objective defines the maximum acceptable amount of data loss measured in time.

Recovery Time Objective defines the targeted duration required to restore eligible application functionality.

These targets shall be validated against selected hosting capabilities, backup schedules, recovery procedures, and testing results.

Production financial connectivity shall require a separate evaluation of acceptable recovery objectives.

### 13.30 Availability Objectives

AFIP shall monitor application and dependency availability.

Relevant measurements include:

- Successful API request rate.
- Backend service availability.
- Background processing availability.
- Database connectivity.
- Financial synchronization success rate.
- Investigation completion rate.
- Public demonstration availability.

An appropriate service-level objective may be established after deployment measurements are available.

The initial project shall not claim a contractual availability guarantee.

Availability objectives shall distinguish AFIP-controlled infrastructure from external provider dependencies.

### 13.31 Performance Monitoring

The application shall collect appropriate operational performance metrics.

| Metric | Purpose |
| --- | --- |
| API p50 latency | Measure typical request performance |
| API p95 latency | Measure slower request behavior |
| API p99 latency | Identify extreme request delays |
| Request throughput | Measure processed requests per unit of time |
| API error rate | Identify operational failures |
| Database query duration | Identify slow queries |
| Database connection utilization | Detect connection saturation |
| CPU utilization | Identify computational constraints |
| Memory utilization | Identify memory pressure |
| Worker queue depth | Monitor asynchronous workload |
| Oldest queued job age | Identify background processing delays |
| Cache hit ratio | Evaluate cache effectiveness |
| Provider request latency | Evaluate external dependency behavior |
| Investigation duration | Measure AI workflow performance |
| Financial processing throughput | Evaluate transaction-processing capacity |

Performance metrics shall avoid unnecessary confidential financial information.

### 13.32 Performance Benchmarking Strategy

AFIP shall use reproducible benchmark workloads.

The initial benchmark strategy shall include:

- API load testing using k6.
- Financial engine execution benchmarks.
- Statement ingestion benchmarks.
- Database query performance analysis.
- Background worker workload testing.
- Cache effectiveness evaluation.
- AI investigation latency evaluation.
- External provider integration measurements.
- Browser-level dashboard performance testing.

Benchmark datasets shall contain controlled synthetic financial records.

The benchmark environment shall document:

- Application version.
- Hardware or cloud instance configuration.
- Database configuration.
- Worker concurrency.
- Dataset size.
- Number of concurrent users.
- Workload duration.
- Cache state.
- External provider usage.

Performance results shall remain attributable to the documented benchmark conditions.

### 13.33 Proposed Benchmark Scenarios

| Scenario | Proposed Workload |
| --- | --- |
| Dashboard retrieval | 25 concurrent active users |
| Transaction search | Filtered queries across growing synthetic datasets |
| Statement ingestion | 1,000 and 10,000 transaction imports |
| Large ingestion evaluation | 50,000 synthetic transactions where supported |
| Reconciliation | Increasing transaction volumes and candidate relationships |
| Concurrent background operations | Multiple imports and synchronization jobs |
| AI investigation | Controlled refund investigation workloads |
| Cache evaluation | Cold-cache and warm-cache requests |
| Recovery testing | Interrupted worker and broker operations |

Larger benchmark workloads represent exploratory capacity testing rather than mandatory MVP support guarantees.

Benchmark results shall identify both successful performance characteristics and practical system limitations.

### 13.34 Load, Stress, and Endurance Testing

The application shall evaluate different workload conditions.

Load testing:

Evaluate performance under expected user activity.

Stress testing:

Increase workload beyond normal operating conditions to identify saturation and controlled failure behavior.

Spike testing:

Evaluate sudden increases in application requests or background jobs.

Endurance testing:

Evaluate sustained execution for memory growth, connection leakage, and resource degradation.

Testing shall be conducted against authorized application environments.

External providers shall not receive uncontrolled load-testing traffic.

Provider-dependent workloads may use controlled fixtures and mocks.

### 13.35 Failure Injection Testing

Controlled failure injection shall validate recovery behavior.

Illustrative failure scenarios include:

- Terminating a Celery worker during statement processing.
- Interrupting Redis broker connectivity.
- Interrupting cache availability.
- Simulating external API timeouts.
- Simulating provider rate-limit responses.
- Interrupting outbox publication.
- Replaying an eligible background task.
- Simulating database transaction failure.
- Simulating stale worker execution.
- Simulating application process restart.
- Simulating failed financial synchronization.
- Testing database backup restoration.

Failure injection shall use controlled synthetic or authorized Sandbox data.

The application shall verify that failures do not create duplicate financial effects, unauthorized access, or inconsistent authoritative records.

### 13.36 Bottleneck Identification Strategy

Performance optimization shall follow a measurement-driven process.

1. Establish a reproducible baseline workload.
2. Collect relevant application and infrastructure metrics.
3. Identify the constrained component.
4. Evaluate potential optimization approaches.
5. Implement the smallest justified improvement.
6. Repeat the benchmark.
7. Compare performance and resource usage.
8. Validate financial correctness and security.
9. Document the results.

Potential bottlenecks include:

- Inefficient database queries.
- Missing or inappropriate indexes.
- Excessive database connections.
- Redundant financial calculations.
- Unbounded reconciliation candidate sets.
- Insufficient worker capacity.
- Large model context requests.
- External provider latency.
- Cache regeneration overhead.
- Frontend rendering inefficiencies.

Optimization decisions shall be supported by measurable evidence.

### 13.37 Scaling Roadmap

The proposed scalability roadmap shall follow incremental stages.

Stage 1 - Initial MVP:

- Single backend deployment.
- Limited worker capacity.
- PostgreSQL.
- Redis-compatible infrastructure.
- Basic caching and monitoring.

Stage 2 - Performance Optimization:

- Query and index optimization.
- Connection pool tuning.
- Incremental financial processing.
- Improved caching.
- Background worker concurrency tuning.

Stage 3 - Increased Workload Capacity:

- Multiple backend instances.
- Workload-specific worker deployments.
- Increased database capacity.
- Separate broker and cache infrastructure.
- Improved operational monitoring.

Stage 4 - Advanced Infrastructure:

- Additional database availability mechanisms.
- Read replicas where justified.
- Dedicated service extraction where justified.
- Advanced workload orchestration.
- Improved disaster recovery architecture.

Movement between stages shall depend on measured workload requirements and available operational resources.

### 13.38 Architecture Decisions and Limitations

AFIP shall prioritize measurement-driven scalability and recoverable financial processing.

The initial deployment shall support vertical scaling and potential horizontal scaling without requiring distributed microservice architecture.

PostgreSQL indexing, controlled connection pooling, incremental financial processing, Redis-compatible caching, and independently executable background workers shall provide the primary scalability mechanisms.

Financial correctness, authorization, consent enforcement, and persistent consistency shall remain mandatory during optimization.

The initial architecture shall not require Kubernetes, database sharding, multi-region deployment, or advanced distributed infrastructure.

The proposed performance targets, recovery objectives, benchmark workloads, and resource configurations shall be validated during implementation.

No performance, scalability, availability, or fault tolerance claims shall be presented as demonstrated results before appropriate testing has been completed.

### 13.39 Architecture References

- PostgreSQL Performance Tips:
  https://www.postgresql.org/docs/current/performance-tips.html

- PostgreSQL Indexes:
  https://www.postgresql.org/docs/current/indexes.html

- k6 Documentation:
  https://grafana.com/docs/k6/latest/

- Celery Documentation:
  https://docs.celeryq.dev/en/stable/

- Redis Documentation:
  https://redis.io/docs/latest/

- OpenTelemetry Documentation:
  https://opentelemetry.io/docs/

- Google SRE:
  https://sre.google/


## 14. Architectural Decisions and Trade-offs

### 14.1 Overview

This section consolidates the major architectural decisions established throughout the AFIP High-Level Design document.

Architecture Decision Records shall document selected approaches, alternatives, engineering rationale, trade-offs, limitations, and conditions requiring reconsideration.

Architectural decisions shall remain subject to implementation results, security validation, performance measurements, and evolving product requirements.

### 14.2 Decision Status

Architecture decisions shall use the following classifications:

- Accepted: Selected for the current architecture.
- Provisional: Selected for planning but requiring further validation.
- Deferred: Not required for the initial MVP.
- Superseded: Replaced by a subsequent architectural decision.

An accepted architecture decision does not imply that the corresponding capability has been implemented or tested.

### 14.3 ADR-001: Modular Monolith Architecture

Status: Accepted.

Decision:

Implement AFIP as a modular monolith with a separately deployed frontend and independently executable background workers.

Alternatives:

- Microservices architecture.
- Traditional unstructured monolith.
- Fully serverless backend.

Rationale:

- Reduced infrastructure complexity.
- Simplified development by a single developer.
- Shared financial business logic.
- Consistent authorization and transaction management.
- Independently scalable background processing.

Trade-offs:

- Some modules share deployment and failure boundaries.
- Module separation requires disciplined engineering practices.

Reconsideration:

Extract individual services only when measured workloads, security requirements, or operational constraints justify independent deployment.

### 14.4 ADR-002: Next.js Frontend

Status: Accepted.

Decision:

Use Next.js, React, TypeScript, and Tailwind CSS for the frontend.

Alternatives:

- React with Vite.
- Angular.
- Vue.js.

Rationale:

- Supports public landing pages and authenticated application experiences.
- Provides structured routing and reusable components.
- Supports type-safe frontend development.
- Provides appropriate rendering and deployment options.

Trade-offs:

- Framework-specific rendering and caching complexity.
- Additional considerations for protecting personalized financial content.

### 14.5 ADR-003: FastAPI Backend

Status: Accepted.

Decision:

Use Python and FastAPI for the application backend.

Alternatives:

- Django.
- Flask.
- Node.js-based backend frameworks.
- Spring Boot.

Rationale:

- Integration with Python financial computing and AI libraries.
- Typed request and response contracts.
- Automated OpenAPI documentation.
- Support for asynchronous request handling.
- Clear separation between APIs and financial domain services.

Trade-offs:

- Computationally intensive operations require appropriate background execution.
- Database and asynchronous execution behavior require careful configuration.

### 14.6 ADR-004: PostgreSQL as the Authoritative Database

Status: Accepted.

Decision:

Use PostgreSQL with SQLAlchemy and Alembic.

Alternatives:

- MongoDB.
- MySQL.
- SQLite.

Rationale:

- Transactional consistency.
- Relational integrity.
- Exact monetary data representations.
- Flexible indexing and query capabilities.
- Version-controlled schema migrations.

Trade-offs:

- Requires deliberate schema and index design.
- Database connection capacity must be managed.
- Database migrations require controlled deployment procedures.

### 14.7 ADR-005: Managed Authentication

Status: Provisional.

Decision:

Use Clerk for managed authentication and signed session tokens.

Alternatives:

- Supabase Auth.
- Auth0.
- Custom authentication implementation.

Rationale:

- Reduces password-management complexity.
- Supports frontend authentication integration.
- Provides managed identity and session capabilities.

Trade-offs:

- External identity provider dependency.
- Provider-specific configuration and usage limitations.
- Potential costs for advanced authentication features.

AFIP shall retain responsibility for resource-level authorization and financial ownership enforcement.

Production authentication requirements shall be validated before real financial connectivity is enabled.

### 14.8 ADR-006: Plaid as the Initial Financial Connector

Status: Accepted for Sandbox integration.

Decision:

Use Plaid Sandbox as the initial authorized financial connectivity provider.

Alternatives:

- Direct integrations with individual financial institutions.
- Other financial aggregation providers.
- Statement-only financial ingestion.

Rationale:

- Unified financial account-linking architecture.
- Controlled Sandbox development.
- Incremental transaction synchronization.
- Supported account and liability information.

Trade-offs:

- External provider dependency.
- Institutional coverage limitations.
- Financial data freshness limitations.
- Production access and usage costs.

Independent CSV and OFX ingestion shall remain available.

Production Plaid connectivity shall require separate approval.

### 14.9 ADR-007: Canonical Financial Records

Status: Accepted.

Decision:

Maintain canonical financial transactions with preserved source provenance.

Alternatives:

- Store every provider and statement transaction independently.
- Replace existing records whenever a new source becomes available.

Rationale:

- Prevents confirmed duplicate records from inflating financial totals.
- Preserves financial traceability.
- Supports multiple financial ingestion sources.
- Enables controlled correction and deletion.

Trade-offs:

- Requires account identity resolution.
- Requires duplicate detection and ambiguity handling.
- Adds complexity to financial record lifecycle management.

### 14.10 ADR-008: Exact Monetary Arithmetic

Status: Accepted.

Decision:

Use integer-cent representations or exact decimal arithmetic for authoritative USD calculations.

Alternative:

Binary floating-point monetary calculations.

Rationale:

- Avoids floating-point representation errors.
- Supports reproducible financial calculations.
- Improves consistency between financial engines.

Trade-offs:

- Requires explicit rounding conventions.
- Percentage-based calculations require controlled precision handling.

The final storage representation and rounding policy shall be established during detailed design.

### 14.11 ADR-009: Deterministic Financial Engines

Status: Accepted.

Decision:

Use deterministic financial services for authoritative calculations, reconciliation, anomaly evaluation, credit utilization, simulation, and rewards.

Alternatives:

- LLM-generated financial calculations.
- Machine learning-first financial analysis.

Rationale:

- Reproducible results.
- Explainable financial decisions.
- Independent automated testing.
- Reduced dependence on probabilistic model outputs.

Trade-offs:

- Rule development requires documented financial assumptions.
- Initial rules may not resolve every complex financial relationship.

Advanced algorithms may be introduced when evaluation demonstrates meaningful improvements.

### 14.12 ADR-010: LangGraph for Agentic Orchestration

Status: Accepted.

Decision:

Use LangGraph for controlled, stateful financial investigation workflows.

Alternatives:

- Direct language model API calls.
- Unrestricted autonomous agents.
- Custom workflow orchestration.

Rationale:

- Explicit workflow state.
- Controlled execution paths.
- Conditional investigation steps.
- Persistent workflow recovery.
- Integration with verification stages.

Trade-offs:

- Additional orchestration complexity.
- Increased debugging requirements.
- Potential latency and model usage overhead.

Multi-agent workflows shall be retained only where evaluation demonstrates meaningful value.

### 14.13 ADR-011: Gemini as the Initial AI Provider

Status: Provisional.

Decision:

Use Google Gemini through a provider-independent model adapter.

Alternatives:

- OpenAI models.
- Anthropic models.
- Self-hosted open-source language models.

Rationale:

- Supports structured model interactions.
- Supports financial reasoning and explanation workflows.
- Suitable for initial synthetic-data experimentation.

Trade-offs:

- Provider dependency.
- Usage quotas and potential costs.
- Model behavior variability.
- External data-processing considerations.

Sensitive financial information shall not be submitted through unpaid Gemini services.

The exact model and approved production configuration shall be selected after evaluation.

### 14.14 ADR-012: Restricted Financial MCP Server

Status: Accepted.

Decision:

Expose approved financial capabilities through a restricted internal MCP server.

Alternatives:

- Direct unrestricted database access by agents.
- Provider-specific function calling without a standardized tool layer.
- Publicly exposed general-purpose financial tools.

Rationale:

- Structured tool contracts.
- Reusable financial capabilities.
- Controlled evidence retrieval.
- Separation between AI reasoning and financial business logic.

Trade-offs:

- Additional protocol and integration complexity.
- Requires trusted execution context and tool-level authorization.

MCP shall not be treated as an independent security guarantee.

The final transport and SDK configuration shall be validated during implementation.

### 14.15 ADR-013: Structured Financial Evidence Retrieval

Status: Accepted.

Decision:

Initially retrieve financial evidence using authorized structured PostgreSQL queries and deterministic financial services.

Alternatives:

- Dedicated vector database.
- Unrestricted document retrieval.
- Full financial history included in model prompts.

Rationale:

- Most initial financial records are structured.
- Precise filtering and ownership validation.
- Reduced infrastructure complexity.
- Improved evidence traceability.

Trade-offs:

- Limited semantic retrieval capabilities for unstructured documents.

Vector-based retrieval may be evaluated for later document-processing capabilities.

### 14.16 ADR-014: Independent Financial Verification

Status: Accepted.

Decision:

Verify authoritative financial assertions using deterministic financial services and authorized evidence.

Alternative:

Accept language model-generated financial conclusions without independent verification.

Rationale:

- Reduces unsupported numerical claims.
- Preserves financial correctness.
- Supports evidence-backed investigation reports.
- Distinguishes verified findings from hypotheses.

Trade-offs:

- Additional processing stages.
- Some investigations may remain inconclusive.

The architecture shall prioritize accurate uncertainty over unsupported conclusions.

### 14.17 ADR-015: Celery and Redis Background Processing

Status: Accepted.

Decision:

Use Celery workers, Celery Beat, and Redis-compatible task-broker infrastructure.

Alternatives:

- Synchronous API processing.
- FastAPI BackgroundTasks as the sole task mechanism.
- RabbitMQ.
- Alternative background job frameworks.

Rationale:

- Independent long-running task execution.
- Scheduled financial operations.
- Configurable retries.
- Workload routing and concurrency control.

Trade-offs:

- Additional infrastructure and operational complexity.
- Duplicate task delivery must be handled.
- Worker and broker configuration require careful validation.

### 14.18 ADR-016: Transactional Outbox

Status: Accepted.

Decision:

Persist critical processing events alongside authoritative financial changes within the same PostgreSQL transaction.

Alternatives:

- Publish tasks directly after database commits.
- Introduce a distributed transaction coordinator.

Rationale:

- Reduces the risk of missing downstream processing.
- Supports recovery following application interruption.
- Maintains consistency between committed financial updates and processing requirements.

Trade-offs:

- Requires event dispatch and recovery logic.
- Adds persistent event storage.
- Duplicate delivery remains possible.

Idempotent processing shall remain mandatory.

### 14.19 ADR-017: Cache-Aside with Version-Aware Invalidation

Status: Accepted.

Decision:

Use Redis-compatible caching for eligible derived financial summaries.

Alternatives:

- No application caching.
- Write-through caching.
- Unrestricted long-lived financial caches.

Rationale:

- Reduces repeated financial aggregation.
- Preserves PostgreSQL as authoritative storage.
- Supports targeted invalidation following financial changes.

Trade-offs:

- Requires cache consistency management.
- Introduces temporary infrastructure dependencies.

Financial cache entries shall remain user-scoped and version-aware.

### 14.20 ADR-018: Authenticated Encryption for Banking Credentials

Status: Accepted.

Decision:

Protect persistent banking access tokens through application-level authenticated encryption using a validated AES-256-GCM implementation.

Alternatives:

- Plaintext credential storage.
- Storage-level encryption alone.
- One-way hashing of provider access tokens.

Rationale:

- Protects credential confidentiality and integrity.
- Allows authorized connector operations to recover the required token.
- Supports key separation and rotation.

Trade-offs:

- Requires secure encryption key management.
- Requires nonce management.
- Key loss may prevent authorized credential recovery.

The final production key management provider remains provisional.

### 14.21 ADR-019: Containerized Deployment

Status: Accepted.

Decision:

Use Docker and Docker Compose for reproducible application environments.

Alternatives:

- Manual environment configuration.
- Kubernetes-based orchestration.

Rationale:

- Consistent local development.
- Reproducible integration testing.
- Shared backend images for API and worker processes.
- Reduced environment configuration differences.

Trade-offs:

- Additional container configuration.
- Local resource consumption.
- Container security requirements.

Kubernetes shall not be required for the initial MVP.

### 14.22 ADR-020: Vercel and Render Hosting

Status: Provisional.

Decision:

Target Vercel for frontend hosting and Render for backend and supporting infrastructure.

Alternatives:

- Railway.
- Fly.io.
- General-purpose cloud infrastructure.
- Self-managed virtual servers.

Rationale:

- Reduced deployment complexity.
- Support for Git-based deployment.
- Managed application and database hosting options.

Trade-offs:

- Hosting plan restrictions.
- Potential cold starts on free services.
- Paid infrastructure may be necessary for persistent background workloads.
- Provider-specific resource limitations.

Final hosting selection shall depend on measured application requirements, security configuration, and verified costs.

### 14.23 ADR-021: Synthetic Public Demonstration

Status: Accepted.

Decision:

Provide an isolated public portfolio demonstration using synthetic financial records.

Alternatives:

- Public demonstration using real financial accounts.
- No publicly accessible demonstration.

Rationale:

- Protects confidential financial information.
- Enables accessible portfolio evaluation.
- Supports controlled and reproducible demonstration scenarios.
- Reduces financial provider and AI privacy risks.

Trade-offs:

- Synthetic financial activity cannot represent every real-world condition.
- A no-cost hosted demonstration may not execute all background workflows continuously.

Mandatory Plaid Sandbox integration and complete MVP workflows shall be validated separately.

Precomputed demonstration results shall be clearly identified.

### 14.24 ADR-022: Measurement-Driven Scalability

Status: Accepted.

Decision:

Optimize application performance and scale infrastructure based on reproducible workload measurements.

Alternatives:

- Introduce distributed infrastructure before measuring demand.
- Adopt database sharding and microservices during initial development.

Rationale:

- Reduces premature complexity.
- Improves infrastructure cost control.
- Supports evidence-based engineering decisions.
- Preserves development focus on product functionality.

Trade-offs:

- The initial deployment will have limited operational capacity.
- Additional architecture changes may become necessary as workloads grow.

### 14.25 ADR-023: Security-Gated Production Connectivity

Status: Accepted.

Decision:

Keep real financial connectivity disabled until explicit production release gates have been satisfied.

Alternatives:

- Enable real financial connectivity immediately after Sandbox testing.
- Limit the platform permanently to synthetic financial information.

Rationale:

- Protects confidential financial information.
- Allows controlled financial integration development.
- Supports future production connectivity without prematurely accepting security and operational risks.

Trade-offs:

- Production financial connectivity requires additional validation, approvals, and potentially paid infrastructure.
- Sandbox success alone does not establish production readiness.

### 14.26 Architecture Trade-off Summary

| Architectural Concern | Selected Approach | Accepted Trade-off |
| --- | --- | --- |
| Deployment simplicity | Modular monolith | Shared application boundaries |
| Identity management | Managed authentication | External provider dependency |
| Financial connectivity | Plaid | Coverage, freshness, and provider restrictions |
| Financial correctness | Deterministic engines | Explicit rule development |
| AI investigation | Controlled multi-agent workflows | Additional orchestration overhead |
| Evidence retrieval | Structured queries | Limited initial semantic retrieval |
| Data consistency | PostgreSQL transactions | Database coordination requirements |
| Background reliability | Transactional outbox | Additional event-processing complexity |
| Performance | Redis caching | Cache invalidation requirements |
| Credential security | Authenticated encryption | Key-management responsibility |
| Infrastructure affordability | Limited initial deployment | Reduced redundancy and capacity |
| Public accessibility | Synthetic demonstration | Limited representation of real-world activity |

### 14.27 Architecture Risk Register

| Risk ID | Architectural Risk | Proposed Mitigation |
| --- | --- | --- |
| AR-001 | Cross-user financial data exposure | Ownership enforcement and automated authorization tests |
| AR-002 | Banking credential compromise | Authenticated encryption and restricted key access |
| AR-003 | Duplicate financial records | Canonical identities and persistent idempotency |
| AR-004 | Incorrect reconciliation | Explainable matching and manual review |
| AR-005 | Unsupported AI conclusions | Evidence retrieval and deterministic verification |
| AR-006 | External provider interruption | Controlled retries and graceful degradation |
| AR-007 | Lost downstream processing | Transactional outbox and recovery jobs |
| AR-008 | Excessive infrastructure costs | Local-first development and measured resource allocation |
| AR-009 | Excessive AI usage | Execution budgets and user-level quotas |
| AR-010 | Stale financial information | Explicit freshness metadata and synchronization recovery |
| AR-011 | Incomplete provider information | Unknown-value handling and coverage disclosure |
| AR-012 | Financial data leakage through logs | Data minimization and structured redaction |
| AR-013 | Production security deficiencies | Explicit security release gates |
| AR-014 | Development scope exceeding schedule | Incremental P0 and P1 delivery |
| AR-015 | Unvalidated performance assumptions | Reproducible benchmarking |
| AR-016 | Backup restoration reactivating revoked access | Recovery-time revocation and deletion enforcement |
| AR-017 | Provider pricing or access changes | Revalidation before deployment |
| AR-018 | Concurrent financial state corruption | Transactional consistency and execution version checks |

Risk severity, ownership, residual risk, and validation status shall be maintained during implementation.

### 14.28 Decisions Deferred to Detailed Design

The following items shall require further architectural or implementation decisions:

- Complete relational database schema.
- Database constraints and final index definitions.
- Monetary representation and rounding policies.
- Detailed REST API contracts.
- Financial account identity resolution.
- Reconciliation algorithms and matching thresholds.
- Anomaly detection rules.
- Credit health alert policies.
- Promotional eligibility evaluation rules.
- Financial notification policies.
- MCP tool schemas and transport.
- AI model selection and prompt architecture.
- Workflow checkpoint implementation.
- Background job retry and concurrency configuration.
- Temporary upload storage.
- Financial data retention periods.
- Encryption key management provider.
- Production authentication requirements.
- Deployment resource sizing.
- Final infrastructure costs.
- Benchmark workload configuration.
- Backup and recovery implementation.

Deferred implementation details shall not remove mandatory product capabilities from the MVP.

### 14.29 Architectural Scope Boundaries

The initial MVP shall not require:

- Kubernetes.
- Terraform.
- Database sharding.
- Multi-region infrastructure.
- Independently deployed agent microservices.
- Dedicated vector databases.
- Unrestricted autonomous AI agents.
- Payment initiation.
- Money transfers.
- Direct bank credential collection.
- Official credit bureau score retrieval.
- Advanced probabilistic financial forecasting.

Future capabilities shall be evaluated independently according to product requirements, security considerations, implementation complexity, and demonstrated value.

### 14.30 Architecture Validation Criteria

The architecture shall be considered successfully implemented only when applicable requirements have been validated through:

- Functional application testing.
- Financial correctness testing.
- API integration testing.
- Plaid Sandbox integration testing.
- Authentication and authorization testing.
- Background processing recovery testing.
- AI investigation evaluation.
- MCP tool security testing.
- Data consistency testing.
- Performance benchmarking.
- Deployment validation.
- Backup and recovery testing.
- Public demonstration isolation testing.

Architecture decisions shall be traceable to product requirements and relevant acceptance criteria.

Unimplemented or untested architectural capabilities shall not be represented as demonstrated engineering achievements.

### 14.31 Architecture Governance

Significant architecture changes shall be documented through updated Architecture Decision Records.

Each significant change shall include:

- Description of the proposed change.
- Reason for the change.
- Affected product requirements.
- Alternatives considered.
- Security implications.
- Financial consistency implications.
- Operational implications.
- Performance implications.
- Validation requirements.

Architecture documentation shall remain synchronized with significant implementation changes.

Superseded decisions shall remain traceable through version history.

### 14.32 Subsequent Design Documents

The High-Level Design document shall provide the architectural foundation for:

1. Database Design and Entity Relationship Model.
2. Low-Level Design.
3. API Design and Integration Contracts.
4. Security Architecture.
5. Agentic AI, MCP, and Financial Connector Design.
6. Engineering, Testing, and Deployment Plan.

These documents shall elaborate the implementation details established at a high level within this architecture.

### 14.32.1 PRD-to-HLD Traceability and Delivery Scope

The following grouped map links the PRD v1.2 functional and non-functional requirement families to their primary HLD coverage. Detailed requirement-by-requirement acceptance mapping shall be maintained in subsequent design and testing documents.

| PRD Requirement Family | HLD Sections |
| --- | --- |
| FR-001–010, FR-099–102: identity, accounts and onboarding | 5, 6, 7, 11 |
| FR-011–019, FR-059–060, FR-103–112: ingestion and connectivity | 5, 7, 10, 11 |
| FR-020–042: dashboard, reconciliation and anomalies | 5, 8, 10 |
| FR-043–058: investigations and MCP | 5, 8, 9, 11 |
| FR-061–067: scenario simulation | 5, 8 |
| FR-068–085, FR-120–121: promotions and offers | 5, 7, 8 |
| FR-086–098: notifications, audit, consistency and demo | 5, 6, 10, 11, 12 |
| FR-113–119: credit health | 7, 8, 9, 10 |
| NFR-001–092: performance, security, privacy, integrity, usability, reliability and engineering quality | 2–13 |

Both P0 and P1 capabilities in PRD Section 6.7 are required for the full MVP; P0 defines implementation order, not a reduction in release scope. A synthetic portfolio demo with precomputed results is a separate deployment profile and shall not be treated as proof of completed full MVP functionality. Plaid Sandbox end-to-end validation, deterministic CI tests, accessibility checks, and PRD acceptance criteria remain required.

### 14.33 Conclusion

AFIP shall adopt a modular, security-conscious, evidence-grounded financial intelligence architecture.

The system shall combine:

- Modern consumer-facing application interfaces.
- Authorized financial connectivity.
- Independent financial statement ingestion.
- Deterministic financial processing.
- Persistent relational financial storage.
- Controlled asynchronous processing.
- Multi-agent financial investigations.
- Restricted MCP financial tools.
- Independent financial verification.
- Credit health and rewards intelligence.
- Secure credential management.
- Recoverable deployment infrastructure.

The architecture prioritizes financial correctness, user privacy, maintainability, explainability, reliability, and measured scalability.

Implementation shall proceed incrementally according to the approved product requirements and subsequent detailed design documents.

The completion of this High-Level Design document establishes the proposed system architecture and does not imply that the application has already been implemented, deployed, benchmarked, or independently audited.

---

End of High-Level Design Document

AFIP - Agentic Financial Intelligence Platform

Version 1.0
