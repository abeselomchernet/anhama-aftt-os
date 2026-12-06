# AFTT-OS v3.3 (Draft) — Complete Prototype Master Blueprint (`Anhama Trading PLC`)

> - **Document Purpose:** Internal engineering, domain-model, full-surface UI/UX (Public Website + Internal Ops + Customer PWA + Partner FI + SysAdmin), three-sided credit-rail, and security blueprint to build **Anhama Fleet, Trade, Construction & Asset-Finance Operations System (`AFTT-OS`)** by harvesting tested modules from six repositories into **one canonical private workspace** — synced with **[Anhama_Trading_PLC_Operations_Concept_Note_v3.pdf](./Anhama_Trading_PLC_Operations_Concept_Note_v3.pdf)** and **[Anhama_Partner_Bank_Credit_Brief.pdf](./Anhama_Partner_Bank_Credit_Brief.pdf)**.
> - **Date:** `2026-12-06` (`v3.2` — adds Public Website `/`, `/fleet`, `/ev-trucks`, `/verify`, Organization System Administrator `/admin/*` & Platform DevOps boundary, Role 10/11 RBAC SoD, `PublicCatalogListing` / `PublicInquiryLead` / `AdminDeviceAndTokenSession`, and Security Gate 12)
> - **v3.3 Change Note (`2026-12-06`):** Adds **Agricultural Machinery** (tractors, harvesters, seasonal-aware repayment and alerts) and a stronger **Export Trade-Finance & Traceability** module (see §5.1 items 5b/5c, §6.5, §7 v3.3 seeds, §8.1). Also applies three fixes from the v3.3 patch: EV charging cost becomes three scenarios instead of one `~3–16.5 ETB/kWh` figure; the `VENDOR_INSTALLMENT_PILOT` lending model is removed pending Ethiopian legal advice; Flow C battery `SoH` is aligned to `97%`. **The Concept Note and Bank Brief still read v3.2 and must be updated to match before external use.**
> - **Target Counterparty Baseline:** **Anhama Trading PLC** (`Bole Sub-City, Kebele 72, Addis Ababa`) — *Initial Baseline Subject to Phase 0 Direct Verification*
> - **External vs. Internal Separation Rule:** Repository provenance, commit hashes, audit cleanups, and internal refactor notes stay **strictly inside this engineering blueprint**. Client-facing deliverables (`Anhama_Trading_PLC_Operations_Concept_Note_v3.pdf` and `Anhama_Partner_Bank_Credit_Brief.pdf`) present clean commercial value and unified AFTT-OS modules only.
> - **Source Repositories Consolidated (Internal Reference Only):**
>   1. `Final-AD-PRMS-Training-Simulation-Architecture-Reference` (`main` @ `d8e555f7d4`)
>   2. `Phygital-rural-Agent-Hub` (`main` @ `f595c5735c`)
>   3. `corridor-intelligence` (`main`) & `Corridor-Intelligence-MVP` (`replit-agent`)
>   4. `kentiq-alpha-engine` (`main`)
>   5. `model6-demo` (`codex/clean-demo`)
>   6. `Metamegn-Command-Center` (`main`) & `Verified-Evidence-Platform` (`main`)
> - **Scope & Evidence Discipline:** Every data record in **Track 1 (Prototype)** MUST remain explicitly flagged `DATA_MODE=SYNTHETIC_DEMO` with zero unverified claims of live banking, Ministry of Revenues (`EIMS`/`INSA`), or production settlement. Real company data enters **Track 2** only after Phase 0 verification and security gate closure (§8).

---

## 1. Strategic Build Model & Concept Note v3.2 Alignment

Do **NOT** create another greenfield repository (`#66`) from scratch. Clone **`Final-AD-PRMS`** into one **strictly Private** canonical repository (e.g., `anhama-aftt-os`), normalize its React/Vite/Tailwind UI shell as the single CSS host, prune bloat cleanly, and transplant harvested domain modules around **one shared entity ID chain**.

### 1.1 Two Execution Tracks & Three-Sided Rail Positioning
AFTT-OS is positioned commercially as a **three-sided asset-trust and financing rail** connecting **(1) End Customers** (*Rent-to-Own Credit Passport*, dispute-free hour billing, EV fuel savings `~3–16.5 ETB/kWh` vs. `~180.46 ETB/L` mid-2026 diesel), **(2) Anhama Trading PLC** (*upfront bank-funded equipment proceeds, plugged rental/civil/parts leakage, FX-to-LC coupling, fee-based Service & Remarketing Backstop*), and **(3) Financial Institutions** (*zero-typo `Proclamation 1147/2019` Art. 30 EMCR serials, DBE `<= 15%` commissioning / `>= 20%` down-payment dossiers, automated `14d` idle / `250h` service / EV thermal covenant triggers, strict Lender vs. Supplier separation*).

| Track | Goal & Concept-Note Phasing | Runtime Stack | Audience & Exit Criteria |
| --- | --- | --- | --- |
| **Track 1: Interactive Sales & Discovery Prototype** | **Weeks 1–2 (`10–14` days)** — Scope locked strictly to **4 Hero Flows** + **1-Click `DemoPersonaSwitcher`** | **Pure React 19 + Vite + TypeScript + IndexedDB/`localStorage` Seed Store** *(zero throwaway Express backend; direct bridge to Track 2 TS UI)* | Live laptop/private-URL walkthrough for Habtamu Alemayehu, Masresha Gizaw, and Partner Bank credit officers across `[SYNTHETIC DEMO]` Anhama scenarios (including 5-unit sample collateral pack). |
| **Track 2: Phased Production Pilot (`Phase 0 -> 3`)** | **Phase 0 (`Weeks 1–2`: Discovery)** -> **Phase 1 Wedge (`Weeks 3–10`: Option A OR Option B)** -> **Phase 2 (`Weeks 11–18`)** -> **Phase 3 (`Months 5–6+`)** | **Django 5.1 + PostgreSQL 16 + Celery + Channels/Daphne** *(single production backend)* | **Never launch 6 modules at once.** Start with one high-relief 8-week wedge (**Option A:** *Import/LC Corridor Vault + Tender Data Room* OR **Option B:** *Hitachi Rental Contracts, Offline Hour-Logs & Partner Bank Credit Dossiers*), then layer civil costing, yard parts POS, EV telemetry, CPA-gated GL/Tax (`1341/2024`, `1395/2025`, `1142/2026`), and optional Phase-3 OEM-cleared PAYG. |

### 1.2 Concept Note v3.2 & Bank Brief Traceability Matrix
| External Doc Section / Experience | Engineering Feature Folder(s) | Surface Shell (`src/portals/`) | Core Domain Interfaces (§5.1) |
| --- | --- | --- | --- |
| **Module 1:** Fleet Leasing, Civil Projects, Customer PWA & Rent-to-Own | `fleet-projects/`, `rentals-billing/` | `/ops/*`, `/client/*` | `EquipmentOrVehicleAsset`, `CivilConstructionProject`, `RentalOrFinanceContract`, `AssetTelemetryOrHourLog`, `RentToOwnCreditPassport`, `BorrowerDataShareConsent`, `ServiceBookingRequest` |
| **Module 2:** Partner Bank Portal, EMCR/DBE Pack & 3-Level Escalation | `financing-fi/` | `/fi/*` (`Analyst` + `Approver`) | `MachineryLoanFacility`, `EmcrCollateralDossier`, `BankCovenantAlert`, `RemarketingBackstopCase` |
| **Module 3:** EV & Commercial Truck (`HS 87046090`) TCO & Battery SoH | `ev-fleet/`, `public-storefront/`, `financing-fi/` | `/ev-trucks`, `/client/*`, `/fi/*` | `EquipmentOrVehicleAsset.evSpecs`, `EvTcoUnderwritingProjection`, `PublicInquiryLead` |
| **Module 4:** Import/LC Corridor Vault & Coffee/Sesame Export FX | `corridor/`, `public-storefront/` | `/ops/*`, `/exports` | `ImportShipment`, `AgriExportLot`, `PublicInquiryLead` |
| **Module 4 (v3.3 extension):** Export Trade-Finance Pack & Lot Traceability | `export-trade-finance/`, `corridor/` | `/ops/*`, `/fi/*` (trade-finance scope), `/exports` | `ExportLotTraceRecord`, `ExportTradeFinancePack`, `AgriExportLot` |
| **Module 1 (v3.3 extension):** Agricultural Machinery (tractors, harvesters, farmer-union rentals) | `agri-machinery/`, `rentals-billing/`, `financing-fi/` | `/ops/*`, `/client/*`, `/fi/*` | `EquipmentOrVehicleAsset.agriSpecs`, `AgriSeasonalRepaymentPlan`, `ServiceBookingRequest` |
| **Module 5:** Gerji/Anbessa Yard Spare Parts (`HS 8421/8431`) & Slip Recon | `yard-parts-pos/`, `rentals-billing/` | `/ops/*`, `/client/*` | `SparePartSku`, `ClientPaymentSubmission`, `ServiceBookingRequest` |
| **Module 6a:** Public Storefront & Opaque Verification Data Room | `public-storefront/`, `verification-portal/` | `/`, `/fleet`, `/verify` -> `/portal/*` | `PublicCatalogListing`, `PublicInquiryLead`, `PermitOrComplianceRecord` |
| **Module 6b:** Asset Ledger, Statutory Tax Drafts & System Admin | `finance-tax/`, `sysadmin/` | `/ops/*`, `/admin/*` | `AdminDeviceAndTokenSession`, PG16 Double-Entry Ledger, 3-Way Deposit/Escrow, CPA-gated `TaxRulePack` |

---

## 2. Unified System Architecture & End-to-End Entity Flow

Every module shares **one canonical asset & shipment lineage** (`Shipment -> Landed Cost -> Asset -> Allocation -> Billing/Loan -> Journal`) so customs files, machine hours, spare parts, loan installments, and accounting depreciation never drift apart.

```mermaid
flowchart LR
    subgraph PUBLIC["Public Corporate Website (/, /fleet, /ev-trucks, /verify)"]
        WEB["Public Catalog & EV Savings Estimator (Zero Operational DB Read)"]
        LEAD["PublicInquiryLead (Rental / EV Loan / Parts / Export RFQ)"]
        VERIFY["/verify Token Entry Gate (Opaque High-Entropy Token)"]
    end

    subgraph CORRIDOR["Corridor & FX Layer (corridor-intelligence + E1/E2)"]
        IMP["ImportShipment (B/L, LC/CAD, Customs Cert)"]
        EXP["ExportLot (Coffee / Humera Sesame HS 12074000)"]
        TFPACK["ExportTradeFinancePack (Lot Trace + Bank-Ready Export Docs)"]
    end

    subgraph CORE["Unified Asset & Site Layer (AD-PRMS Refactored + New Models)"]
        ASSET["EquipmentOrVehicleAsset (Hitachi / Bulldozer / Light & Heavy EV Truck)"]
        PROJ["CivilConstructionProject (Road / Bridge / Tunnel Cost Center)"]
        CONTRACT["RentalOrFinanceContract (Min Hrs, Standby %, Project vs Client)"]
        PARTS["SparePartsInventorySku (HS 8421 Filters, HS 8431 Parts)"]
        AGRIPLAN["AgriSeasonalRepaymentPlan (Bank-Approved Season Calendar)"]
    end

    subgraph FIELD["Telemetry, Customer Sign-Off, Rent-to-Own & FI Portal (KentiQ + Enawuga + Model6)"]
        IO["AssetTelemetryLog (Offline Hour-Meter / GPS / EV Battery SoH & kWh)"]
        SIGNOFF["ClientSupervisorSignOff (Mobile /client PWA · 24-48h SLA)"]
        DISPUTE["HourDisputeReview (HR-01 CAS + Photo + Maker-Checker)"]
        R2O["RentToOwnCreditPassport (6-12 Mo Rental Record -> Bank Lease File)"]
        CONSENT["BorrowerDataShareConsent (Explicit OTP / Expiry Grant)"]
        FI["FI Portal /fi (Analyst + Approver · EMCR Dossier & CovenantAlerts)"]
        REMKT["Service & Remarketing Backstop (Default Refurbish & Resale for Banks)"]
        PAYG["Covenant Status & Optional Phase-3 OEM-Cleared JWS Control"]
    end

    subgraph LEDGER["Treasury, Yard POS & Evidence (AD-PRMS PG16 + Metamegn + Verified-Evidence)"]
        CLIENT_PAY["ClientPaymentSubmission & ServiceBooking (/client -> Yard/Finance)"]
        POS["YardCounterShift & BankSlipRecon"]
        GL["Double-Entry Ledger (Decimal, 3-Way Deposit/Escrow, Depreciation 5900/1220)"]
        TAX["CPA-Gated TaxRulePack (VAT 1341/2024, 3% WHT, 1395/2025, EIMS Dir 1142/2026)"]
        PORTAL["Bank & Tender Verification Portal (Expiring Share Tokens)"]
    end

    subgraph ADMIN["System Admin & Security Plane (/admin/*)"]
        SYSADMIN["Org SysAdmin (RBAC, Tenant Setup, Tablet Wipe, CMS, Audit Chain)"]
    end

    ASSET -->|"Curated Spec Only"| WEB
    WEB --> LEAD
    LEAD -->|"Triage"| CONTRACT
    LEAD -->|"EV / Loan Pre-Qual"| FI
    VERIFY --> PORTAL
    IMP -->|"Landed Cost + Customs Cert"| ASSET
    ASSET -->|"External Lease"| CONTRACT
    ASSET -->|"Internal Transfer"| PROJ
    ASSET -->|"Yard Stock Issued"| PARTS
    ASSET -->|"Agri Machinery"| AGRIPLAN
    AGRIPLAN -->|"Seasonal Schedule + In-Season Idle Rules"| FI
    CONTRACT --> IO --> SIGNOFF --> DISPUTE --> GL
    CONTRACT --> R2O --> CONSENT --> FI
    CONTRACT --> CLIENT_PAY --> POS --> GL
    ASSET --> FI --> PAYG --> GL
    FI --> REMKT --> GL
    PARTS --> POS
    EXP -->|"FX Proceeds vs LC Queue"| IMP
    EXP --> TFPACK
    TFPACK -->|"Bank-Ready Export Dossier"| FI
    GL --> TAX
    ASSET --> PORTAL
    IMP --> PORTAL
    SYSADMIN -.->|"RBAC & Key Governance (Zero Financial Mutation)"| GL
    SYSADMIN -.->|"Token & Device Control"| VERIFY
```

---

## 3. Complete Module Harvest & Pruning Manifest

### 3.1 Exact Code Assets to Keep vs. Leave Behind

| Source Repo | Harvest Into AFTT-OS | Target Path in `anhama-aftt-os` | Explicitly Leave Behind |
| --- | --- | --- | --- |
| **`Final-AD-PRMS`** (`main @ d8e555f7d4`) | `OromifaContractBuilder.tsx`, `DocumentUploadField.tsx`, `MaintenanceTicket`, `FinanceLedgerTabs.tsx` *(decomposed)*, `exportDownload.ts` *(fix CSV escape)*, `paymentQr.ts`, Ethiopic calendar & Amharic i18n, `AppShell.tsx`, `server/security.ts` *(rules ported to `src/security/` + Django)*, and `backend/apps/*` (Django + PG16 core). | `src/features/rentals-billing/`, `src/features/finance-tax/`, `backend/apps/*` | Residential landlord copy (`apartment`, `Test Owner Alpha`), `Paste_November_*` CI logs, hardcoded `vzjojdnttsfdwynumxtv` Supabase fallback URL, `PrmsContext.tsx` 7.6k-line monolith, and throwaway Express/SQLite simulator API in Track 1. |
| **`corridor-intelligence` & `Corridor-Intelligence-MVP`** | `lib/db/src/schema/corridor.ts`, `api.schemas.ts` (`Role`, `ShipmentStatus`, `DocumentStatus`, `Sensitivity`, `ShareAudience`, `AssignmentStatus`, `IncidentSeverity`), `routes/corridor.ts`, `routes/shipment-audit.ts`. | `src/features/corridor/`, `backend/apps/corridor/` *(Track 2)* | Clerk Auth Express middleware, Replit artifact tooling, in-memory audit `Map` (persist to IndexedDB/`localStorage` in Track 1, PG16 `corridor_shipmentauditevent` in Track 2). |
| **`Phygital-rural-Agent-Hub`** (`main @ f595c5735c`) | `partnerCapabilityContract.ts`, `partnerOnboarding.ts`, `cashFleetPlanning.ts`, `hubOperatorDeviceReadiness.ts`, `KentiqPayg.tsx` *(soft covenant alert workflow first; Phase-3 OEM-cleared PAYG opt.)*, offline outbox pattern (`CTX-01`), Human Review 6-state CAS (`HR-01`/`HR-02`), `E1–E2` origination model. | `src/domain/fiBoundary/`, `src/features/rentals-billing/`, `src/features/financing-fi/`, `src/features/corridor/` | MFI rural agent liquidity formulas (`NLC`/`LCI`), `PartnerFI Gamma` copy, `POST /api/demo/session/start` unauthenticated flow. |
| **`kentiq-alpha-engine`** (`main`) | `UnderwriterWorkspace.tsx`, `FieldInspectionModal.tsx`, `AdverseRatingDisputeModal.tsx`, `SimulatedIoT.tsx`, `LoRaWANBridgeTerminal.tsx`, `TelemetryDebugger.tsx`, `SecureDataUpload.tsx` (`AES-256-GCM` + `ECDSA P-256` + `PBKDF2`). | `src/features/ev-fleet/`, `src/features/financing-fi/`, `src/security/webcryptoVault.ts` | Simulated IPFS pinning, PoA BFT consensus validator mocks, `CRScore.sol` / Web3 wallet flows, Gemini AI mock inference. |
| **`model6-demo`** (`codex/clean-demo`) | `calculations.ts`, `evidence-export.ts`, `contracts.ts` (explainable utilization/repayment score + structured EMCR/bank credit PDF/JSON exports). | `src/features/financing-fi/` | `chaincode/reputation_cc/`, IBM Fabric artifacts, investor securitization screens. |
| **`Metamegn` + `Verified-Evidence`** | `POS.tsx`, `Reconciliation.tsx`, `Ledger.tsx` (yard shift counting, CBE/Telebirr slip reconciliation, exception queue); verification dossier cards & expiring share tokens. | `src/features/yard-parts-pos/`, `src/features/verification-portal/` | Sample fintech merchant disclaimers/copy. |

---

## 4. Consolidated Target Directory Structure (`anhama-aftt-os`)

Split `PrmsContext.tsx` (currently `7,647` lines) and god components (`TenantMobileApp` `2,600` lines, `FinanceLedgerTabs` `1,783` lines) cleanly from Day 1:

```text
anhama-aftt-os/                        # Strictly PRIVATE Git repository
├── docs/
│   ├── AFTT_OS_PROTOTYPE_MASTER_BLUEPRINT.md
│   ├── RUNBOOK.md                     # Incident, DB recovery & backup verification SOP (fixes AD-PRMS L-1)
│   └── GOVERNANCE_AND_TAX_SIGNOFF.md  # Phase 0 data baseline & external CPA sign-off register (Rules 1-21)
├── src/
│   ├── types/
│   │   ├── common.ts                  # Branded Cents, MachineId, ShipmentId, OwnerOrEntityId, Discriminated Approvals
│   │   ├── fleet.ts                   # EquipmentOrVehicleAsset, CivilConstructionProject, SparePartSku, PermitOrComplianceRecord, ServiceBookingRequest
│   │   ├── finance.ts                 # RentalOrFinanceContract, MachineryLoanFacility, EvTcoUnderwritingProjection, RentToOwnCreditPassport, BorrowerDataShareConsent, ClientPaymentSubmission, EmcrCollateralDossier, BankCovenantAlert, RemarketingBackstopCase
│   │   ├── corridor.ts                # Harvested Zod/Orval schemas: ImportShipment, AgriExportLot, Document, Share, Incident
│   │   ├── telemetry.ts               # AssetTelemetryOrHourLog, EvBatteryHealthSnapshot, PaygUnlockToken, FieldInspection
│   │   ├── agri.ts                    # AgriSeasonalRepaymentPlan, agriSpecs helpers (v3.3)
│   │   ├── exportFinance.ts           # ExportLotTraceRecord, ExportTradeFinancePack (v3.3)
│   │   ├── publicSite.ts              # PublicCatalogListing, PublicInquiryLead (zero internal FKs or PII leaks)
│   │   └── admin.ts                   # AdminDeviceAndTokenSession, RbacRoleGrant, SystemHealthSnapshot
│   ├── portals/                       # Five role/surface-isolated shells built on shared Tailwind/AppShell tokens
│   │   ├── PublicSiteShell.tsx        # / /fleet /ev-trucks /exports /tenders /verify — Official storefront & token gate
│   │   ├── OpsPortalShell.tsx         # /ops/* — Desktop-first HQ, Corridor, Yard & Accounting command center
│   │   ├── ClientMobilePwaShell.tsx   # /client/* — Mobile-first bilingual Contractor/Supervisor PWA
│   │   ├── FiPortalShell.tsx          # /fi/* — Institutional Partner Bank / DBE / SACCO underwriting & monitor desk
│   │   └── AdminConsoleShell.tsx      # /admin/* — Org SysAdmin IAM, tenant onboarding, tablet kill-switch & audit monitor
│   ├── state/                         # Split stores (replaces 7.6k-line PrmsContext monolith!)
│   │   ├── AuthPersonaContext.tsx     # 11 Persona rows across 5 surfaces + DemoPersonaSwitcher + strict RBAC matrix
│   │   ├── FleetProjectStore.tsx      # Assets, Civil Projects, Maintenance/ServiceBooking & Parts SKU Inventory
│   │   ├── CorridorTradeStore.tsx     # Imports (LC/BL/Customs) + Coffee/Sesame Exports + Audit Trail
│   │   ├── FinancingTelemetryStore.tsx# FI Co-Lending (Analyst+Approver), EMCR, EV TCO, Covenant Ladder, Remarketing, R2O & Consent
│   │   └── FinanceLedgerStore.tsx     # Billing, Dual-SignOff Disputes (HR-01), ClientPaymentSubmission, Double-Entry GL, Yard POS, Tax
│   ├── features/
│   │   ├── public-storefront/         # Corporate landing, fleet/EV/parts showcase, Diesel-vs-EV estimator, /verify gate
│   │   ├── executive/                 # CEO Command Center (Habtamu view) + DemoPersonaSwitcher + Assoc. Standards
│   │   ├── fleet-projects/            # Hitachi/Equipment Registry, Road/Bridge/Tunnel Project Costing, Permits
│   │   ├── rentals-billing/           # Clause-Locked Bilingual Contracts, Offline Hour-Meter, Dispute CAS, Rent-to-Own
│   │   ├── ev-fleet/                  # Light & Heavy EV Trucks (HS 87046090), Battery SoH, Diesel ~180.46 ETB/L vs EV ~3–16.5 ETB/kWh TCO
│   │   ├── financing-fi/              # PartnerFI Boundary, EMCR Collateral Dossier, Covenant Alerts, Remarketing, Soft-Gate PAYG
│   │   ├── corridor/                  # Import/LC/Customs Pipeline, Multi-Party Shares, Coffee/Sesame Exports
│   │   ├── agri-machinery/            # Tractors/Harvesters, season calendar, pre-season service, farmer-union shared use (v3.3)
│   │   ├── export-trade-finance/      # Lot traceability, export document pack, FX-proceeds tracking (v3.3)
│   │   ├── yard-parts-pos/            # HS 8421/8431 SKU Stock, Workshop Maintenance, Metamegn Cash/Slip Recon
│   │   ├── finance-tax/               # Decimal/BigInt GL, 3-Way Deposit/Escrow Tie-Out, Fixed Asset Depreciation, EIMS-Ready Drafts
│   │   ├── verification-portal/       # External Bank / EMCR / Tender Verification Data Room (Expiring Tokens)
│   │   └── sysadmin/                  # RBAC provisioning, FI/Client onboarding, offline tablet wipe, Public CMS & audit chain
│   ├── security/
│   │   ├── rbac.ts                    # Persona & endpoint authorization matrix
│   │   ├── webcryptoVault.ts          # AES-256-GCM + ECDSA P-256 client doc encryption (from KentiQ)
│   │   └── sanitizeExport.ts          # DOMPurify HTML + CSV formula-injection neutralization (=, +, -, @, \t, \r)
│   └── data/
│       └── anhamaSyntheticSeed.ts     # Loaded strictly under DATA_MODE=SYNTHETIC_DEMO (IndexedDB/localStorage persistence)
├── backend/                           # Track 2 Production Django 5.1 + PostgreSQL 16 (fixed RLS, Celery, Nginx, Ledger)
└── tests/                             # Vitest + Playwright (OS-neutral env config) + Pytest PG16 WP-2 suite
```

> **Track 1 UI Rule:** Keep `Final-AD-PRMS`'s React 19 + Vite + Tailwind CSS + `AppShell.tsx` as the **only styling & UI host**. Port only typed math helpers (`model6-demo`, `cashFleetPlanning`), schemas (`corridor-intelligence`), and refactored JSX views (`Metamegn`, `KentiQ`)—never merge 6 competing `package.json` Tailwind/component kits.

---

## 5. Unified Domain Model Specification (TypeScript + PostgreSQL 16)

> **Precision Rule:** All monetary fields MUST use **branded integer `Cents` (`ETB * 100`, summed via `BigInt`) in TypeScript** and **`Decimal(max_digits=14, decimal_places=2)` (`ROUND_HALF_UP`) in Django/PostgreSQL**. Never use unbranded JS float `number` for money.

### 5.1 Core Consolidated Interfaces (`src/types/`)

```typescript
export type Cents = number & { readonly __brand: unique symbol };
export type AssetClass = 'EXCAVATOR' | 'BULLDOZER' | 'LOADER' | 'CRANE_360' | 'EV_LIGHT_TRUCK' | 'EV_HEAVY_TRUCK' | 'DIESEL_HAULER' | 'TRACTOR' | 'COMBINE_HARVESTER' | 'AGRI_IMPLEMENT';
export type AcquisitionChannel = 'IMPORTED_LC' | 'IMPORTED_CAD' | 'LOCAL_PURCHASE' | 'SUB_LEASED';
export type AssetDeploymentMode = 'YARD_AVAILABLE' | 'CLIENT_RENTAL' | 'OWN_CIVIL_PROJECT' | 'FINANCED_SOLD_PAYG' | 'WORKSHOP_MAINTENANCE' | 'FARMER_UNION_SHARED_USE';

// 1. Harvested + Unified Asset Model (Replaces AD-PRMS Property/Unit)
export interface EquipmentOrVehicleAsset {
  id: string;                        // e.g. 'AST-HIT-330-01'
  assetCode: string;                 // Internal tag
  serialOrVin: string;               // Chassis / VIN / Engine Serial (links directly to Corridor Customs Cert)
  importShipmentId?: string;         // FK -> ImportShipment
  customsDeclarationRef?: string;    // Modjo/Kality clearance number
  hsCode: string;                    // e.g. '84295900', '84295200', '87046090'
  oemBrand: string;                  // e.g. 'Hitachi', 'Commercial EV OEM'
  modelName: string;
  assetClass: AssetClass;
  isElectricVehicle: boolean;
  evSpecs?: {
    batteryCapacityKwh: number;
    ratedRangeKm: number;
    chargerStandard: 'CCS2' | 'GBT' | 'AC_TYPE2';
    baselineSoHPct: number;          // State of Health (%) at PDI handover
  };
  agriSpecs?: {                      // v3.3: tractors, harvesters, implements (HS codes to be verified in Phase 0)
    engineHp: number;
    driveType: '2WD' | '4WD' | 'TRACK';
    implementSerials: string[];      // Linked planters, ploughs, trailers (each needs its own serial for EMCR)
    usageUnit: 'HOUR' | 'HECTARE';   // Default HOUR; HECTARE needs implement/GPS data (Phase 3)
    seasonCalendarId?: string;       // FK -> AgriSeasonalRepaymentPlan season windows
  };
  yardLocation: 'BOLE_GERJI_MAIN' | 'ANBESSA_YARD' | 'MODJO_BONDED' | 'DEPLOYED_SITE';
  acquisitionChannel: AcquisitionChannel;
  landedCostCents: Cents;            // CIF + Customs Duty + Clearing (drives FixedAsset depreciation)
  currentHourMeter: number;          // Heavy machinery hours
  currentOdometerKm: number;         // Commercial / EV trucks km
  nextServiceIntervalHoursOrKm: number;
  deploymentMode: AssetDeploymentMode;
  activeAssignmentId?: string;       // Contract ID, CivilProject ID, or LoanFacility ID
}

// 2. NEW: Civil Construction Projects (Roads, Bridges, Tunnels)
export interface CivilConstructionProject {
  id: string;                        // e.g. 'PRJ-RD-2026-01'
  projectCode: string;
  projectName: string;
  projectType: 'HIGHWAY_ROAD' | 'BRIDGE' | 'TUNNEL' | 'ROAD_MAINTENANCE';
  clientAuthority: string;           // e.g. Roads Authority / Private Developer (synthetic placeholder)
  regionZone: string;
  contractValueCents: Cents;
  status: 'TENDERING' | 'MOBILIZING' | 'ACTIVE' | 'HANDOVER' | 'CLOSED';
  assignedAssetIds: string[];
  internalTransferRateHourlyCents: Cents; // Tracks real opportunity cost of own fleet on civil jobs
  explosivesAndSafetyPermitsRequired: boolean;
  permitComplianceIds: string[];
}

// 3. Evolved Contract Model (AD-PRMS Lease + Clause-Locked Standby/Idle Protection)
export interface RentalOrFinanceContract {
  id: string;
  contractNumber: string;
  contractKind: 'EQUIPMENT_RENTAL' | 'EV_FLEET_LEASE' | 'HIRE_PURCHASE_LOAN';
  assetId: string;
  counterpartyName: string;
  counterpartyTinPlaceholder: string;
  contractLanguage: 'en' | 'am' | 'om'; // Reuses AD-PRMS Oromifa/Amharic/English builder
  startDateGc: string;
  endDateGc: string;
  ethiopianPeriodLabel: string;
  minimumBillableHoursPerMonth: number; // Mandatory lock against idle-time underbilling
  activeHourlyRateCents: Cents;
  clientStandbyHourlyRateCents: Cents;  // Explicit standby fee when client site delays machine
  weatherHoldRatePct: number;           // Explicit % rule (0–100)
  breakdownGraceHours: number;
  billingUnit?: 'HOUR' | 'DAY' | 'HECTARE'; // v3.3: agri rentals may bill per hectare or day
  seasonalPlanId?: string;                  // v3.3: FK -> AgriSeasonalRepaymentPlan
  operatorProvidedBy: 'ANHAMA' | 'CLIENT';
  fuelAndFilterProvidedBy: 'ANHAMA' | 'CLIENT';
  securityDepositCents: Cents;          // Must tie out 3-ways with GL 2120 + DepositMovement subledger
  status: 'DRAFT' | 'PENDING_CHECKER' | 'ACTIVE' | 'DISPUTED_HOURS' | 'TERMINATED';
}

// 4. NEW + Harvested: Machinery Financing, Bank Co-Lending & PAYG Control
export interface MachineryLoanFacility {
  id: string;
  loanRef: string;
  assetId: string;
  borrowerName: string;
  borrowerIdRef: string;
  lendingModel: 'PARTNER_FI_CO_LENDING' | 'CAPITAL_GOODS_LEASE' | 'DBE_AGRI_LEASE_LINE'; // v3.3: VENDOR_INSTALLMENT_PILOT removed until Ethiopian counsel confirms licensing
  partnerInstitutionId?: string;     // Harvested Enawuga PartnerCapabilityContract (Bank = Principal Lender)
  partnerInstitutionName?: string;
  assetPriceCents: Cents;
  commissioningAndAuxCostsCents: Cents; // Transport, insurance, install (DBE rule: <= 15% of total project cost)
  downPaymentCents: Cents;              // DBE SME lease minimum >= 20%
  financedPrincipalCents: Cents;
  termMonths: number;
  monthlyInstallmentCents: Cents;
  nextDueDateGc: string;
  overdueDays: number;
  comprehensiveInsurancePolicyRef: string;
  insuranceExpiresAtGc: string;
  emcrRegistrationNumber?: string;      // NBE Electronic Movable Collateral Registry (Proc. 1147/2019)
  collateralLienRegistered: boolean;
  model6UtilizationScore: number;       // 0-1000 explainable score from Model6 calculations.ts
  paygControlState: 'COVENANT_GREEN' | 'SOFT_WARNING_ALERT' | 'PHASE3_LOCK_PENDING_APPROVAL' | 'PHASE3_HARDWARE_LOCKED_OEM_CLEARED';
  lastPaygJwsTokenId?: string;          // Signed RFC 7515 audit ref (Phase 1-2: advisory alert; Phase 3 Opt.: OEM+legal cleared control)
}

// 5. Harvested + Extended: Corridor Import & Agri Export (corridor-intelligence + E1/E2)
export interface ImportShipment {
  id: string;
  shipmentNumber: string;
  originCountry: 'South Korea' | 'Japan' | 'Indonesia' | 'UAE' | 'China' | 'India' | 'Other';
  supplierName: string;
  hsCategory: string;
  paymentInstrument: 'LC' | 'CAD' | 'TT_APPROVED' | 'SUPPLIER_CREDIT';
  issuingBankName: string;
  billOfLadingNumber: string;
  fobUsdCents: number;               // Track USD separately from ETB landed ledger!
  fxRateAtCustoms: string;           // Fixed-point string (never float math)
  status: 'draft' | 'in_transit' | 'at_checkpoint' | 'cleared' | 'delivered' | 'held';
  currentCheckpoint: 'OVERSEAS_PORT' | 'DJIBOUTI_PORT' | 'MODJO_DRY_PORT' | 'KALITY_CUSTOMS' | 'GERJI_YARD';
  linkedAssetIds: string[];          // Pre-creates Asset shells upon customs arrival
  linkedPartsSkus: Array<{ skuId: string; qty: number }>;
  documentChecklist: Array<{
    docType: 'PROFORMA' | 'LC_CAD' | 'BILL_OF_LADING' | 'COMMERCIAL_INVOICE' | 'PACKING_LIST' | 'MOTRI_PERMIT' | 'CUSTOMS_DECL';
    status: 'missing' | 'uploaded' | 'verified' | 'attention' | 'expired';
    sensitivity: 'public' | 'restricted' | 'kyc_grade';
    sha256Hex?: string;
  }>;
  incidentCount: number;
}

export interface AgriExportLot {
  id: string;
  lotCode: string;
  commodity: 'COFFEE' | 'HUMERA_SESAME';
  hsCode: '09011100' | '12074000';
  originZone: string;
  sourcingChannel: 'ECX' | 'DIRECT_FARMER_COOP';
  netWeightKg: number;
  gradeCertificateRef: string;
  buyerCountry: string;
  buyerName: string;
  contractValueUsdCents: number;
  fxRepatriationStatus: 'PENDING_SHIPMENT' | 'SHIPPED_AWAITING_CAD' | 'FX_CREDITED_AT_BANK';
  linkedBankName: string;
  traceRecordIds: string[];            // v3.3: FK[] -> ExportLotTraceRecord (origin-to-container chain)
  tradeFinancePackId?: string;         // v3.3: FK -> ExportTradeFinancePack
}

// 5b. NEW v3.3: Export Lot Traceability (hash-chained; no farmer PII in public DTOs)
export interface ExportLotTraceRecord {
  id: string;
  lotId: string;
  stage: 'ORIGIN_COOP_OR_FARM' | 'ECX_OR_WAREHOUSE' | 'QUALITY_GRADING' | 'PROCESSING_OR_CLEANING' | 'CONTAINER_STUFFING' | 'PORT_DISPATCH';
  originRefInternal: string;           // Cooperative / farm / warehouse ID (INTERNAL ONLY, never public)
  recordedAtIso: string;
  evidenceSha256Hex: string;           // Photo, weighbridge slip, grade certificate hash
  prevRecordSha256Hex?: string;        // Hash chain link
  recordedByActorId: string;
}

// 5c. NEW v3.3: Bank-ready Export Trade-Finance Pack (Anhama's own export data shared with its own bank only)
export interface ExportTradeFinancePack {
  id: string;
  lotIds: string[];
  partnerBankId: string;               // Tenant wall: only this bank sees the pack
  instrument: 'LC' | 'CAD' | 'TT_ADVANCE' | 'PRE_EXPORT_FINANCE';
  buyerMarket: string;                 // e.g. 'EU' | 'CHINA' | 'GULF' | 'OTHER'
  marketComplianceChecklist: Array<{   // Configurable per market; content must be verified before use [Phase 0]
    docType: string;
    status: 'missing' | 'uploaded' | 'verified' | 'attention' | 'expired';
    sha256Hex?: string;
  }>;
  contractValueUsdCents: number;
  expectedFxProceedsUsdCents: number;
  creditedFxProceedsUsdCents?: number; // Updated from bank advice; never typed in by SysAdmin
  linkedImportLcIds: string[];         // Links FX inflow to open machinery LC queue
  packReadiness: 'DRAFT' | 'COMPLETE' | 'SUBMITTED_TO_BANK' | 'BANK_REVIEWED';
  discrepancyCount: number;
}

// 5d. NEW v3.3: Agricultural Seasonal Repayment Plan (bank-approved; Anhama never sets it)
export interface AgriSeasonalRepaymentPlan {
  id: string;
  loanFacilityId: string;
  assetId: string;
  cropCycle: 'MEHER_MAIN_SEASON' | 'BELG_SHORT_SEASON' | 'IRRIGATED_DRY_SEASON' | 'OTHER';
  activeSeasonWindows: Array<{ startDateGc: string; endDateGc: string }>; // In-season idle rules apply only inside these
  installmentMonthsGc: number[];       // Harvest-linked payment months (1-12), approved by the bank
  preSeasonCheckLeadDays: number;      // Triggers ServiceBookingRequest 'PRE_SEASON_CHECK'
  approvedByBankActorId: string;       // Bank Approver sign-off; logged in governance_auditevent
  sharedUseHolders?: string[];         // Farmer union / cooperative members allowed to rent (consent per holder)
}

// 6. Telemetry, Offline Hour-Meter & Human-Review Dispute (KentiQ + Enawuga E4 + HR-01)
export interface AssetTelemetryOrHourLog {
  id: string;
  assetId: string;
  assignmentOrProjectId: string;
  captureDateGc: string;
  offlineCapturedAtIso: string;
  syncedToServer: boolean;
  operatorActorId: string;
  startHourMeterOrKm: number;
  endHourMeterOrKm: number;
  activeHoursClaimed: number;
  clientStandbyHoursClaimed: number;
  breakdownHoursLogged: number;
  evMetrics?: {
    startSocPct: number;
    endSocPct: number;
    energyConsumedKwh: number;
    batterySoHPct: number;
  };
  photoProofHashSha256: string;
  reviewSlaExpiresAtIso: string;       // Client Site Supervisor 24h-48h review window before escalation
  clientSupervisorSignOff: 'PENDING' | 'CONFIRMED' | 'DISPUTED' | 'SLA_ESCALATED';
  clientSignOffSha256?: string;        // Non-repudiation signature hash when customer approves/contests
  disputeCaseStatus?: 'OPEN' | 'IN_REVIEW' | 'APPROVED_CREDIT_NOTE' | 'REJECTED_BILL_FULL';
  makerCheckerApprovalId?: string;
}

// 7. NEW: Yard Parts Inventory (HS 8421/8431) & Compliance Permits
export interface SparePartSku {
  id: string;
  skuCode: string;
  hsCode: '842123' | '842131' | '8431' | '4011'; // Engine oil/fuel filters, air filters, machinery parts, tires
  partNameEn: string;
  partNameAm: string;
  compatibleModels: string[];        // e.g. ['Hitachi ZX330', 'EV Heavy Truck']
  qtyOnHand: number;
  reorderLevel: number;
  weightedAvgUnitCostCents: Cents;
  counterRetailPriceCents: Cents;
}

export interface PermitOrComplianceRecord {
  id: string;
  permitCategory: 'MOTRI_TRADE_LICENSE' | 'IMPORT_EXPORT_LICENSE' | 'VAT_TAX_CLEARANCE' | 'EXPLOSIVES_PETROCHEM_PERMIT' | 'MACHINERY_INSURANCE' | 'ROAD_LIBRE';
  referenceNumber: string;
  linkedAssetOrProjectId?: string;
  expiresAtGc: string;
  verificationStatus: 'VERIFIED' | 'EXPIRING_SOON' | 'EXPIRED';
  documentObjectKey: string;
}

// 8. NEW (Three-Sided Credit Flywheel): Rent-to-Own, EMCR Collateral, Covenant Triggers & Remarketing
export interface RentToOwnCreditPassport {
  id: string;
  contractorName: string;
  contractorTin: string;
  linkedRentalContractIds: string[];
  monthsVerifiedHistory: number;       // Bridges contractors toward 2-yr bank track-record expectation
  onTimePaymentRatioPct: number;
  verifiedMeterHoursTotal: number;
  preventiveServiceCompliancePct: number;
  recommendedDownPaymentCreditPct: number; // Accrued lease-equity readiness indicator
  passportReadinessStatus: 'ACCUMULATING' | 'BANK_ELIGIBLE' | 'SUBMITTED_TO_FI' | 'APPROVED';
}

export interface EmcrCollateralDossier {
  id: string;                          // Proc. 1147/2019 Art. 30 serial-numbered collateral packet
  loanFacilityId: string;
  assetId: string;
  grantorTin: string;
  exactSerialOrVin: string;            // Zero-typo verified against physical inspection & customs cert
  makeAndManufacturer: string;         // e.g. 'Hitachi Construction Machinery' / EV OEM
  equipmentInvoiceValueCents: Cents;
  commissioningAndAuxCostPct: number;  // Validated against <= 15% DBE appraisal cap
  replacementAttachmentsLinked: string[]; // Motors, buckets, or EV traction battery serials
  receivablesAssignedContractIds: string[];
  physicalPlateInspectionHashSha256: string;
  emcrFilingChecklistComplete: boolean;
}

export interface BankCovenantAlert {
  id: string;
  loanFacilityId: string;
  assetId: string;
  triggerType: 'IDLE_OVER_14_DAYS' | 'MISSED_250H_SERVICE' | 'EV_BATTERY_SOH_OR_THERMAL' | 'INSURANCE_EXPIRING' | 'INSTALLMENT_PAST_DUE';
  severity: 'WARNING' | 'CRITICAL';
  triggeredAtIso: string;
  acknowledgedByBank: boolean;
  resolutionNotes?: string;
}

export interface RemarketingBackstopCase {
  id: string;
  loanFacilityId: string;
  assetId: string;
  partnerBankName: string;
  stage: 'DEFAULT_NOTICE' | 'YARD_INSPECTION' | 'REFURBISHMENT_QUOTED' | 'LISTED_FOR_RESALE' | 'SOLD_SETTLED_TO_BANK';
  verifiedServicePassportScore: number;
  refurbishmentCostCents: Cents;
  remarketingFeeBps: number;           // Fee earned by Anhama on recovery without taking loan credit risk
  recoveredProceedsCents?: Cents;
}

export interface EvTcoUnderwritingProjection {
  id: string;
  assetId: string;
  loanFacilityId?: string;
  monthlyProjectedKm: number;
  chargingScenario: 'DEPOT' | 'MIXED' | 'PUBLIC'; // v3.3: run all three; add a +50% tariff stress case
  gridTariffCentsPerKwh: Cents;        // Per scenario with source+date. Example: depot ~3 ETB/kWh = 300 cents; public ~16.5 ETB/kWh = 1650 cents [verify]
  dieselBenchmarkCentsPerLiter: Cents; // Mid-2026 Addis Ababa diesel benchmark (~180.46 ETB/L = 18046 cents)
  evKwhPerKm: number;
  dieselLitersPerKmEquivalent: number;
  projectedMonthlyEnergySavingsCents: Cents;
  projectedMonthlyDscr: number;        // Borrower debt-service coverage ratio with EV energy savings
  batteryReplacementReserveCents: Cents; // Links to bank/SACCO battery-lifecycle finance option
}

// 9. NEW (Customer & Bank Cross-Side Workflows): Consent, Client Payments & Service Booking
export interface BorrowerDataShareConsent {
  id: string;
  contractorTin: string;
  passportId: string;
  partnerInstitutionId: string;        // Explicit target bank (e.g. CBE / Awash / Bunna / DBE)
  scope: Array<'RENT_TO_OWN_PASSPORT' | 'PAYMENT_HISTORY' | 'MACHINE_TELEMETRY' | 'EV_SOH_METRICS'>;
  grantedAtIso: string;
  expiresAtGc: string;
  otpVerifiedSha256: string;           // Non-repudiation proof before FI Analyst can inspect customer history
  revokedAtIso?: string;
}

export interface ClientPaymentSubmission {
  id: string;
  submittedByPersonaId: string;
  clientCounterpartyId: string;
  contractOrLoanId: string;
  paymentPurpose: 'SECURITY_DEPOSIT' | 'RENTAL_INVOICE' | 'LOAN_INSTALLMENT' | 'PARTS_INVOICE';
  channel: 'CBE_TRANSFER' | 'TELEBIRR' | 'BANK_SLIP' | 'CASH';
  amountCents: Cents;
  bankRefNumber: string;
  slipPhotoHashSha256: string;
  cashierReconStatus: 'SUBMITTED' | 'MATCHED_POSTED' | 'VARIANCE_EXCEPTION';
}

export interface ServiceBookingRequest {
  id: string;
  assetId: string;
  clientCounterpartyId?: string;
  requestedByRole: 'CLIENT_SUPERVISOR' | 'CONTRACTOR_OWNER' | 'YARD_TECH' | 'PREVENTIVE_250H_TRIGGER';
  triggerLevel: 'PREVENTIVE_220H_REMINDER' | 'DUE_250H' | 'BREAKDOWN_URGENT' | 'PRE_SEASON_CHECK';
  preferredLocation: 'GERJI_WORKSHOP' | 'ANBESSA_YARD' | 'MOBILE_SITE_DISPATCH';
  scheduledDateGc: string;
  linkedPartsSkuIds: string[];
  status: 'REQUESTED' | 'DISPATCHED' | 'COMPLETED';
}

// 10. NEW: Public Website Storefront, Inbound Leads & System Admin Security
export interface PublicCatalogListing {
  id: string;
  category: 'HEAVY_MACHINERY' | 'EV_COMMERCIAL_TRUCK' | 'CIVIL_CAPABILITY' | 'GENUINE_PARTS_KIT' | 'AGRI_EXPORT_LINE';
  titleEn: string;
  titleAm: string;
  hsCodeRef?: string;
  summarySpecs: string[];              // Sanitized public specs only (ZERO unit serials, margins, or client sites!)
  financingEligible: boolean;
  publishedByAdminId: string;
  publishedAtIso: string;
}

export interface PublicInquiryLead {
  id: string;
  inquiryType: 'RENTAL_QUOTE' | 'EV_FINANCING_PREQUAL' | 'PARTS_RESERVATION' | 'EXPORT_BUYER_RFQ' | 'TENDER_CONTACT';
  companyOrCallerName: string;
  phoneOrCorporateEmail: string;
  requestedAssetClassOrCommodity: string;
  estimatedSavingsShownEtb?: number;
  honeypotAndRateLimitPassed: boolean;
  triageStatus: 'NEW_UNASSIGNED' | 'ROUTED_TO_OPS' | 'ROUTED_TO_FI_PARTNER' | 'ARCHIVED_SPAM';
  createdAtIso: string;
}

export interface AdminDeviceAndTokenSession {
  id: string;
  sessionKind: 'OFFLINE_TABLET_KEY' | 'VERIFICATION_ROOM_TOKEN';
  assignedActorOrAudience: string;
  tenantScopeId: string;               // e.g. site ID, partner_bank_id, or tender recipient tag
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  lastSeenOrVerifiedIso: string;
  expiresAtIso: string;
  revokedByAdminId?: string;
  revocationReason?: string;
}
```

### 5.2 PostgreSQL 16 Track-2 Database Schema Design Rules
1. **Multi-Portal, Public DTO & Cross-Tenant RLS Isolation:** In addition to **`OperatingEntity`** (`OWN-ANHAMA-TRADING`, `PRJ-CIVIL-DIV`), every customer-facing and bank-facing table carries **`client_counterparty_id`** and/or **`partner_bank_id`**, governed by `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY` and bound inside `@transaction.atomic` via `SET LOCAL app.current_entity_id`, `app.current_client_id`, and `app.current_partner_bank_id` using restricted role `aftt_app` (`NOSUPERUSER NOBYPASSRLS`). Public unauthenticated pages read **only** curated `PublicCatalogListing` DTOs (zero operational foreign keys), while `POST /api/public/leads` inserts write-only leads with zero public list access.
2. **Webhook & Celery RLS Contract (Fixes AD-PRMS `C-6` & `C-7`):**
   - Payment webhooks (`Telebirr`, `ArifPay`, bank payment notifications) and Celery background tasks (overdue loan reminders, `220h`/`250h` service-interval escalations, `14d` idle checks, EXIF image stripping, encrypted backups) MUST run inside `transaction.atomic()`, resolve `entity_id` via a dedicated **restricted SECURITY DEFINER resolver function** (exposing only `(nonce -> entity_id)`), immediately call `set_config('app.current_entity_id', ...)`, and then execute normal RLS-protected queries.
3. **Immutable Append-Only Logs (Including Admin, Customer & Bank Non-Repudiation):** Attach `BEFORE UPDATE OR DELETE` PostgreSQL triggers + `REVOKE UPDATE, DELETE, TRUNCATE` to:
   - `governance_auditevent` (hash-chained SHA-256 — explicitly logging every Client hour sign-off, `BorrowerDataShareConsent` grant/revocation, `ClientPaymentSubmission`, Bank Credit Approver decision, **SysAdmin RBAC role change, FI/Client onboarding, offline tablet revocation, and Public CMS publish**)
   - `corridor_shipmentauditevent` (replacing `Corridor-Intelligence-MVP`'s in-memory `Map`)
   - `ledger_journalline`, `ledger_depositmovement`, and `telemetry_hourlog` (adjustments happen via linked dispute/credit-note approvals, never overwriting operator logs or client signatures).

---

## 6. Five-Surface UX, Full RBAC Matrix & Cross-Party Workflows

### 6.1 Role & Surface Separation (Public Website + Authenticated Portals)
| Surface Route | Primary Users & Device | UX Priorities | Key Capabilities |
| --- | --- | --- | --- |
| **`/` & `/fleet`, `/ev-trucks`, `/verify` (Public Website)** | Prospective Renters, EV Buyers, Overseas Suppliers, Tender Officers *(Public Web)* | Official brand presence (`@anhamatrading.com`), `EN/AM/OM`, fast lead capture, zero operational leaks | Equipment/EV/parts catalog, **Diesel (`~180.46 ETB/L`) vs. EV (`~3–16.5 ETB/kWh`) public estimator**, RFQ/loan lead forms, opaque `/verify` token gate -> `/portal/*` |
| **`/ops/*` (Anhama HQ & Yard)** | CEO, Import Desk, Yard Cashier, Finance/CPA *(Desktop + Yard Tablet)* | High-density data grids, Maker-Checker queues, bilingual (`EN/AM/OM`) contracts | Fleet/civil costing, corridor LC/customs vault, HR-01 dispute desk, lead triage, Metamegn parts recon, GL & tax drafts |
| **`/client/*` (Customer & Site PWA)** | Contractor Owners, EV Fleet Buyers, Client Site Supervisors *(Mobile-First PWA)* | Large touch targets, `EN/AM/OM` + Ethiopic calendar, low-bandwidth offline resilience | **24–48h Hour-Log Sign-Off / Contest**, `220h`/`250h` service booking, EV battery `SoH` & fuel-savings card, CBE/Telebirr payment slip upload, **`RentToOwnCreditPassport` + Consent Switch** |
| **`/fi/*` (Partner Bank & Lessor)** | Commercial Banks, DBE, MFIs, SACCOs *(Institutional Web Desk)* | Clean compliance checklists, zero Anhama internal noise, downloadable PDF/JSON packs | Underwriting queue (`BorrowerDataShareConsent`-gated), **EMCR `1147/2019` serial & DBE `<= 15%` split verifier**, EV DSCR calculator, Covenant Early-Warning Inbox, Remarketing desk |
| **`/admin/*` (System Admin Console)** | Org IT/Security Admin *(Restricted Web Desk)* | Clear device/access telemetry, immutable audit log viewer, CMS approval toggle | User IAM & MFA/OTP resets, Partner FI & Client tenant onboarding, **remote tablet wipe (`OFFLINE_TABLET_KEY`)**, verification token kill-switch, Public CMS moderation |

### 6.2 Full RBAC & Separation of Duties Matrix (`src/security/rbac.ts` + Django)

| Side / Surface | Persona | Primary Screens | Can Approve? | Strict Prohibition (SoD & Data Wall) |
| --- | --- | --- | --- | --- |
| **Anhama (`/ops`)** | **1. CEO / Co-Founder (`Habtamu` / `Masresha`)** | Executive Dashboard, Approvals Queue, Contracts, Civil Projects, Co-Lending, Verification Room | **Checker:** Idle-time disputes, covenant escalations, Remarketing cases, Phase-3 PAYG clearance, `PR-25` reversals | Cannot self-approve any request where `maker_actor_id == checker_actor_id`; separated from SysAdmin user/key creation |
| **Anhama (`/ops`)** | **2. Senior Import Export Specialist** | Corridor Shipments, LC/CAD & Customs Vault, Export Lots, Pre-Asset Registration | **Maker:** Shipment stage transitions, customs doc uploads, FX export logs | Cannot alter GL journals, approve PAYG locks, or edit closed periods |
| **Anhama (`/ops`)** | **3. Civil Site Engineer / Operator** | Offline Mobile Log App, Active Machine/Project View, Service Alerts | **Submitter:** Daily hour-meter photos, standby claims, breakdown tickets | Zero access to commercial pricing/margins, bank loans, or accounting |
| **Anhama (`/ops`)** | **4. Yard Workshop & Parts Cashier** | Parts Inventory (`HS 8421/8431`), `ServiceBookingRequest`s, Metamegn POS & Shift Recon | **Maker:** Parts issuance to serials, `ClientPaymentSubmission` recon, counter shift close | Cannot approve own variance adjustments or void paid invoices |
| **Anhama (`/ops`)** | **5. Finance Officer / External CPA** | Double-Entry GL (`Decimal`), Asset Depreciation, 3-Way Deposit/Escrow, TaxRulePack Drafts | **Maker/Tax Reviewer:** Manual journals, period close prep, CPA `TaxRulePack` review | Tax engine locked to `NON_FISCAL_DRAFT_ONLY` without 4-gate sign-off |
| **Bank (`/fi`)** | **6a. Partner FI Loan Analyst / RM (`Bank Maker`)** | Underwriting Queue, `EmcrCollateralDossier` verifier, `RentToOwnCreditPassport` (consented), `BankCovenantAlert` triage | **Analyst Intake:** Verifies EMCR serials, DBE `<= 15%` splits & EV DSCR; triages alerts | Sees **ONLY** pledged assets/consented dossiers for their own `partner_bank_id`; zero Anhama internal margins |
| **Bank (`/fi`)** | **6b. Partner FI Credit Approver (`Bank Checker`)** | Credit Committee Approval Queue, `RemarketingBackstopCase`, Lien Release | **FI Approver:** Approves facility funding, escalates defaults to Remarketing, signs lien release | Cannot self-approve facility reviews they submitted as Analyst; strict `partner_bank_id` isolation |
| **Customer (`/client`)** | **7. Client Site Supervisor (`External Site`)** | Mobile Hour-Log Review, Breakdown/Service Booking | **Counter-Signer:** Confirms or contests daily operator hour/standby logs within 24–48h SLA | Zero access to lease/loan commercial pricing, other clients, internal civil jobs, or bank data |
| **Customer (`/client`)** | **8. Contractor Owner / EV Fleet Buyer** | Contracts, `ClientPaymentSubmission` (CBE/Telebirr), EV Savings/SoH, `RentToOwnCreditPassport`, `BorrowerDataShareConsent` | **Customer Principal:** Signs leases, submits payments, grants/revokes bank data-sharing consent | Sees **ONLY** own `client_counterparty_id` assets & billing; zero Anhama import spreads or other customers |
| **External (`/verify` -> `/portal`)** | **9. External Read-Only Verifier** *(Tender Board / OEM / NBE)* | Opaque Token Verification Data Room | **Read-Only Viewer:** Views time-bound, watermarked MoTRI, customs & EMCR audit packs | Cannot mutate any record, enumerate URLs, or inspect bulk portfolio data |
| **Control (`/admin` + Runbook)** | **10. Org IT & Security Admin** *(+ Track 2 Platform DevOps Boundary)* | `/admin` User IAM, Tenant Onboarding, `AdminDeviceAndTokenSession`, Public CMS, Audit Monitor *(DevOps: `aftt_app` PG16 checks, encrypted `pg_dump`, Redis/TLS/INSA certs)* | **Admin Steward:** Issues/revokes roles, wipes lost field tablets, approves curated Public CMS specs, revokes verification tokens | **Strict Business SoD:** **CANNOT** post GL `JournalLine`s, waive standby disputes, approve loans/PAYG, toggle live tax invoicing alone, or mutate business history *(DevOps restricted to logged break-glass only)* |

### 6.3 Cross-Side Loops & Pre-Breach Escalation Ladder
- **Dual-Party Sign-Off Loop (`/ops` Operator <-> `/client` Supervisor):** Operator submits offline log -> Client Supervisor gets 24–48h SLA mobile prompt (`Approve` locks invoice cleanly | `Contest` attaches photo & routes to HR-01 Maker-Checker Dispute | timeout triggers Ops SLA review).
- **Borrower Consent Gate (`/client` Buyer -> `/fi` Analyst):** No `RentToOwnCreditPassport` or usage log is visible in `/fi` until Contractor signs `BorrowerDataShareConsent` naming the target bank, scope, and expiry.
- **Pre-Breach Escalation Ladder (Don't Alarm Banks on Day 1):**
  - **Level 1 (`220h` service / `30d` insurance / `5d` payment pre-due):** Reminder goes **only to Customer + Anhama Yard (`ServiceBookingRequest`)**.
  - **Level 2 (`7d` consecutive idle / `250h` overdue):** Internal watch alerts **Customer + Anhama Ops**.
  - **Level 3 (`14+` consecutive idle / missed `250h` past grace / EV thermal or rapid `SoH` drop / lapsed insurance / `> 7d` arrears):** Formal immutable **`BankCovenantAlert`** fires into `/fi` portal (`acknowledgedByBank`).

### 6.4 Four End-to-End Interactive Demo Flows (Track 1 Walkthrough Script)
Use a single **1-Click `DemoPersonaSwitcher`** bar (`DATA_MODE=SYNTHETIC_DEMO`) to open on the **Public Corporate Website (`/`)** and jump smoothly across **`/ops`, `/client`, `/fi`, and `/admin`** during Meeting 1:
- **Opening Scene (`/` Public Website -> `/verify` Gate):** Open on Anhama's official multilingual public storefront (`anhamatrading.com` preview), adjust the interactive **Public EV vs. Diesel Savings Estimator (`~3–16.5 ETB/kWh` vs. `~180.46 ETB/L`)**, submit a sample `PublicInquiryLead`, and test an expiring `/verify` token leading to a clean Tender/Bank Verification pack.
1. **Flow A (`/ops` Import Desk) — Import to Asset Register (`South Korea → Djibouti → Gerji Yard`):** Import Export Specialist clears shipment `SHP-KR-2026-09` (`2x Hitachi Excavators + 40x HS 8421 Filters`), uploads customs declaration, computes landed cost (`USD + ETB`), and auto-mints serialized `EquipmentOrVehicleAsset` records + **EMCR-ready serial/VIN provenance** + warehouse filter SKUs.
2. **Flow B (`/ops` <-> `/client` Two-Party Loop) — Offline Hour-Meter, Client Sign-Off & Rent-to-Own Consent:** Operator logs `142` active + `38` client-standby hours offline with photo hash -> switches to **`/client` Client Site Supervisor** to contest `12` hours -> CEO resolves HR-01 dispute with SHA-256 Maker-Checker lock -> switches to **`/client` Contractor Owner** to submit CBE payment slip (`ClientPaymentSubmission`) and sign **`BorrowerDataShareConsent`** forwarding their **`RentToOwnCreditPassport`** (`BANK_ELIGIBLE`) to a Partner Bank.
3. **Flow C (`/fi` Bank Maker & Checker) — Partner Bank Co-Lending, EV TCO, Covenant Alerts & Remarketing:** Partner FI Loan Analyst (`6a`) opens the consented dossier and the **5-unit joint sample collateral pack** (`2` Hitachi machines + `3` light/heavy EV trucks), checks `EmcrCollateralDossier` (`>= 20%` down payment & `<= 15%` commissioning split), inspects EV Battery `SoH 97%` + Ethiopia Diesel (`~180.46 ETB/L`) vs. Electricity (`~3–16.5 ETB/kWh`) DSCR (`EvTcoUnderwritingProjection`), and watches Level 3 **`BankCovenantAlert`** (`IDLE_OVER_14_DAYS` / `MISSED_250H_SERVICE`) escalate to FI Credit Approver (`6b`) to authorize a **`RemarketingBackstopCase`** (with hardware PAYG strictly marked as optional Phase 3 OEM+legal-cleared).
4. **Flow D (`/ops` Yard/Finance + `/admin` Security Close) — Spare Parts POS, Recon, Audited Close & SysAdmin Wipe:** Yard cashier handles a `220h` `ServiceBookingRequest`, issues 2 filters (`HS 842123`) to Hitachi #1, reconciles `ClientPaymentSubmission` + counter cash/CBE slips; Finance confirms balanced `Trial Balance` (`3-Way Deposit/Escrow = 100%` + `NON_FISCAL_DRAFT_ONLY`); switches briefly to **`/admin` Org SysAdmin** to inspect the immutable audit hash-chain and demonstrate remotely revoking a lost field tablet key (verifying SysAdmin cannot edit GL lines).

### 6.5 v3.3 Extensions: Agricultural Machinery & Export Trade-Finance

> **Evidence status:** The funding and market signals below come from December 2026 desk research and have **not** been verified with the institutions. Use them to shape the design and the DBE pitch. Do not quote them externally until sources and dates are filed in `GOVERNANCE_AND_TAX_SIGNOFF.md`.

**Why these two extensions**
- **Agriculture:** Development Bank of Ethiopia agricultural machinery leasing has donor support (KfW project 2026–2029, EIB credit line via DBE for rural lenders). Lenders in that channel need the same things the construction pack provides: serial-accurate collateral, servicing history and early warning. A pay-as-you-go tractor model for smallholders (Heifer International / Hello Tractor) already exists; AFTT-OS is different because it targets contractors, cooperatives and unions through banks and DBE, and uses one collateral and service record across machine types.
- **Export:** Trade finance in Ethiopia flows mainly through banks backed by development lenders (AfDB, IFC, Afreximbank facilities). Anhama's export lines (coffee, Humera sesame) gain most from a **bank-ready export pack** and from **linking FX inflows to its open machinery LC queue**, not from tracking alone.

#### 6.5.1 Agricultural machinery design rules
1. **Asset classes:** `TRACTOR`, `COMBINE_HARVESTER`, `AGRI_IMPLEMENT` (planters, ploughs, trailers). Each implement has its own serial for the `EmcrCollateralDossier` (`replacementAttachmentsLinked`).
2. **Seasonal-aware alerts (critical):** The construction ladder (`14d` idle) would raise false alarms in off-season. For agri assets, **Level 2 and Level 3 idle rules apply only inside `activeSeasonWindows`**. Outside the season the ladder still watches insurance expiry, past-due installments and missed service.
3. **Pre-season check:** New trigger `PRE_SEASON_CHECK` (lead days from the plan) creates a `ServiceBookingRequest` so the machine is ready for planting or harvest.
4. **Harvest-linked repayment:** `AgriSeasonalRepaymentPlan` is proposed by the customer and approved by the **bank Approver (6b)**. Anhama cannot create or change it. Every approval and change goes to `governance_auditevent`.
5. **Shared use (farmer union / cooperative):** One asset, many renters. `AssetTelemetryOrHourLog` records the renter per entry; each renter signs consent before any of their usage appears in `/fi`. Confirm with DBE that re-renting of leased machines is permitted under its current rules.
6. **Lender model:** `DBE_AGRI_LEASE_LINE` means the bank or DBE is lessor/lender. Anhama is supplier and service provider only. No Anhama-issued lease or hire-purchase contract kinds are enabled in production until Ethiopian counsel confirms licensing (see §8.1 A5).
7. **Parts and service:** Add tractor-specific SKUs (HS codes to be verified in Phase 0). The 250h rule applies by default; confirm each model's service interval from the OEM.
8. **Supplier opportunity (not software):** A KfW-financed international tender for agricultural equipment through DBE was listed with a deadline of 5 January 2027. Anhama should review it as an equipment bidder.

#### 6.5.2 Export trade-finance and traceability design rules
1. **Lot traceability:** `ExportLotTraceRecord` creates a hash-chained record from origin (cooperative, farm or warehouse) to container. Origin IDs, prices and buyer names stay **internal** and out of every public page.
2. **Bank-ready pack:** `ExportTradeFinancePack` bundles the lot records, grade certificates, contract, packing and shipping documents, and a **market compliance checklist**. The checklist is configurable per buyer market and starts empty. The document list for each market (for example EU or China) must come from Anhama's bank and a verified source in Phase 0.
3. **Who sees it:** The pack is Anhama's own data shared with its own partner bank through `/fi` with **trade-finance scope** on the existing Analyst (6a) and Approver (6b) personas. No new persona is added. The `partner_bank_id` wall applies.
4. **FX inflow tracking:** Expected and credited USD proceeds are recorded from bank advice and linked to open import LCs (`linkedImportLcIds`). **No FX surrender or retention rule is encoded** until Anhama's bank and counsel confirm the current Ethiopian rules.
5. **Public `/exports` page:** Sanitized lot sheets (product, grade range, volume band, port), a buyer RFQ form with the existing honeypot and rate limits, and `/verify` tokens for buyer due diligence. No farmer names, prices or internal references.
6. **Success measures:** share of lots with a complete pack before shipment; days from shipment to FX credit; discrepancies per pack; share of FX proceeds matched to LC queue items.

#### 6.5.3 Flow E (stretch, not part of the 14-day Track 1 lock)
Show as a **slide or short recording** in Meeting 1 unless Flows A to D are finished early.
- **E1 (`/ops` Export Desk):** Import Export Specialist opens a Humera sesame lot (`20 MT`), adds three trace records, completes the market checklist and sets pack status `COMPLETE`, with one document marked `attention`.
- **E2 (`/fi` Analyst, trade-finance scope):** Analyst reviews the pack, sees the discrepancy, and the Approver marks it `BANK_REVIEWED`. The credited FX proceeds line then updates against the open machinery LC.
- **E3 (`/fi` Approver, agri):** Approver approves a harvest-linked repayment plan for a tractor and sees that an off-season idle period does not create a covenant alert.

#### 6.5.4 Phase placement and dependencies
| Item | Phase | Dependency to clear first |
| --- | --- | --- |
| Agri asset classes, season calendar and in-season alert rules | Phase 2 | One bank or DBE contact agrees the season windows and repayment months |
| Farmer-union shared use and per-holder consent | Phase 2 | DBE confirmation of re-renting rules; lawyer review of consent wording |
| Export lot traceability (internal) | Phase 1 if Option A, otherwise Phase 2 | Anhama confirms current lot data sources (ECX, cooperatives) |
| Export Trade-Finance Pack and bank review | Phase 2 | Anhama's partner bank defines its required document list |
| FX proceeds matching to LC queue | Phase 2 to 3 | Bank and counsel confirm FX rules |
| Per-hectare billing (GPS or implement sensor) | Phase 3 | Hardware and data access; pilot cost approval |

---

## 7. Anhama Realistic Synthetic Seed Dataset (`anhamaSyntheticSeed.ts`)

Pre-populate Track 1 with unmistakable `[SYNTHETIC DEMO]` labels modeling `6` fleet units total (comprising the **5-unit Partner Bank collateral pack**—`2` heavy machines + `3` light/heavy EV trucks—plus `1` internal civil-project Excavator):
- **Heavy Machinery (`3` units):** `Hitachi-class Excavator A` (external road contractor rental with active standby dispute + `RentToOwnCreditPassport` graduating toward bank financing), `Hitachi-class Excavator B` (deployed internally to Anhama's Bridge Project — outside external bank pack), and `Crawler Dozer C` (bank co-lending financed with `EmcrCollateralDossier` verifying `<= 15%` commissioning & `>= 20%` equity + insurance policy + simulated `BankCovenantAlert` + preview `RemarketingBackstopCase`).
- **Commercial & Electric Trucks (`3` units — `HS 87046090`):** `EV Light Urban Cargo Truck A (120 kWh)` (SoH `97%` & `~3–16.5 ETB/kWh vs. ~180.46 ETB/L` TCO DSCR), `EV Light Distribution Truck B (120 kWh)` (bank co-lending portfolio active), and `EV Heavy Tipper/Hauler C` (Modjo–Addis haulage profile with loan amortization & battery reserve).
- **Corridor & Agri Export (`2` Imports + `1` Export):** Import #1 from **South Korea** (at `MODJO_DRY_PORT`, missing 1 customs doc highlighted `'attention'`), Import #2 from **UAE / China** (EV trucks + `HS 8421` filters in transit), Export #1 **Humera Whitish Sesame (`HS 12074000`, `20 MT`)** linked to commercial bank CAD FX settlement.
- **v3.3 Agri & Export Seeds (stretch; outside the 5-unit bank pack):** `2` agricultural units (`Tractor A 100 HP + planter implement` financed through a `DBE_AGRI_LEASE_LINE` with an `AgriSeasonalRepaymentPlan`, and `Combine Harvester B` rented to a farmer union in season), which brings the total demo fleet to `8` units while the bank collateral pack stays at `5`; `Export #2` Coffee lot (`HS 09011100`) with `3` `ExportLotTraceRecord`s and `1` `ExportTradeFinancePack` (`1` document marked `attention`). All labeled `[SYNTHETIC DEMO]`.
- **Yard Parts, Customer Payments & Service (`5` SKUs + Cross-Side Seeds):** `HS 842123` oil/fuel filters, `HS 842131` intake air filters, `HS 8431` excavator bucket teeth, heavy truck tires, daily counter cash/CBE slip batches (1 matching, 1 intentional variance exception), plus `1` **`BorrowerDataShareConsent`**, `1` **`ClientPaymentSubmission`**, and `1` `220h` preventive **`ServiceBookingRequest`** linking `/client` and `/ops`.
- **Public Storefront & SysAdmin Security Seeds:** `4` curated **`PublicCatalogListing`** cards (Hitachi Excavator Class, Crawler Dozer Class, EV Light/Heavy Truck, `HS 8421` Filter Kit — zero serial/cost leaks), `2` inbound **`PublicInquiryLead`** records (`1` EV bank-financing pre-qual, `1` Humera sesame export RFQ), and `2` **`AdminDeviceAndTokenSession`** records (`1` active site tablet, `1` revoked tablet session).

---

## 8. Mandatory Security, Engineering & Compliance Closure Gate (Lessons From Code Audits)

Before **Track 2 (Production Pilot)** handles any real Anhama commercial, banking, or tax record, enforce **all 12 gates** identified in our AD-PRMS, Phygital, Three-Portal, and Public/Admin reviews:

| # | Audit Control | Mandatory Engineering Standard |
| --- | --- | --- |
| **1** | **Private Repo & Clean Artifacts** | Repo strictly **Private**; zero `Paste_November_*` CI logs, zero hardcoded project URLs/refs (`vzjojd...`), zero sample credentials outside local dev seeders. |
| **2** | **Non-Superuser PG16 Execution** | Docker Compose creates and connects Django as `aftt_app` (`NOSUPERUSER NOBYPASSRLS`); startup healthcheck aborts if `rolsuper = true` or `rolbypassrls = true`. |
| **3** | **Atomic Webhook & Celery RLS** | Every webhook (`Telebirr`, `ArifPay`, Bank) and every Celery background task executes inside `transaction.atomic()` and binds `app.current_entity_id` before ORM reads. Replace any fake backup record tasks with real `pg_dump` + SHA-256 verification. |
| **4** | **Full Role + Maker-Checker Gates** | `PostJournalApiView` & approval `decide()` enforce explicit persona roles (not generic `IsStaffUser`) and mandatory Maker-Checker across all manual/adjustment journals, standby waivers, and PAYG locks. |
| **5** | **Nginx TLS & Production Auth** | `nginx.conf` terminates TLS `443`, proxies `/api/`, `/ws/`, `/prod/`, and `/static/` cleanly alongside `SECURE_SSL_REDIRECT=True`; production UI uses HttpOnly cookies or expanded `/prod/` views (no volatile JS-memory-only JWTs). |
| **6** | **Object Upload & Export Hygiene** | Presigned confirm validates normalized paths (`..` rejected), verifies S3/GCS `head_object`, strips EXIF GPS from site photos, and neutralizes CSV formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`). |
| **7** | **Offline Tablet & EV Telemetry Integrity** | Field offline outbox queues in `localStorage`/IndexedDB encrypt records using WebCrypto PIN/session wrapping (`kentiq` pattern) and purge completely on logout (`logoutToLogin`). |
| **8** | **Websocket & Replay Resilience** | Enforce Redis-backed cache (disable silent single-worker `LocMemCache` fallback in prod), mandate webhook timestamps (`<=300s`), drop `?token=` WS query strings, and implement bounded exponential backoff + Zod parsing on client sockets. |
| **9** | **CI & Supply-Chain Hygiene** | Cross-platform Playwright config (no inline POSIX env prefix breaking Windows), `npm audit` + `pip-audit` + lockfiles (`requirements.lock`) in CI, resolve `cross-spawn` vulnerability, add `vitest` coverage thresholds & PG16 tests per app. |
| **10** | **CPA & EIMS Statutory Sign-Off** | Keep `TaxRulePack` in `NON_FISCAL_DRAFT_ONLY` (`ENABLE_LIVE_TAX_INVOICING=False`) until Anhama's CPA verifies Amendment `1395/2025`, VAT `1341/2024`, WHT `3%`, and Ministry of Revenues Directive `1142/2026` (INSA DSC / IRN clearance). |
| **11** | **External Portal Auth, Consent & Zero Margin Leak** | Track 2 `/client` uses low-friction Phone OTP + PIN/Passkey; enforce PG16 `client_counterparty_id` & `partner_bank_id` RLS walls (zero cross-bank visibility and zero internal supplier/civil margin leaks); require verifiable `BorrowerDataShareConsent` + SHA-256 non-repudiation logs on every client sign-off and bank approval. |
| **12** | **Public Website Isolation & Admin SoD** | Public routes (`/`, `/fleet`, `/ev-trucks`, `/verify`) read strictly sanitized `PublicCatalogListing` DTOs (zero unit serials, PII, or operational RLS queries); `POST /api/public/leads` applies honeypot + rate limiting (`429`); `/verify` & `/portal` require high-entropy opaque tokens + `X-Robots-Tag: noindex`; Org SysAdmin cannot post journals, waive disputes, approve loans/PAYG, or override CPA tax locks. |

### 8.1 v3.3 Additional Controls (Agri & Export) — added without renumbering the 12 gates

| # | Control | Standard |
| --- | --- | --- |
| **A1** | **Bank-owned season rules** | `activeSeasonWindows`, repayment months and pre-season lead days are bank-approved parameters. Only the bank Approver can change them. Each change is hash-chain logged. |
| **A2** | **Export data confidentiality** | Buyer names, prices, farm or cooperative IDs and bank facility details are classified `restricted` or `kyc_grade`, excluded from every public DTO, and walled by `partner_bank_id`. |
| **A3** | **Trace chain integrity** | `ExportLotTraceRecord` is append-only with a SHA-256 link to the previous record. Corrections are new records, never edits. |
| **A4** | **No unverified regulatory content** | The market compliance checklist and any FX rule are empty or labeled `UNVERIFIED` in the UI until Anhama's bank and counsel supply them. |
| **A5** | **Licensing gate** | No Anhama-issued lease, hire-purchase or installment contract kinds in Track 2 until Ethiopian counsel confirms what licence, if any, Anhama needs. Bank or licensed lessor is the contracting lender. |

---

## 9. Immediate Execution Checklist (Day 1 → Day 14 — Track 1 Scope-Locked)

1. **Create strictly Private repository `anhama-aftt-os`** seeded from `Final-AD-PRMS` (`main`), keeping its Tailwind/Vite shell intact while pruning residential copy, `Paste_November_*` logs, and un-needed Express simulator boilerplate.
2. **Modularize frontend state (`src/state/`) & Five Surface Shells (`src/portals/`):** Break `PrmsContext.tsx` into the 5 typed domain stores listed in §4 backed by IndexedDB/`localStorage`, wire `/`, `/ops/*`, `/client/*`, `/fi/*`, and `/admin/*` shells, enable `useMemo` on context values, and persist `locale` / `dateMode`.
3. **Install unified TypeScript models (`§5.1`) & `anhamaSyntheticSeed.ts` (`§7`):** Include `RentToOwnCreditPassport`, `BorrowerDataShareConsent`, `ClientPaymentSubmission`, `ServiceBookingRequest`, `EmcrCollateralDossier`, `BankCovenantAlert`, `RemarketingBackstopCase`, `EvTcoUnderwritingProjection`, `PublicCatalogListing`, `PublicInquiryLead`, and `AdminDeviceAndTokenSession` with branded `Cents` + BigInt sums.
4. **Lock Track 1 UI strictly to Opening Scene (`/`) + 4 Hero Flows (`§6.4`) + `DemoPersonaSwitcher`:** Reuse clean calculations & JSX components inside the single Vite UI shell so Meeting 1 walks seamlessly across Public Storefront, Anhama HQ/Ops, Customer PWA, Partner Bank, and SysAdmin Audit without dragging secondary screens into the 14-day path.
5. **Rehearse Pitch Package for Meeting 1:** Execute `npm run lint && npm test && npm run build`, rehearse all flows end-to-end, and pair the live walkthrough with the clean client-ready [Anhama_Trading_PLC_Operations_Concept_Note_v3.pdf](./Anhama_Trading_PLC_Operations_Concept_Note_v3.pdf) and standalone [Anhama_Partner_Bank_Credit_Brief.pdf](./Anhama_Partner_Bank_Credit_Brief.pdf).
