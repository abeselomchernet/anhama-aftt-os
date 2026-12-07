import type { CurrencyCode, EtbMoney, Money, UsdMoney } from '../domain/money';

export type { CurrencyCode, Cents, EtbCents, UsdCents, Money, EtbMoney, UsdMoney } from '../domain/money';

export type DataMode = 'SYNTHETIC_DEMO';

export type PortalSurface = 'public' | 'ops' | 'client' | 'fi' | 'admin' | 'verify';

export type AfttPersonaRole =
  | 'CEO_COFOUNDER'
  | 'IMPORT_EXPORT_SPECIALIST'
  | 'SITE_OPERATOR'
  | 'YARD_PARTS_CASHIER'
  | 'FINANCE_CPA'
  | 'FI_LOAN_ANALYST'
  | 'FI_CREDIT_APPROVER'
  | 'CLIENT_SITE_SUPERVISOR'
  | 'CONTRACTOR_OWNER'
  | 'EXTERNAL_VERIFIER'
  | 'ORG_SYSADMIN';

export type OperatingEntityId = 'OWN-ANHAMA-TRADING' | 'PRJ-CIVIL-DIV';

export interface AfttPersonaProfile {
  readonly id: string;
  readonly role: AfttPersonaRole;
  readonly displayName: string;
  readonly titleEn: string;
  readonly titleAm: string;
  readonly surface: PortalSurface;
  readonly defaultRoute: string;
  readonly operatingEntityId?: OperatingEntityId;
  readonly clientCounterpartyId?: string;
  readonly partnerBankId?: string;
  readonly partnerBankName?: string;
  readonly verifierScopeId?: string;
  readonly canApproveActions: boolean;
  readonly summaryRestriction: string;
}

export interface OperatingEntity {
  readonly id: OperatingEntityId;
  readonly code: string;
  readonly legalName: string;
  readonly sectorFocus: string;
  readonly baseCurrency: CurrencyCode;
}

export interface AuditEventRecord {
  readonly id: string;
  readonly seq: number;
  readonly timestampIso: string;
  readonly actorId: string;
  readonly actorRole: AfttPersonaRole;
  readonly surface: PortalSurface;
  readonly module: string;
  readonly action: string;
  readonly recordType: string;
  readonly recordId: string;
  readonly reason: string;
  readonly prevHashSha256: string;
  readonly eventHashSha256: string;
  readonly operatingEntityId?: OperatingEntityId;
  readonly clientCounterpartyId?: string;
  readonly partnerBankId?: string;
}

export interface MakerCheckerApproval {
  readonly id: string;
  readonly requestNumber: string;
  readonly category:
    | 'HOUR_DISPUTE_RESOLUTION'
    | 'COVENANT_ESCALATION'
    | 'REMARKETING_BACKSTOP'
    | 'MANUAL_JOURNAL'
    | 'RECON_VARIANCE_ADJUSTMENT';
  readonly title: string;
  readonly targetRecordType: string;
  readonly targetRecordId: string;
  readonly makerActorId: string;
  readonly makerRole: AfttPersonaRole;
  readonly checkerActorId?: string;
  readonly checkerRole?: AfttPersonaRole;
  readonly status: 'PENDING' | 'APPROVED' | 'REJECTED';
  readonly finalized: boolean;
  readonly requestedAtIso: string;
  readonly decidedAtIso?: string;
  readonly decisionComment?: string;
  readonly payloadHashSha256: string;
  readonly creditAdjustmentEtb?: EtbMoney;
}

export interface SyntheticLedgerSummary {
  readonly operatingEntityId: OperatingEntityId;
  readonly totalDebitEtb: EtbMoney;
  readonly totalCreditEtb: EtbMoney;
  readonly balanced: boolean;
  readonly depositEscrowTieOutPct: number;
  readonly taxMode: 'NON_FISCAL_DRAFT_ONLY';
  readonly statutoryNotice: string;
}

export interface FxRateProvenance {
  readonly pair: 'USD/ETB';
  readonly rateFixedPoint: string;
  readonly rateDateGc: string;
  readonly sourceLabel: string;
}

export type AnyMoney = Money<CurrencyCode> | EtbMoney | UsdMoney;
