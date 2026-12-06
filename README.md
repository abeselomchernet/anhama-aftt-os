# Anhama AFTT-OS (`Anhama Trading PLC`)

Private project workspace for the **Asset-Trust, Fleet, Construction, Trade & Asset-Finance Operations System (`AFTT-OS v3.2`)**.

> **Scope & Confidentiality:** Track 1 prototype data remains strictly labeled `DATA_MODE=SYNTHETIC_DEMO`. Keep all source code, configs, and counterparty documents in a **strictly Private** repository (`MSC_Portfolio_Workstream` and `R05_Development_Control` are separate projects).

## Project Documentation (`./docs/`)

| Document | Audience | Purpose |
| --- | --- | --- |
| [`AFTT_OS_PROTOTYPE_MASTER_BLUEPRINT.md`](./docs/AFTT_OS_PROTOTYPE_MASTER_BLUEPRINT.md) | Internal Engineering & Architecture | Full `v3.2` technical spec: 5 UX surfaces (`/`, `/ops`, `/client`, `/fi`, `/admin`), 11-row RBAC, domain TypeScript models, PostgreSQL 16 RLS rules, 12 pre-production security gates, and Day 1–14 execution checklist. |
| [`Anhama_Trading_PLC_Operations_Concept_Note_v3.pdf`](./docs/Anhama_Trading_PLC_Operations_Concept_Note_v3.pdf) *(+ [`.docx`](./docs/Anhama_Trading_PLC_Operations_Concept_Note_v3.docx))* | Executive Counterparty Pitch (`CEO & Co-Founder`) | Commercial proposal (`v3.2 Parity`, 5 pages): three-sided asset-trust & financing rail, 6 unified modules, and focused 8-week Phase 1 Wedge roadmap (zero internal repo/audit jargon). |
| [`Anhama_Partner_Bank_Credit_Brief.pdf`](./docs/Anhama_Partner_Bank_Credit_Brief.pdf) *(+ [`.docx`](./docs/Anhama_Partner_Bank_Credit_Brief.docx))* | Partner Banks, DBE, MFIs & SACCOs | Standalone 1-page credit-committee brief covering `Proclamation 1147/2019` EMCR serial provenance, DBE lease splits, EV Battery `SoH` / DSCR underwriting, 3-level escalation ladder, and Remarketing Backstop. |
| [`GITHUB_REPOS_AND_AUDIT_LINKS.md`](./docs/GITHUB_REPOS_AND_AUDIT_LINKS.md) | Engineering Audit & Due Diligence | Exact clickable GitHub repository links, direct file blob links, `3` Public vs. `7` Private repo status, pinned SHAs, leftover config refs, and `0 KB` empty repo warnings. |
| [`harvest-register.md`](./docs/harvest-register.md) | Internal Engineering Governance | Commit-pinned provenance & code-security sign-off register (exact repo, SHA, file paths, and adaptation disposition) prior to merging external code. |
| [`ADR-001_PRODUCTION_UI_STACK.md`](./docs/ADR-001_PRODUCTION_UI_STACK.md) | Technical Architecture Decision | Formal Track 2 UI stack decision template reconciling disposable Track 1 React vs. `AD-PRMS ADR-002` (Django + htmx + Alpine.js). |
