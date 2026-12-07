import type {
  AfttPersonaProfile,
  AfttPersonaRole,
  BorrowerDataShareConsent,
  PortalSurface,
} from '../types';

export type AfttAction =
  | 'CLEAR_IMPORT_CUSTOMS'
  | 'REGISTER_IMPORTED_ASSETS'
  | 'SUBMIT_HOUR_LOG'
  | 'CONTEST_OR_SIGN_HOUR_LOG'
  | 'APPROVE_HR01_DISPUTE'
  | 'SUBMIT_CLIENT_PAYMENT'
  | 'RECONCILE_PAYMENT_MATCH'
  | 'ESCALATE_RECON_VARIANCE'
  | 'ISSUE_SPARE_PARTS'
  | 'GRANT_OR_REVOKE_CONSENT'
  | 'INSPECT_CONSENTED_PASSPORT'
  | 'VERIFY_EMCR_DOSSIER'
  | 'AUTHORIZE_REMARKETING_OR_PAYG'
  | 'REVOKE_TABLET_OR_VERIFY_TOKEN'
  | 'APPROVE_PUBLIC_CMS'
  | 'POST_OR_ADJUST_LEDGER';

const ROLE_SURFACE_MAP: Record<AfttPersonaRole, readonly PortalSurface[]> = {
  CEO_COFOUNDER: ['public', 'ops', 'verify'],
  IMPORT_EXPORT_SPECIALIST: ['public', 'ops'],
  SITE_OPERATOR: ['public', 'ops'],
  YARD_PARTS_CASHIER: ['public', 'ops'],
  FINANCE_CPA: ['public', 'ops'],
  FI_LOAN_ANALYST: ['public', 'fi'],
  FI_CREDIT_APPROVER: ['public', 'fi'],
  CLIENT_SITE_SUPERVISOR: ['public', 'client'],
  CONTRACTOR_OWNER: ['public', 'client'],
  EXTERNAL_VERIFIER: ['public', 'verify'],
  ORG_SYSADMIN: ['public', 'admin', 'verify'],
};

const ACTION_ALLOWED_ROLES: Record<AfttAction, readonly AfttPersonaRole[]> = {
  CLEAR_IMPORT_CUSTOMS: ['IMPORT_EXPORT_SPECIALIST', 'CEO_COFOUNDER'],
  REGISTER_IMPORTED_ASSETS: ['IMPORT_EXPORT_SPECIALIST', 'CEO_COFOUNDER'],
  SUBMIT_HOUR_LOG: ['SITE_OPERATOR'],
  CONTEST_OR_SIGN_HOUR_LOG: ['CLIENT_SITE_SUPERVISOR'],
  APPROVE_HR01_DISPUTE: ['CEO_COFOUNDER'],
  SUBMIT_CLIENT_PAYMENT: ['CONTRACTOR_OWNER'],
  RECONCILE_PAYMENT_MATCH: ['YARD_PARTS_CASHIER', 'FINANCE_CPA'],
  ESCALATE_RECON_VARIANCE: ['YARD_PARTS_CASHIER', 'FINANCE_CPA', 'CEO_COFOUNDER'],
  ISSUE_SPARE_PARTS: ['YARD_PARTS_CASHIER'],
  GRANT_OR_REVOKE_CONSENT: ['CONTRACTOR_OWNER'],
  INSPECT_CONSENTED_PASSPORT: ['FI_LOAN_ANALYST', 'FI_CREDIT_APPROVER'],
  VERIFY_EMCR_DOSSIER: ['FI_LOAN_ANALYST'],
  AUTHORIZE_REMARKETING_OR_PAYG: ['FI_CREDIT_APPROVER', 'CEO_COFOUNDER'],
  REVOKE_TABLET_OR_VERIFY_TOKEN: ['ORG_SYSADMIN'],
  APPROVE_PUBLIC_CMS: ['ORG_SYSADMIN', 'CEO_COFOUNDER'],
  POST_OR_ADJUST_LEDGER: ['FINANCE_CPA', 'CEO_COFOUNDER'],
};

/**
 * Gate 12: Org SysAdmin is strictly barred from business, financial, credit, and dispute approvals.
 */
const SYSADMIN_FORBIDDEN_BUSINESS_ACTIONS: ReadonlySet<AfttAction> = new Set<AfttAction>([
  'CLEAR_IMPORT_CUSTOMS',
  'REGISTER_IMPORTED_ASSETS',
  'SUBMIT_HOUR_LOG',
  'CONTEST_OR_SIGN_HOUR_LOG',
  'APPROVE_HR01_DISPUTE',
  'SUBMIT_CLIENT_PAYMENT',
  'RECONCILE_PAYMENT_MATCH',
  'ESCALATE_RECON_VARIANCE',
  'ISSUE_SPARE_PARTS',
  'GRANT_OR_REVOKE_CONSENT',
  'INSPECT_CONSENTED_PASSPORT',
  'VERIFY_EMCR_DOSSIER',
  'AUTHORIZE_REMARKETING_OR_PAYG',
  'POST_OR_ADJUST_LEDGER',
]);

export interface RbacDecision {
  readonly allowed: boolean;
  readonly reason: string;
}

export function canPersonaAccessSurface(persona: AfttPersonaProfile, surface: PortalSurface): boolean {
  return ROLE_SURFACE_MAP[persona.role].includes(surface);
}

export function authorizePersonaAction(persona: AfttPersonaProfile, action: AfttAction): RbacDecision {
  if (persona.role === 'ORG_SYSADMIN' && SYSADMIN_FORBIDDEN_BUSINESS_ACTIONS.has(action)) {
    return {
      allowed: false,
      reason: `SoD block (Gate 12): ORG_SYSADMIN cannot execute business/financial action "${action}".`,
    };
  }
  const allowedRoles = ACTION_ALLOWED_ROLES[action];
  if (!allowedRoles.includes(persona.role)) {
    return {
      allowed: false,
      reason: `Role "${persona.role}" is not permitted to perform "${action}".`,
    };
  }
  return { allowed: true, reason: `Authorized for ${persona.role}.` };
}

export function assertMakerCheckerSeparation(makerActorId: string, checkerActorId: string): RbacDecision {
  if (!makerActorId || !checkerActorId) {
    return { allowed: false, reason: 'Both makerActorId and checkerActorId are required.' };
  }
  if (makerActorId === checkerActorId) {
    return {
      allowed: false,
      reason: `Maker-Checker SoD violation: actor "${checkerActorId}" cannot approve their own submission.`,
    };
  }
  return { allowed: true, reason: 'Maker and Checker are distinct actors.' };
}

export function assertPartnerBankIsolation(
  persona: AfttPersonaProfile,
  recordPartnerBankId: string | undefined
): RbacDecision {
  if (persona.role !== 'FI_LOAN_ANALYST' && persona.role !== 'FI_CREDIT_APPROVER') {
    return { allowed: true, reason: 'Non-FI persona checked elsewhere.' };
  }
  if (!persona.partnerBankId || !recordPartnerBankId) {
    return { allowed: false, reason: 'Missing partnerBankId tenant boundary on FI access.' };
  }
  if (persona.partnerBankId !== recordPartnerBankId) {
    return {
      allowed: false,
      reason: `Cross-bank isolation block: "${persona.partnerBankId}" cannot access "${recordPartnerBankId}" record.`,
    };
  }
  return { allowed: true, reason: 'Same partner bank boundary verified.' };
}

export function assertClientIsolation(
  persona: AfttPersonaProfile,
  recordClientCounterpartyId: string | undefined
): RbacDecision {
  if (persona.role !== 'CONTRACTOR_OWNER' && persona.role !== 'CLIENT_SITE_SUPERVISOR') {
    return { allowed: true, reason: 'Non-client persona checked elsewhere.' };
  }
  if (!persona.clientCounterpartyId || !recordClientCounterpartyId) {
    return { allowed: false, reason: 'Missing clientCounterpartyId tenant boundary.' };
  }
  if (persona.clientCounterpartyId !== recordClientCounterpartyId) {
    return {
      allowed: false,
      reason: `Cross-client isolation block: "${persona.clientCounterpartyId}" cannot access "${recordClientCounterpartyId}".`,
    };
  }
  return { allowed: true, reason: 'Same client counterparty verified.' };
}

export function findActiveBorrowerConsent(
  consents: readonly BorrowerDataShareConsent[],
  partnerBankId: string,
  clientCounterpartyId: string,
  referenceDateGc: string
): BorrowerDataShareConsent | undefined {
  return consents.find(
    (c) =>
      c.partnerInstitutionId === partnerBankId &&
      c.clientCounterpartyId === clientCounterpartyId &&
      !c.revokedAtIso &&
      c.expiresAtGc >= referenceDateGc
  );
}
