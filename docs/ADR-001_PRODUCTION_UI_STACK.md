# ADR-001: AFTT-OS Track 1 Prototype vs. Track 2 Production UI Stack

- **Date:** `2026-12-06`
- **Status:** **Draft — Signature Required Before Track 2 MVP Implementation**
- **Upstream Precedent:** [`Final-AD-PRMS` `ADR-002_TRAINING_VS_PRODUCTION_RUNTIME_BOUNDARY.md`](https://github.com/abeselomchernet/Final-AD-PRMS-Training-Simulation-Architecture-Reference/blob/main/docs/ADR-002_TRAINING_VS_PRODUCTION_RUNTIME_BOUNDARY.md)

---

## 1. Context & Problem Statement

AFTT-OS inherits patterns from multiple repositories whose runtime stacks intentionally differ:
1. **Track 1 Discovery Prototype (`Days 1–14`):** Built as a fast, interactive React 19 + Vite + TypeScript synthetic walkthrough covering the `/` Public Storefront, `/ops`, `/client` Mobile PWA, `/fi` Partner Bank Portal, and `/admin` Console using an explicit `MOCK` / `SYNTHETIC` adapter layer.
2. **Track 2 Production Core (`Django 5.1 + PostgreSQL 16 + Celery`):** `Final-AD-PRMS`'s accepted **`ADR-002`** mandates **Django Templates + htmx + Alpine.js** mounted inside `backend/` (`/prod/`) as the sole authoritative production UI, explicitly relegating React/Vite/Express/SQLite to a disposable training simulator.

If Track 2 attempts to maintain both React SPA and Django/htmx views concurrently—or implicitly treats Track 1 React prototype code as production UI without defining API contracts, CSRF, session cookies, and server-side RBAC—the team risks split-brain logic and insecure client-state leakage.

---

## 2. Options Evaluated

### Option 1 (Recommended Default — Follows `AD-PRMS ADR-002`): **Disposable React Track 1 -> Django Templates + htmx + Alpine.js Track 2**
- **Track 1 (`Weeks 1–2`):** Disposable React 19 + Vite + TypeScript prototype strictly labeled `DATA_MODE=SYNTHETIC_DEMO` with a `DEMO ROLE SWITCHER — NOT AUTHENTICATION` banner. Zero production PII or real customer/bank sessions.
- **Track 2 (`MVP Phase 1 -> Scale`):** Single authoritative **Django 5.1 + PostgreSQL 16 + htmx + Alpine.js** application using server-rendered views, Django `HttpOnly` session cookies, CSRF protection, `OperatingEntity` / `client_counterparty_id` / `partner_bank_id` RLS binding inside `@transaction.atomic`, and `Decimal` numeric strings. *(Mobile `/client` offline capture can later add a tiny scoped PWA endpoint synced directly into Django APIs.)*
- **Pros:** Eliminates dual-UI maintenance; reuses `Final-AD-PRMS`'s `backend/apps/*` Django/PG16 security architecture cleanly; zero JWT-in-memory bugs; fastest path for an 8-week Phase 1 Wedge.

### Option 2 (Supersedes `ADR-002`): **React/Vite Production SPA + Django DRF Backend**
- Permitted **ONLY** if technical & security owners explicitly sign an amended decision here defining:
  1. Official DRF OpenAPI / Zod schema contracts per endpoint
  2. Production `HttpOnly` cookie session + CSRF + `tenant_id` / `partner_bank_id` / `client_counterparty_id` server-side authorization parity across every view
  3. Build/CDN deployment under Nginx TLS `443` with zero unauthenticated client-side route leaks
  4. Retirement/removal of `backend/templates/adprms_prod/*` so only **one** UI stack exists in production.

---

## 3. Enforcement Consequences
- **No Dual Production UI:** Track 2 will ship **exactly one** production UI framework selected below before Phase 1 engineering begins.
- **Money Contract:** Track 1 uses bounded safe-integer `Cents` (`Number.isSafeInteger`); Track 2 Django/PG16 uses `Decimal(14, 2)` serialized as fixed-point decimal strings with explicit currency code (`ETB` / `USD`) and `ROUND_HALF_UP`.

| Role | Decision (`Option 1` Recommended / `Option 2`) | Owner Name | Date & Signature |
| --- | --- | --- | --- |
| Technical & Architecture Owner | ________________________ | Abeselom Girum Chernet | ________________________ |
| Security / Engineering Reviewer | ________________________ | ________________________ | ________________________ |
