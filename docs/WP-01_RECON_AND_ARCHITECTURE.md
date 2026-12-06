# AFTT-OS WP-01 — Repository Reconnaissance, Hygiene Audit & Architecture Baseline

**Date:** `2026-12-06`
**Work Package:** `WP-01` (Discovery, Reconnaissance, Canonical Private Repository Setup, Baseline Audit)
**Status:** Complete pending ChatGPT (Engineering Team Lead & Technical Acceptance Authority) review (`ACCEPT` / `ACCEPT WITH CONDITIONS` / `REJECT`). **WP-02 has NOT started.**

---

## 1. Evidence Provenance & Verification Discipline

| Category | Items |
| --- | --- |
| **Independently Verified in WP-01** | GitHub repo creation & `PRIVATE` setting (`abeselomchernet/anhama-aftt-os`); live `git ls-remote` & GitHub API SHAs for all 10 source repositories; absence of `LICENSE` files across all 9 active source repos (`404`); full 320-file inventory & git history secret/PII scan of `Final-AD-PRMS` (`89124bb51d32e90710b878cca9b669a9ee814327`); image/source inspection of `public/assets/aistudio/*`, `src/data/oromifaContractTemplate.ts`, `src/components/tax/TaxAndAttachmentSamples.tsx`, `services/mcp/src/config.ts`, `src/utils/exportDownload.ts`, `backend/` Django/PG16 apps; `npm ci`, `npm audit`, `npm run lint`, `vitest run`, `npm run build:frontend`, `npm run build`, `playwright test`, `python -m compileall -q backend`, `pytest` collection failure; file-level inspection of `Phygital` (`DOC01`, `partnerCapabilityContract.ts`, `cashFleetPlanning.ts`), `corridor-intelligence` (`corridor.ts`), `Corridor-Intelligence-MVP` (`shipment-audit.ts`, `schema/index.ts`), `metamegn-command-center-demo` (`money.ts`, `reconciliation.ts`, `MockAdapter.ts`), `model6-demo` (`READINESS.md`, `calculations.ts`), `kentiq-alpha-engine` (`cryptoService.ts`, `SecureDataUpload.tsx`), and `Verified-Evidence-Platform` (`openapi.yaml`, `schema/index.ts`, `routes/index.ts`). |
| **Inherited from Supplied Research (Not Runtime-Tested Here)** | Upstream CI #508 pass claims in `Phygital DOC01`; `Final-AD-PRMS` PostgreSQL 16 Ubuntu CI behavior (`backend/tests/*` and `verify_wp2_postgres.py` were statically audited here, NOT executed against PG16 locally because Django and PostgreSQL are absent in this Windows environment); `Metamegn-Command-Center` (`ac0f6a7943`) private file diffs beyond tree listing; `KentiQ` runtime crypto behavior (`PENDING SECURITY AUDIT`). |

> Static inspection is **not** a completed runtime or security test.

---

## 2. AD-PRMS Source Inspection: Residential Isolation & Refactor Inventory

### 2.1 Residential / Property-Specific Modules to Remove or Isolate (Track 1 WP-02/WP-03 & Track 2)

| Upstream AD-PRMS Path | Domain Content | WP-01 Status | Target Disposition (WP-02+) |
| --- | --- | --- | --- |
| `src/pages/PropertyPortfolioPage.tsx` (1,085 lines) | Residential/commercial buildings, units, floors, sqm | Retained in WP-01 baseline to preserve baseline compilation/tests | Replace with `src/features/fleet-projects/` (Hitachi machinery, EV trucks, Civil projects) |
| `src/pages/TenantsLeasesPage.tsx` (1,008 lines) | Residential/building tenants & unit leases | Retained in WP-01 baseline | Replace with `src/features/rentals-billing/` (Equipment/EV contracts, min hours, standby) |
| `src/pages/RentalApplicationsPage.tsx` | Building unit tenant applications | Retained in WP-01 baseline | Replace with Public Lead triage & Customer/FI onboarding |
| `src/pages/OwnersEntitiesPage.tsx` | Multi-building property owners | Retained in WP-01 baseline | Replace with `OperatingEntity` (`OWN-ANHAMA-TRADING`, `PRJ-CIVIL-DIV`) + Tenant/Bank scopes |
| `src/pages/RentCollectionsPage.tsx` (1,511 lines) | Monthly rent invoices & unit payments | Retained in WP-01 baseline | Decompose into `/ops` Billing/Recon & `/client` `ClientPaymentSubmission` |
| `src/components/mobile/TenantMobileApp.tsx` (2,600 lines) | Monolith tenant apartment mobile app | Retained in WP-01 baseline | **Retire monolith**; build modular `ClientMobilePwaShell.tsx` (`/client/*`) |
| `src/components/mobile/OwnerMobileApp.tsx` (1,044 lines) | Property owner out-of-office mobile app | Retained in WP-01 baseline | Decompose executive alerts into `/ops` + `/fi` |
| `src/data/seedData.ts` (2,467 lines), `extendedSeedData.ts` (1,087 lines), `hidarWorkedMonth.ts` (1,267 lines) | Residential property/building synthetic data | Retained in WP-01 baseline | Replace with `src/data/anhamaSyntheticSeed.ts` (`6` fleet units, `2` imports, `1` export, `5` parts SKUs, `DATA_MODE=SYNTHETIC_DEMO`) |
| `backend/apps/portfolio/*` (`Property`, `Building`, `Unit`, `TenantProfile`, `Lease`, `PartyIdentity`) | Real-estate schema + hardcoded `Abdulwehab Dekebo` | Statically audited; quarantined in `backend/` | **Replace in Track 2** (after `ADR-001` & Phase 0) with `fleet`, `corridor`, `rentals`, `financing`, `yard` Django apps |
| `backend/templates/adprms_prod/*` | AD-PRMS sample Django+htmx templates | Statically audited; quarantined in `backend/` | **Replace in Track 2** with `aftt_prod/*` Django Templates + htmx + Alpine.js if `ADR-001` Option 1 is signed |

### 2.2 Large Monoliths Requiring Decomposition (Never Copy Blindly)
- `src/context/PrmsContext.tsx` (`7,647` lines) -> Split into `AuthPersonaContext`, `FleetProjectStore`, `CorridorTradeStore`, `FinancingTelemetryStore`, `FinanceLedgerStore`.
- `src/components/mobile/TenantMobileApp.tsx` (`2,600` lines) -> Split into focused `/client/*` PWA views (`ClientMobilePwaShell.tsx`).
- `src/components/finance/FinanceLedgerTabs.tsx` (`1,783` lines) -> Decompose into tabular sub-components under `src/features/finance-tax/`.

### 2.3 Reusable Components Identified
- `src/components/layout/AppShell.tsx` (1,183 lines) — Tailwind design tokens, bilingual `EN/AM` switch, Ethiopic/responsive frame (adapt to 5 surface shells + `DEMO ROLE SWITCHER — NOT AUTHENTICATION` banner).
- `src/components/leases/OromifaContractBuilder.tsx` + `src/data/oromifaContractTemplate.ts` — Multilingual contract clause structure (already stripped of real PII/scans in WP-01; adapt from building rental to equipment/min-hours/standby clauses in WP-05).
- `src/components/ui/DocumentUploadField.tsx` — Client SHA-256 hashing & file validation (`JPEG/PNG/WEBP/PDF <= 10 MB`); adapt entity types for customs/hour-meter/payment-slip evidence.
- `src/utils/paymentQr.ts` — Telebirr/ArifPay/CBE slip QR parsing + WebCrypto HMAC signing (remove Node `crypto` browser externalization warning).
- `src/utils/exportDownload.ts` — Pure client CSV/XLSX/PDF export generator (**must fix CSV formula-injection neutralization** for `=`, `+`, `-`, `@`, `\t`, `\r` before reuse).
- `src/utils/sanitize.ts` — `DOMPurify` HTML/text sanitization wrappers.
- `src/utils/formatting.ts` & Ethiopic calendar/i18n helpers (`src/data/i18n.ts`).
- `src/policies/rbac.ts` — SoD pattern reference (redesign around AFTT-OS 11-persona matrix across `/`, `/ops`, `/client`, `/fi`, `/admin`).
- `backend/apps/ledger/services.py` & `backend/apps/governance/models.py` — Hash-chained audit event & 3-way deposit tie-out patterns (remediate 12 security gates before Track 2).

---

## 3. Proposed Consolidated AFTT-OS Directory Structure (`anhama-aftt-os`)

```text
anhama-aftt-os/                        # Strictly PRIVATE canonical Git repository
├── docs/
│   ├── AFTT_OS_PROTOTYPE_MASTER_BLUEPRINT.md
│   ├── Anhama_Trading_PLC_Operations_Concept_Note_v3.{pdf,docx}
│   ├── Anhama_Partner_Bank_Credit_Brief.{pdf,docx}
│   ├── GITHUB_REPOS_AND_AUDIT_LINKS.md
│   ├── harvest-register.md            # Commit-pinned provenance, licence, security & test log
│   ├── ADR-001_PRODUCTION_UI_STACK.md # DRAFT — Signature required before Track 2 UI build
│   ├── WP-01_RECON_AND_ARCHITECTURE.md
│   ├── RUNBOOK.md                     # (Planned WP-08 / Pre-Track 2)
│   └── upstream-adprms/               # Archived AD-PRMS reference ADRs (read-only provenance)
├── src/                               # TRACK 1: Disposable Synthetic Prototype (React 19 + Vite + TS)
│   ├── types/                         # common.ts (Cents), fleet.ts, finance.ts, corridor.ts, telemetry.ts, publicSite.ts, admin.ts
│   ├── adapters/                      # Explicit MOCK / SYNTHETIC adapter interfaces + localStorage reset store
│   ├── portals/                       # PublicSiteShell, OpsPortalShell, ClientMobilePwaShell, FiPortalShell, AdminConsoleShell
│   ├── state/                         # AuthPersonaContext, FleetProjectStore, CorridorTradeStore, FinancingTelemetryStore, FinanceLedgerStore
│   ├── features/                      # public-storefront, executive, fleet-projects, rentals-billing, ev-fleet, financing-fi, corridor, yard-parts-pos, finance-tax, verification-portal, sysadmin
│   ├── security/                      # rbac.ts, sanitizeExport.ts (CSV formula escape + DOMPurify)
│   └── data/                          # anhamaSyntheticSeed.ts (strict DATA_MODE=SYNTHETIC_DEMO)
├── backend/                           # TRACK 2: Dormant until ADR-001 signed & Gates 1-12 remediated (Django 5.1 + PG16 + htmx + Alpine.js)
└── tests/                             # Vitest + cross-platform Playwright (Track 1) + Pytest PG16 (Track 2)
```

---

## 4. Unresolved Architecture, Security, Licence & Phase 0 Decisions

1. **ADR-001 Unsigned (`DRAFT`):** Technical & Architecture Owner and Security Reviewer must sign Option 1 (**Django Templates + htmx + Alpine.js**) or submit an amended SPA contract before Track 2 begins.
2. **Track 1 vs Track 2 Boundary & Legacy Express/SQLite/MCP Pruning:** Confirm in WP-02 whether Express (`server.ts`), SQLite (`officeStore.ts`), `supabase/`, and `services/mcp/` are retired from Track 1 (in favor of pure React + `MOCK`/`SYNTHETIC` adapter + `localStorage` reset store) so Windows SQLite `EBUSY` and `cross-spawn` issues do not carry forward unnecessarily.
3. **Production MVP Wedge Selection (Phase 0 Gate):** Confirm **Option B** (Rentals/Hour Logs/Maker-Checker/EMCR Dossier — requires named pilot machine, operator, contract owner, client site supervisor, finance checker, bank reviewer, and signed pilot participation) vs **Option A fallback** (Import/LC Corridor + expiring `/verify` Data Room).
4. **Repository Licence & IP Assignment:** All 9 inspected source repositories lack a `LICENSE` file (`404`). Record formal ownership/licence assignment from Abeselom Girum Chernet / Wishland Networking PLC to `anhama-aftt-os` before external collaborator onboarding.
5. **12 Production Security Blockers (Before Real Data Enters Track 2):**
   - `aftt_app` `NOSUPERUSER NOBYPASSRLS` enforcement + startup fail-closed check (fix `init_wp2_roles.sql` & `docker-compose.prod.yml`).
   - Fail-closed Redis/Postgres prod settings (remove silent `LocMemCache`/`InMemoryChannelLayer`/`sqlite3` fallback in `settings/prod.py`).
   - Nginx TLS `443` termination & `SECURE_SSL_REDIRECT=True` (`nginx.conf` currently port `80` only).
   - `SECURITY DEFINER` RLS resolver inside `@transaction.atomic` for webhooks (`gateways/views.py`) & Celery tasks (`governance/tasks.py`, `notifications/tasks.py`).
   - Real encrypted `pg_dump` + restore drill replacing fake `BackupSnapshotRecord` creation (`governance/tasks.py:23-30`).
   - Remove `?token=` WebSocket query-string auth (`realtime/middleware.py:35-38`).
   - Path-traversal normalization & `head_object` verification on document uploads (`documents/views.py`) + mandatory EXIF GPS stripping verification.
   - CSV formula-injection neutralization (`exportDownload.ts:174-180`).
   - Strict role-based permissions on `PostJournalApiView` & Maker-Checker enforcement (`ledger/views.py:153`).
   - Build audited client-side offline storage encryption (Gate 7 — Phygital's IndexedDB is plaintext; KentiQ crypto is unaudited).
   - Build fresh high-entropy, expiring, recipient-scoped, rate-limited `/verify` token service (Gate 12 — `Verified-Evidence-Platform` has no token code).
   - Lock `TaxRulePack` to `NON_FISCAL_DRAFT_ONLY` pending external CPA & Ministry of Revenues Directive `1142/2026` EIMS sign-off + FX conversion precision policy (`ROUND_HALF_UP`, rate source, rate date).
6. **Tooling & Supply-Chain Remediations:** Fix Windows `EBUSY` SQLite test cleanup, cross-platform `playwright.config.ts` env setup (no inline `NODE_ENV=production`), `npm audit` vulnerabilities (`cross-spawn` critical, `glob`/`minimatch` moderate via `vite-plugin-pwa`), `pip-audit` + pinned `backend/requirements.lock`, and `jsdom@31` Node engine mismatch (`>=22.22.2` vs local `v22.20.0`).
