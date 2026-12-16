# TalentHub - Agent instructions

## Context and priorities
- TalentHub is a personal full-stack ATS project (v0.1), not a commercial production system. Timebox: 4-5 days, around 5-6 hours/day; protect time for WareMap and TicketFlow.
- Priority: correct recruitment business logic, understanding technology, then simple usable UI. AI may generate all code; the developer reviews, understands, tests and controls it.
- Before starting a task or resuming a session, read `docs/PROJECT_SCOPE.md` and `docs/PROGRESS.md`, then inspect relevant repository files and Git status. Read database/API documents if they exist and are relevant. Do not assume prior chat is available.
- Current explicit user instructions take precedence over outdated project documentation; report conflicts and update documents when approved. Do not silently expand scope.

## Working agreements
- Communicate in Vietnamese, concise and clear. Use English identifiers and conventional English commit messages. Explain key business rules, execution flow, trade-offs and learning points; avoid explaining repetitive boilerplate.
- Implement one feature or small coherent task at a time. For substantial changes, briefly describe affected files, approach and verification before editing. Do not generate the entire system at once.
- Inspect existing code, dependencies and conventions before generating new code. Preserve working code and uncommitted user changes. Never reset, force push, delete user files, rewrite history or commit/push without explicit authorization. Do not silently upgrade or replace the agreed stack.
- Use official documentation when unsure about version-specific APIs; Java 25 and Spring Boot 4 are intentional. Use compatible stable dependencies and existing package manager lockfiles.
- Never read or print secret values unnecessarily. Do not expose credentials, JWT keys or real candidate data in code, docs, logs or Git. Use `.env.example` with placeholders; ensure `.env` and build outputs are ignored. Use synthetic test data only.

## Coding standards
- Correctness first; then readability, maintainability, appropriate extensibility, security, testability and reasonable performance.
- Apply SOLID, DRY, KISS and YAGNI pragmatically. Avoid speculative abstractions, unnecessary interfaces, generic base services, excessive design patterns and premature optimization.
- Backend: Java 25, Spring Boot 4, Maven, Spring MVC, Spring Security/JWT, Spring Data JPA/Hibernate, MySQL. Layered monolith organized by feature where practical. Constructor injection; controllers handle HTTP, services handle business rules/transactions, repositories handle persistence. Explicit DTOs, validation, consistent exception responses, no direct entity exposure. No hardcoded secrets; passwords hashed. Derive authenticated identity from trusted security context, never client-supplied actor ID. Check ownership server-side. Keep status transitions explicit, constraints in DB, transactional audit writes. Verify fetching and pagination; avoid N+1 and unbounded loads.
- Frontend: React + Vite, React Bootstrap, React Router, Axios, TanStack Query, Zustand, React Hook Form + Zod. Inspect whether project uses JS or TS and preserve it. Organize by feature; separate API, hooks and UI. TanStack Query owns server state; Zustand only shared client state; URL params for filters/page; RHF for forms. Handle loading/error/empty states. Clear user-specific cached data when auth changes. Simple UI, no unnecessary animation or manual memoization.
- Add focused tests for success, negative paths, ownership and business invariants. Prefer meaningful names and comments explaining why. Do not claim tests passed if not run; report exact commands, results and blockers. Build/lint/test as applicable after changes.

## Session continuity
- Maintain `docs/PROGRESS.md`: update current status/checklist and next concrete task after each meaningful implementation checkpoint; append a short dated session entry when a session ends or the user asks to save progress.
- Entry: completed work, changed files, decisions and reasons, commands/tests and results (or not run), blockers/known limitations, next task, 2-4 learning points. Record verified facts separately from user-reported or planned work. Do not mark unverified work done or invent test output. Avoid duplicating full code or secrets.
- On return, summarize what is done, current blocker, and the next task based on docs plus actual Git/code state. If the user only asks a question, answer without unrelated edits. If the user asks to continue implementation, proceed with the agreed next task within scope.
- Update `PROJECT_SCOPE.md` only for approved requirement/scope changes. Use Git history for detailed change tracking; progress docs are a compact handoff, not a transcript.
