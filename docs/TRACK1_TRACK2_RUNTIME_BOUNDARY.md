# AFTT-OS — Track 1 vs. Track 2 Runtime Boundary & Legacy Quarantine Register

> **Classification:** Architectural Governance & Runtime Enforcement Record (`WP-02.1C`)  
> **Repository:** `abeselomchernet/anhama-aftt-os` (`PRIVATE`, branch `main`)  
> **Authoritative Boundary Rule:** Track 1 (`React 19 + Vite + TypeScript + Tailwind`, `DATA_MODE=SYNTHETIC_DEMO`, `MOCK_SYNTHETIC`) and dormant Track 2 (`Django 5.1 + PostgreSQL 16`, `DRAFT ADR-001 Option 1`) are **strictly separated**. Legacy AD-PRMS Express, SQLite, MCP, and Supabase components are **quarantined** solely as legacy regression/test infrastructure until their planned replacement.

---

## 1. Track 1 vs. Track 2 Architectural Separation

| Dimension | Track 1 — Discovery Prototype *(Active Scope)* | Track 2 — Production MVP *(Dormant / Unauthorized)* |
| --- | --- | --- |
| **Stack** | React 19, Vite 8, TypeScript, Tailwind CSS | Django 5.1, PostgreSQL 16, Django Templates, htmx, Alpine.js (`ADR-001` Option 1) |
| **Authorization Status** | Authorized for synthetic demo build & testing (`WP-01..WP-02`) | **`DRAFT ADR-001` — UNSIGNED.** Implementation and live data use remain strictly unauthorized |
| **Data & Adapter Layer** | `src/adapters/mockSyntheticAdapter.ts` (`adapterKind = 'MOCK_SYNTHETIC'`) + `src/adapters/localStoragePersistence.ts` + `src/data/anhamaSyntheticSeed.ts` | Dedicated PostgreSQL 16 schema with `FORCE ROW LEVEL SECURITY` (`aftt_app` `NOBYPASSRLS`) and Django ORM `Decimal(14,2)` |
| **Data Mode Banner** | Mandatory visible **`DATA_MODE=SYNTHETIC_DEMO`** + **`DEMO ROLE SWITCHER — NOT AUTHENTICATION`** | Live statutory/production mode only after all 12 security gates pass |
| **Monetary Arithmetic** | Bounded safe-integer `Cents` (`EtbMoney`, `UsdMoney`, `Number.isSafeInteger`, internal `BigInt` `ROUND_HALF_UP`) in `src/domain/money.ts` | Django `Decimal` and PostgreSQL `numeric` (`ROUND_HALF_UP`), fixed-point decimal strings |
| **Network & External APIs** | **Zero** live bank, CBE, Telebirr, ArifPay, ERCA/MoR EIMS, Customs, Identity, Supabase, or production backend calls | Server-side verified integrations after legal/CPA sign-off |

---

## 2. Explicit Security Disclosure: Client-Side Controls Are Not Production Enforcement

**IMPORTANT:** **Client-side RBAC and Maker-Checker are demonstration controls, not production security enforcement.**

In Track 1 (`src/security/afttRbac.ts`, `src/adapters/mockSyntheticAdapter.ts`, `src/state/AfttProviders.tsx`), persona switching (`DEMO ROLE SWITCHER — NOT AUTHENTICATION`), role permissions (`authorizePersonaAction`), Maker-Checker (`assertMakerCheckerSeparation`), Partner Bank tenant walls (`assertPartnerBankIsolation`), Contractor isolation (`assertClientIsolation`), SysAdmin business-action blocks (`ORG_SYSADMIN` SoD), and borrower consent checks (`findActiveBorrowerConsent`) run **inside untrusted browser JavaScript**.

Any user with browser developer tools can inspect or modify client state and `localStorage`. Therefore:
1. Track 1 browser checks must never be cited as authentication, authorization, tamper resistance, or Maker-Checker security proof.
2. Track 1 `localStorage` persistence (and `EPHEMERAL_MEMORY_FALLBACK` when `localStorage` is unavailable or failing) contains strictly synthetic demo data (`DATA_MODE=SYNTHETIC_DEMO`).
3. Production security enforcement (HttpOnly sessions, CSRF, server-side RBAC, database-enforced Maker-Checker, immutable audit triggers, and PostgreSQL 16 RLS) belongs exclusively to Track 2 under a signed `ADR-001`.

---

## 3. Complete Inventory of Quarantined Legacy & Dormant Entry Points

No quarantined file below has been deleted, because existing legacy AD-PRMS regression tests and E2E suites depend on them until replaced in subsequent work packages. However, **AFTT-OS Track 1 modules and portal shells are strictly forbidden from importing, mounting, or invoking any quarantined runtime entry point.**

### 3.1 Legacy Express HTTP/WebSocket & SQLite Simulator

| File / Entry Point | Role in Legacy Baseline | Quarantine Status & Regression Owner |
| --- | --- | --- |
| `server.ts` (`createTrainingServerApp`) | Express 4 HTTP + WS server serving `/api/office/*`, `/api/sms/*`, `/api/webhooks/telebirr`, `/api/webhooks/arifpay`, `/api/internal/mcp/*`, `/api/office/mcp/*`, `/ws`, and static `dist/` | **Quarantined — Legacy Test/Training Server.** Verified by `tests/unit/officeServerSecurity.test.ts`, `tests/integration/mcpEndToEnd.test.ts`, and `tests/e2e/playwright-webserver.ts` (`ad-prms.spec.ts`, `platform-audit.spec.ts`). |
| `server/officeStore.ts` (`OfficeSqliteStore`) | Local `node:sqlite` (`DatabaseSync`) state/ledger/OTP/upload persistence (`.data/adprms-office.db` / `OFFICE_DB_PATH`) | **Quarantined — Legacy SQLite Test Store.** Verified by `tests/unit/officeStore.test.ts` and `server.ts` tests. |
| `server/security.ts` | HMAC cookie signing, webhook signature verification, loopback bind resolution (`127.0.0.1`), Playwright rate-limit harness guard | **Quarantined — Legacy Server Security.** Used only by `server.ts` & `tests/unit/officeServerSecurity.test.ts`. |
| `package.json` scripts (`dev`, `start`, `build:server`) | Launches or bundles `server.ts` (`dist/server.js`) | **Quarantined Legacy Scripts.** Frontend-only Track 1 bundle builds via `vite build --outDir dist/client` (`build:frontend`). |
| `playwright.config.ts` & `tests/e2e/playwright-webserver.ts` | Spawns `server.ts` (`PORT=4173`, `ADPRMS_E2E_HARNESS=1`, SQLite `adprms-playwright.db`) for legacy `ad-prms.spec.ts` and `platform-audit.spec.ts` | **Quarantined — Legacy E2E Harness.** Preserved until AFTT-OS portal E2E specs replace residential coverage. |

### 3.2 Legacy Model Context Protocol (MCP) Bridge & Standalone Server

| File / Entry Point | Role in Legacy Baseline | Quarantine Status & Regression Owner |
| --- | --- | --- |
| `services/mcp/src/index.ts`, `server.ts`, `auth.ts`, `bridgeClient.ts`, `config.ts` | Standalone Streamable HTTP (`:3100/mcp`) and `stdio` MCP server forwarding signed bridge calls to Express (`package.json` `build:mcp`, `mcp:dev`, `mcp:stdio`) | **Quarantined — Legacy AD-PRMS MCP Infrastructure.** Verified by `tests/integration/mcpEndToEnd.test.ts` (`AT-01..AT-26`). Excluded from AFTT-OS Track 1. |
| `server/mcpBridge.ts`, `server/mcpRoutes.ts`, `server/mcpGovernanceStore.ts`, `server/mcpProjections.ts`, `server/mcpRbac.ts` | Express-side MCP bridge HMAC auth, SQLite token revocation & audit chain, read-only residential property projections | **Quarantined — Legacy Express MCP Bridge.** Zero AFTT portal dependency. |

### 3.3 Legacy Opt-In Supabase Schema, Auth & Sync Modules

| File / Entry Point | Role in Legacy Baseline | Quarantine Status & Regression Owner |
| --- | --- | --- |
| `supabase/config.toml` | Legacy local CLI config (`project_id = "ad-prms-supabase"`) | **Quarantined — Legacy Supabase Reference.** Unused by Track 1 and superseded for Track 2 by Django + PG 16 (`ADR-001` Option 1). |
| `supabase/migrations/202611230001_initial_schema_rls.sql`, `202611230002_mcp_oauth_clients_and_hook.sql` | Legacy AD-PRMS Supabase RLS tables (`mcp_oauth_clients`, `custom_access_token_hook`) | **Quarantined — Legacy DB Artifacts.** Verified structurally by static test `AT-22 & AT-26` in `mcpEndToEnd.test.ts`. |
| `src/lib/supabase.ts`, `src/services/supabaseAuthService.ts`, `src/services/supabaseDiagnosticsService.ts`, `src/services/supabaseWorkspaceService.ts` | Opt-in browser Supabase SDK clients gated behind `isTrainingSupabaseSyncEnabled()` (`VITE_APP_MODE=training && VITE_ENABLE_TRAINING_SUPABASE_SYNC=true`) | **Quarantined — Legacy Client Sync.** Tested by `tests/unit/supabaseWorkspaceService.test.ts`. Never imported by Track 1 AFTT modules. |
| `src/pages/OAuthConsentPage.tsx` (mounted at `/oauth/consent` in `src/App.tsx:263-278`) | Legacy Supabase OAuth 2.1 consent view for MCP clients | **Quarantined — Legacy OAuth Consent Route.** Tested by `tests/unit/oauthConsentPage.test.tsx`. Excluded from AFTT portal routes (`/` public, `/ops/*`, `/client/*`, `/fi/*`, `/admin/*`, `/verify`). |
| `vite.config.ts` (`supabase-vendor` chunk + `optimizeDeps`) | Vite vendor chunking for legacy `App.tsx` lazy imports | **Quarantined Build Config.** Kept while legacy `src/App.tsx` remains wired to tests. |

### 3.4 Legacy Client API, Gateway, SMS & Monolithic UI Modules

| File / Entry Point | Role in Legacy Baseline | Quarantine Status & Regression Owner |
| --- | --- | --- |
| `src/services/productionApiClient.ts`, `src/services/realtimeSyncClient.ts` | Legacy AD-PRMS REST/JWT/WebSocket client driven by `VITE_APP_MODE=production` / `VITE_API_BASE_URL` / `VITE_WS_BASE_URL` | **Quarantined — Legacy Production-Client Shim.** Verified by `tests/unit/productionApiClient.test.ts` & `frontendDeployConfig.test.tsx`. Never usable from Track 1 AFTT adapters or portals. |
| `src/services/telebirrGatewayService.ts`, `src/services/arifpayGatewayService.ts`, `src/services/smsNotificationService.ts` | Legacy residential rent sandbox triggers (`gateway.arifpay.org` sandbox config, SMS mock) | **Quarantined — Legacy Sandbox Gateway UI Services.** Verified by unit tests; Track 1 AFTT payment flows run strictly through `mockSyntheticAdapter.ts` without network requests. |
| `src/App.tsx`, `src/context/PrmsContext.tsx`, `src/pages/*`, `src/components/mobile/*` | Legacy 7.6k-line `PrmsContext` residential UI host & 22 legacy pages | **Quarantined — Legacy Regression UI.** Preserved for `app.test.tsx` & `tests/e2e/*` until WP-03 portal shell switchover. |

### 3.5 Dormant Track 2 Production Code & CI Workflows

| File / Entry Point | Role in Baseline | Status |
| --- | --- | --- |
| `backend/` (Django 5.1, PostgreSQL 16, Celery, Nginx, scripts) | Upstream AD-PRMS Django/PG16 backend baseline (`HRV-03`) | **Dormant — Track 2 Unauthorized.** Held unmodified while `ADR-001` remains unsigned `DRAFT` and before the 12 security gates are closed. |
| `.github/workflows/ci.yml` & `.github/workflows/deploy-vercel.yml` | Inherited CI pipeline (`quality-and-unit`, `backend-postgres-wp2`, `e2e-playwright`) and Vercel deploy workflow | **Inherited CI/CD Reference.** Preserved without modification in WP-02.1C; note `ci.yml` executes legacy pytest/e2e/lint suites cleanly when triggered in Linux CI. |

---

## 4. Technical Quarantine Controls Enforced in Code & CI Tests

1. **Runtime Track 1 Boundary Assertion ([runtimeBoundary.ts](file:///C:/Users/microsoft/Documents/00_Project_Control/Anhama_AFTT_OS/src/security/runtimeBoundary.ts) + [AfttProviders.tsx](file:///C:/Users/microsoft/Documents/00_Project_Control/Anhama_AFTT_OS/src/state/AfttProviders.tsx)):**
   - `assertTrack1PortalBoundary(adapter)` fails closed unless `adapter.adapterKind === 'MOCK_SYNTHETIC'` and `adapter.dataMode === 'SYNTHETIC_DEMO'`.
   - Exposes mandatory notices `AFTT_PERSONA_SWITCHER_NOTICE` (`"DEMO ROLE SWITCHER — NOT AUTHENTICATION"`) and `AFTT_CLIENT_CONTROL_NOTICE` (`"CLIENT-SIDE RBAC AND MAKER-CHECKER ARE DEMONSTRATION CONTROLS ONLY — NOT PRODUCTION SECURITY ENFORCEMENT."`) in [AuthPersonaContext.tsx](file:///C:/Users/microsoft/Documents/00_Project_Control/Anhama_AFTT_OS/src/state/AuthPersonaContext.tsx).
   - `AfttProviders` never reads `VITE_API_BASE_URL`, `VITE_WS_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_ENABLE_TRAINING_SUPABASE_SYNC`, or `productionApiClient`—even if residual env vars exist from legacy training runs.
2. **Zero-Network Synthetic Adapter ([mockSyntheticAdapter.ts](file:///C:/Users/microsoft/Documents/00_Project_Control/Anhama_AFTT_OS/src/adapters/mockSyntheticAdapter.ts) & [localStoragePersistence.ts](file:///C:/Users/microsoft/Documents/00_Project_Control/Anhama_AFTT_OS/src/adapters/localStoragePersistence.ts)):**
   - All Track 1 reads/writes operate purely on typed in-memory `AfttWorkspaceState` validated by [stateValidation.ts](file:///C:/Users/microsoft/Documents/00_Project_Control/Anhama_AFTT_OS/src/adapters/stateValidation.ts) and optionally stored in browser `localStorage` under `aftt_os_track1_synthetic_state_v1` (with explicit ephemeral disclosure when unavailable/failing). Zero `fetch`, `WebSocket`, `EventSource`, or payment/tax/bank network transport exists.
3. **Automated Vitest Quarantine Suite ([track1RuntimeQuarantine.test.ts](file:///C:/Users/microsoft/Documents/00_Project_Control/Anhama_AFTT_OS/tests/unit/track1RuntimeQuarantine.test.ts)):**
   - Statically scans every `.ts`/`.tsx` file under `src/types/`, `src/domain/`, `src/data/anhamaSyntheticSeed.ts`, `src/adapters/`, `src/security/`, `src/state/` (and future `src/portals/`, `src/features/`) to block imports from quarantined Express, SQLite, MCP, Supabase, `productionApiClient`, gateway services, `PrmsContext`, or `backend/`.
   - Blocks `fetch(`, `new WebSocket`, `XMLHttpRequest`, `navigator.sendBeacon`, `indexedDB`, and vendor endpoints inside Track 1 modules.
   - Verifies quarantined legacy baseline files remain present on disk (preventing silent test/infra deletion prior to replacement).
   - Verifies runtime `assertTrack1PortalBoundary()` enforcement and disclosure notices.
