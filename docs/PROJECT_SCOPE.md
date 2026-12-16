# TalentHub v0.1 - Project scope

## Goal
Single-company Applicant Tracking System (ATS). Complete a useful recruitment workflow in 4-5 days (~20-30 hours) to review SBA301 full-stack topics and learn business logic. Future versions can grow into a multi-company recruitment platform. No need to match syllabus technology versions. AI-generated code is allowed; the developer must understand, verify and modify it. Simple, clean, functional UI.

## Stack
Java 25 LTS, Spring Boot 4.x stable, Maven, Spring MVC, Spring Security + JWT (OAuth2 Resource Server if present/appropriate), Spring Data JPA/Hibernate, Bean Validation, MySQL. React + Vite, React Router, Axios, TanStack Query, Zustand, React Hook Form + Zod, React Bootstrap. Preserve actual JS/TS choice and compatible dependencies. Swagger/OpenAPI and Flyway if time permits. Monorepo, layered monolith, package by feature. No microservices in v0.1.

## Actors and requirements
Guest: browse/search published unexpired jobs, view public details, register as Candidate. Candidate: login/logout, edit own profile, apply, view own application list/detail/history, withdraw before terminal status. Recruiter: seeded account; login/logout, manage own job postings, review applications belonging to own jobs, update application status, internal evaluation note (optional if time is tight). No Admin role yet.

| Module | v0.1 requirements |
|---|---|
| Authentication | Email/password register and login, JWT, current-user endpoint, client logout, server RBAC and ownership, protected frontend routes. |
| Job | Create/edit own job, publish, close, list own jobs; public search/filter (keyword, location, experience level, employment type), pagination and sorting, detail. Fields: title, description, requirements, required skills, location, experience level, employment type, optional salary range, deadline, status, owner and timestamps. |
| Candidate Profile | Contact info, full name, professional title, experience, education, skills, summary, optional CV/portfolio URL. No real upload. Define exact required fields in schema/API design. |
| Application | Apply with profile snapshot, list/detail/history, withdraw; recruiter list/filter by job/status, review snapshot, transition status, optional internal note. |

## Business rules
- Public registration always assigns CANDIDATE; recruiter is seeded securely. Backend authorizes role AND ownership; never trust role or actor ID in request body.
- Job lifecycle: DRAFT -> PUBLISHED -> CLOSED; no reopening/hard deletion in v0.1. Publish only if required fields valid and deadline future; salary min <= max when both supplied. Public list/detail only exposes PUBLISHED and unexpired jobs. Expiry can be checked on requests without scheduler. Closing/expiry blocks new applications, not processing existing ones.
- Candidate must have completed required profile and apply only to an open, unexpired job. At most one application per candidate per job, including withdrawn/rejected; enforce unique database constraint as well as service validation.
- Store submitted profile snapshot (JSON or other suitable representation) so later profile edits do not alter application data. External CV URL contents are not guaranteed immutable; file versioning deferred. Recruiters may only see snapshots of applications for their own jobs; candidates see only their own. Internal notes must never leak to candidate responses/history.
- Application starts APPLIED. Recruiter transitions APPLIED -> SCREENING -> INTERVIEW -> HIRED. Recruiter can REJECT from any of APPLIED, SCREENING, INTERVIEW. Candidate can WITHDRAW from any of those same active states. HIRED, REJECTED, WITHDRAWN are terminal. No skipped stages, arbitrary reversal, reapplication or hard delete. INTERVIEW is only a status, not scheduling.
- Record initial application and each transition with old/new status, actor, timestamp. Write application/status + history atomically in one transaction. Validate state/ownership before writes. Handle duplicate conflicts and invalid transitions consistently (e.g. HTTP 409). Plan concurrency tests; if simultaneous close/apply and concurrent status updates are not protected yet, document limitations explicitly; never claim transactional annotation alone prevents races.

## Data and UI boundaries
Proposed 7 tables: `users`, `candidate_profiles`, `jobs`, `applications`, `application_status_history`, `skills`, `candidate_skills`. Final physical schema, constraints, indexes and API contract are not yet approved. Required job skills may be plain text in v0.1; candidate skills many-to-many. No real personal data in samples.

Screens: login/register, public job list, job detail/apply, my profile, my applications, recruiter my jobs, create/edit job, manage applications/detail. Basic tables, forms and navigation; no polished landing page, complex dashboard, drag-and-drop.

## Learning objectives and acceptance
Review REST/HTTP, DTO/validation/errors, Spring Security/JWT/CORS/ownership, JPA relationships/transactions, constraints/indexes, Criteria API/Specification, Pageable/sorting, N+1 and suitable fetch strategies; React components/hooks/SPA/router, Axios, TanStack Query query keys/cache/mutations/invalidation, Zustand shared UI state, custom hooks/component patterns, RHF/Zod. MongoDB deferred.

Done when recruiter can create/publish a job, candidate can register/complete profile/search/apply, recruiter can process to hire/reject, candidate can view progress/withdraw before terminal state, and tests confirm duplicate prevention, ownership, transition legality, snapshots and audit consistency. Frontend/backend integrate; inspect SQL and query cache. Developer can explain major design choices. If time runs short, defer internal notes, advanced applicant filtering, dashboard, advanced locking/optimization and extras; record any untested or incomplete acceptance criteria. Security and core business rules are not optional.

## Roadmap
- Day 1: finish setup, design ERD/SQL/API, auth/security.
- Day 2: job lifecycle/search, candidate profile, JPA relationships.
- Day 3: application workflow, snapshot, audit, transaction, ownership.
- Day 4: functional frontend, integration and end-to-end smoke tests.
- Day 5: fix, negative tests, N+1, refactor, documentation and knowledge review.

Out of scope: upload/versioned CV, interview scheduling/multiple rounds, offers, notifications, email, talent pool, multiple companies/tenancy, custom workflows, AI screening, Redis/Kafka/MongoDB, cloud deployment. Future v0.2 advanced ATS, v0.3 multi-company, v0.4 AI-assisted CV/search with human hiring decisions.
