import type {
  AfttWorkspaceState,
  AuditEventRecord,
  BorrowerDataShareConsent,
  ClientPaymentSubmission,
  CorridorDocumentType,
  EtbMoney,
  MachineryLoanFacility,
  PublicInquiryLead,
  RemarketingBackstopCase,
  RentToOwnCreditPassport,
  RentalOrFinanceContract,
} from '../types';

export type AdapterMode = 'MOCK_SYNTHETIC';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type PersistenceDurabilityMode = 'LOCAL_STORAGE_PERSISTENT' | 'EPHEMERAL_MEMORY_FALLBACK';

export type PersistenceFailureReason =
  | 'NONE'
  | 'STORAGE_UNAVAILABLE'
  | 'STORAGE_READ_FAILED'
  | 'STORAGE_WRITE_FAILED'
  | 'CORRUPT_PAYLOAD_RECOVERED';

export const EPHEMERAL_STORAGE_DISCLOSURE =
  'DEMO DATA IS TEMPORARY — CHANGES WILL NOT SURVIVE RELOAD.' as const;

export interface AfttPersistenceStatus {
  readonly mode: PersistenceDurabilityMode;
  readonly isPersistent: boolean;
  readonly reason: PersistenceFailureReason;
  readonly disclosureText: string | null;
  readonly diagnosticDetail?: string;
}

export interface LoadedAfttPersistenceResult {
  readonly state: AfttWorkspaceState;
  readonly source: 'storage' | 'seed';
  readonly recoveredFromInvalidState: boolean;
  readonly status: AfttPersistenceStatus;
  readonly warning?: string;
}

export interface AfttPersistencePort {
  readonly storageKey: string;
  getStatus(): AfttPersistenceStatus;
  loadState(): LoadedAfttPersistenceResult;
  saveState(nextState: AfttWorkspaceState): AfttPersistenceStatus;
  resetState(): AfttWorkspaceState;
}

export type AdapterErrorCode =
  | 'RBAC_DENIED'
  | 'SOD_VIOLATION'
  | 'CONSENT_REQUIRED'
  | 'TENANT_ISOLATION'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'SCOPE_LOCKED';

export interface AdapterMutationSuccess {
  readonly ok: true;
  readonly state: AfttWorkspaceState;
  readonly message: string;
  readonly auditEvent?: AuditEventRecord;
}

export interface AdapterMutationFailure {
  readonly ok: false;
  readonly error: string;
  readonly code: AdapterErrorCode;
}

export type AdapterMutationResult = AdapterMutationSuccess | AdapterMutationFailure;

export interface VerifyCustomsDocInput {
  readonly shipmentId: string;
  readonly docType: CorridorDocumentType;
  readonly referenceCode: string;
  readonly actorId: string;
}

export interface RegisterShipmentAssetsInput {
  readonly shipmentId: string;
  readonly actorId: string;
}

export interface SubmitHourLogInput {
  readonly assetId: string;
  readonly assignmentOrProjectId: string;
  readonly captureDateGc: string;
  readonly startHourMeterOrKm: number;
  readonly endHourMeterOrKm: number;
  readonly activeHoursClaimed: number;
  readonly clientStandbyHoursClaimed: number;
  readonly breakdownHoursLogged: number;
  readonly photoEvidenceRef: string;
  readonly actorId: string;
}

export interface ContestOrSignHourLogInput {
  readonly hourLogId: string;
  readonly decision: 'CONFIRMED' | 'DISPUTED';
  readonly contestedHours: number;
  readonly reason: string;
  readonly actorId: string;
}

export interface ResolveHr01DisputeInput {
  readonly approvalId: string;
  readonly decision: 'APPROVED_CREDIT_NOTE' | 'REJECTED_BILL_FULL';
  readonly approvedStandbyHours: number;
  readonly comment: string;
  readonly checkerActorId: string;
}

export interface GrantConsentInput {
  readonly passportId: string;
  readonly partnerInstitutionId: string;
  readonly partnerInstitutionName: string;
  readonly purpose: string;
  readonly scope: BorrowerDataShareConsent['scope'];
  readonly expiresAtGc: string;
  readonly actorId: string;
}

export interface RevokeConsentInput {
  readonly consentId: string;
  readonly actorId: string;
}

export interface SubmitClientPaymentInput {
  readonly contractOrLoanId: string;
  readonly paymentPurpose: ClientPaymentSubmission['paymentPurpose'];
  readonly channel: ClientPaymentSubmission['channel'];
  readonly amountEtb: EtbMoney;
  readonly bankRefNumber: string;
  readonly actorId: string;
}

export interface IssueSparePartsInput {
  readonly bookingId: string;
  readonly assetId: string;
  readonly skuId: string;
  readonly qty: number;
  readonly actorId: string;
}

export interface ReconcileLineInput {
  readonly reconLineId: string;
  readonly action: 'MATCH_POST' | 'ESCALATE_VARIANCE';
  readonly actorId: string;
  readonly note: string;
}

export interface AuthorizeRemarketingInput {
  readonly remarketingCaseId: string;
  readonly nextStage: RemarketingBackstopCase['stage'];
  readonly recoveredProceedsEtb?: EtbMoney;
  readonly actorId: string;
}

export interface RevokeDeviceSessionInput {
  readonly sessionId: string;
  readonly reason: string;
  readonly actorId: string;
}

export interface SubmitPublicLeadInput {
  readonly inquiryType: PublicInquiryLead['inquiryType'];
  readonly companyOrCallerName: string;
  readonly phoneOrCorporateEmail: string;
  readonly requestedAssetClass: string;
  readonly estimatedMonthlySavingsEtb?: EtbMoney;
}

export interface AfttDomainAdapter {
  readonly adapterKind: AdapterMode;
  readonly dataMode: 'SYNTHETIC_DEMO';

  verifyCustomsDocument(state: AfttWorkspaceState, input: VerifyCustomsDocInput): AdapterMutationResult;
  registerShipmentToFleet(state: AfttWorkspaceState, input: RegisterShipmentAssetsInput): AdapterMutationResult;

  submitHourLog(state: AfttWorkspaceState, input: SubmitHourLogInput): AdapterMutationResult;
  contestOrSignHourLog(state: AfttWorkspaceState, input: ContestOrSignHourLogInput): AdapterMutationResult;
  resolveHr01Dispute(state: AfttWorkspaceState, input: ResolveHr01DisputeInput): AdapterMutationResult;

  grantBorrowerConsent(state: AfttWorkspaceState, input: GrantConsentInput): AdapterMutationResult;
  revokeBorrowerConsent(state: AfttWorkspaceState, input: RevokeConsentInput): AdapterMutationResult;

  submitClientPayment(state: AfttWorkspaceState, input: SubmitClientPaymentInput): AdapterMutationResult;
  issueSparePartsForService(state: AfttWorkspaceState, input: IssueSparePartsInput): AdapterMutationResult;
  reconcileYardLine(state: AfttWorkspaceState, input: ReconcileLineInput): AdapterMutationResult;

  acknowledgeCovenantAlert(state: AfttWorkspaceState, alertId: string, actorId: string): AdapterMutationResult;
  authorizeRemarketingBackstop(state: AfttWorkspaceState, input: AuthorizeRemarketingInput): AdapterMutationResult;
  revokeAdminDeviceSession(state: AfttWorkspaceState, input: RevokeDeviceSessionInput): AdapterMutationResult;
  submitPublicInquiryLead(state: AfttWorkspaceState, input: SubmitPublicLeadInput): AdapterMutationResult;

  getConsentedPassportsForActor(
    state: AfttWorkspaceState,
    actorId: string,
    referenceDateGc: string
  ): readonly RentToOwnCreditPassport[];
  getVisibleLoanFacilitiesForActor(state: AfttWorkspaceState, actorId: string): readonly MachineryLoanFacility[];
  getVisibleContractsForActor(state: AfttWorkspaceState, actorId: string): readonly RentalOrFinanceContract[];
}
