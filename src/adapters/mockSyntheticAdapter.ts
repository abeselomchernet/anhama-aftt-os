import { assertMoneyValid, makeEtb } from '../domain/money';
import {
  assertClientIsolation,
  assertMakerCheckerSeparation,
  assertPartnerBankIsolation,
  authorizePersonaAction,
  findActiveBorrowerConsent,
  type AfttAction,
} from '../security/afttRbac';
import { sha256HexSync } from '../security/hashChain';
import type {
  AfttPersonaProfile,
  AfttWorkspaceState,
  AuditEventRecord,
  BorrowerDataShareConsent,
  ClientPaymentSubmission,
  MachineryLoanFacility,
  MakerCheckerApproval,
  PortalSurface,
  PublicInquiryLead,
  RentToOwnCreditPassport,
  RentalOrFinanceContract,
} from '../types';
import type {
  AdapterMutationFailure,
  AdapterMutationResult,
  AfttDomainAdapter,
  AuthorizeRemarketingInput,
  ContestOrSignHourLogInput,
  GrantConsentInput,
  IssueSparePartsInput,
  ReconcileLineInput,
  RegisterShipmentAssetsInput,
  ResolveHr01DisputeInput,
  RevokeConsentInput,
  RevokeDeviceSessionInput,
  SubmitClientPaymentInput,
  SubmitHourLogInput,
  SubmitPublicLeadInput,
  VerifyCustomsDocInput,
} from './types';

function fail(error: string, code: AdapterMutationFailure['code']): AdapterMutationFailure {
  return { ok: false, error, code };
}

function findPersona(state: AfttWorkspaceState, actorId: string): AfttPersonaProfile | undefined {
  return state.personas.find((p) => p.id === actorId);
}

function authorizeOrFail(
  state: AfttWorkspaceState,
  actorId: string,
  action: AfttAction
): { ok: true; persona: AfttPersonaProfile } | { ok: false; failure: AdapterMutationFailure } {
  const persona = findPersona(state, actorId);
  if (!persona) {
    return { ok: false, failure: fail(`Unknown actorId "${actorId}".`, 'NOT_FOUND') };
  }
  const decision = authorizePersonaAction(persona, action);
  if (!decision.allowed) {
    const code = persona.role === 'ORG_SYSADMIN' ? 'SOD_VIOLATION' : 'RBAC_DENIED';
    return { ok: false, failure: fail(decision.reason, code) };
  }
  return { ok: true, persona };
}

function appendAudit(
  state: AfttWorkspaceState,
  params: {
    actor: AfttPersonaProfile;
    surface: PortalSurface;
    module: string;
    action: string;
    recordType: string;
    recordId: string;
    reason: string;
    nowIso: string;
    clientCounterpartyId?: string;
    partnerBankId?: string;
  }
): { readonly events: readonly AuditEventRecord[]; readonly created: AuditEventRecord } {
  const last = state.auditEvents[state.auditEvents.length - 1];
  const prevHash = last?.eventHashSha256 ?? '0'.repeat(64);
  const seq = (last?.seq ?? 0) + 1;
  const payload = JSON.stringify({
    seq,
    timestampIso: params.nowIso,
    actorId: params.actor.id,
    actorRole: params.actor.role,
    action: params.action,
    recordType: params.recordType,
    recordId: params.recordId,
    reason: params.reason,
    prevHash,
  });
  const created: AuditEventRecord = {
    id: `AUD-${String(seq).padStart(4, '0')}`,
    seq,
    timestampIso: params.nowIso,
    actorId: params.actor.id,
    actorRole: params.actor.role,
    surface: params.surface,
    module: params.module,
    action: params.action,
    recordType: params.recordType,
    recordId: params.recordId,
    reason: params.reason,
    prevHashSha256: prevHash,
    eventHashSha256: sha256HexSync(payload),
    operatingEntityId: params.actor.operatingEntityId,
    clientCounterpartyId: params.clientCounterpartyId,
    partnerBankId: params.partnerBankId,
  };
  return { events: [...state.auditEvents, created], created };
}

function nowTimestampIso(state: AfttWorkspaceState): string {
  // Deterministic progression in tests while staying monotonic on valid ISO timestamps
  const baseMs = Date.parse(state.lastUpdatedIso) || Date.parse('2026-12-06T09:00:00.000Z');
  return new Date(Math.max(Date.now(), baseMs + 1000)).toISOString();
}

export const mockSyntheticAdapter: AfttDomainAdapter = {
  adapterKind: 'MOCK_SYNTHETIC',
  dataMode: 'SYNTHETIC_DEMO',

  verifyCustomsDocument(state: AfttWorkspaceState, input: VerifyCustomsDocInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'CLEAR_IMPORT_CUSTOMS');
    if (!auth.ok) return auth.failure;

    const shipment = state.shipments.find((s) => s.id === input.shipmentId);
    if (!shipment) return fail(`Shipment "${input.shipmentId}" not found.`, 'NOT_FOUND');

    const nowIso = nowTimestampIso(state);
    const updatedChecklist = shipment.documentChecklist.map((doc) =>
      doc.docType === input.docType
        ? {
            ...doc,
            status: 'verified' as const,
            sha256Hex: sha256HexSync(`${shipment.id}:${doc.docType}:${input.referenceCode}`),
            updatedAtIso: nowIso,
          }
        : doc
    );

    const allVerified = updatedChecklist.every((d) => d.status === 'verified');
    const nextStatus = allVerified ? ('cleared' as const) : shipment.status;
    const nextCheckpoint = allVerified ? ('GERJI_YARD' as const) : shipment.currentCheckpoint;

    const nextShipments = state.shipments.map((s) =>
      s.id === shipment.id
        ? {
            ...s,
            documentChecklist: updatedChecklist,
            status: nextStatus,
            currentCheckpoint: nextCheckpoint,
          }
        : s
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'ops',
      module: 'corridor',
      action: 'VERIFY_CUSTOMS_DOCUMENT',
      recordType: 'ImportShipment',
      recordId: shipment.id,
      reason: `Verified ${input.docType} (${input.referenceCode}) at ${nextCheckpoint}.`,
      nowIso,
    });

    const nextState: AfttWorkspaceState = {
      ...state,
      revision: state.revision + 1,
      lastUpdatedIso: nowIso,
      shipments: nextShipments,
      shipmentAudits: [
        ...state.shipmentAudits,
        {
          id: `SHP-AUD-${String(state.shipmentAudits.length + 1).padStart(3, '0')}`,
          shipmentId: shipment.id,
          checkpoint: nextCheckpoint,
          actorId: auth.persona.id,
          actorRole: auth.persona.role,
          action: allVerified ? 'CUSTOMS_CLEARED_GERJI' : 'DOCUMENT_VERIFIED',
          note: `Document ${input.docType} verified (${input.referenceCode}).`,
          recordedAtIso: nowIso,
        },
      ],
      auditEvents: audit.events,
    };

    return {
      ok: true,
      state: nextState,
      auditEvent: audit.created,
      message: allVerified
        ? `${shipment.id} cleared through Customs to Gerji Yard.`
        : `Document ${input.docType} verified on ${shipment.id}.`,
    };
  },

  registerShipmentToFleet(state: AfttWorkspaceState, input: RegisterShipmentAssetsInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'REGISTER_IMPORTED_ASSETS');
    if (!auth.ok) return auth.failure;

    const shipment = state.shipments.find((s) => s.id === input.shipmentId);
    if (!shipment) return fail(`Shipment "${input.shipmentId}" not found.`, 'NOT_FOUND');
    if (shipment.status !== 'cleared' && shipment.status !== 'delivered') {
      return fail(
        `Shipment "${shipment.id}" must reach customs status "cleared" before Gerji fleet & SKU intake.`,
        'VALIDATION_ERROR'
      );
    }

    const nowIso = nowTimestampIso(state);
    const nextAssets = state.assets.map((asset) =>
      shipment.linkedAssetIds.includes(asset.id)
        ? { ...asset, customsDeclarationRef: asset.customsDeclarationRef ?? `SYN-CLEARED-${shipment.id}` }
        : asset
    );
    const nextParts = state.spareParts.map((sku) => {
      const incoming = shipment.linkedPartsSkus.find((p) => p.skuId === sku.id);
      return incoming && !shipment.registeredToFleet
        ? { ...sku, qtyOnHand: sku.qtyOnHand + incoming.qty }
        : sku;
    });
    const nextShipments = state.shipments.map((s) =>
      s.id === shipment.id ? { ...s, status: 'delivered' as const, registeredToFleet: true } : s
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'ops',
      module: 'corridor',
      action: 'REGISTER_SHIPMENT_TO_FLEET',
      recordType: 'ImportShipment',
      recordId: shipment.id,
      reason: `Registered ${shipment.linkedAssetIds.length} serialized machines & parts into Gerji register.`,
      nowIso,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `${shipment.id} reconciled into asset register and Gerji spare-parts stock.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        assets: nextAssets,
        spareParts: nextParts,
        shipments: nextShipments,
        auditEvents: audit.events,
      },
    };
  },

  submitHourLog(state: AfttWorkspaceState, input: SubmitHourLogInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'SUBMIT_HOUR_LOG');
    if (!auth.ok) return auth.failure;

    if (
      !Number.isFinite(input.activeHoursClaimed) ||
      !Number.isFinite(input.clientStandbyHoursClaimed) ||
      input.activeHoursClaimed < 0 ||
      input.clientStandbyHoursClaimed < 0 ||
      input.endHourMeterOrKm < input.startHourMeterOrKm
    ) {
      return fail('Invalid hour-meter or standby claim values.', 'VALIDATION_ERROR');
    }

    const asset = state.assets.find((a) => a.id === input.assetId);
    if (!asset) return fail(`Asset "${input.assetId}" not found.`, 'NOT_FOUND');

    const nowIso = nowTimestampIso(state);
    const newId = `LOG-${input.captureDateGc}-${String(state.hourLogs.length + 1).padStart(2, '0')}`;
    const logRecord = {
      id: newId,
      assetId: asset.id,
      clientCounterpartyId: asset.clientCounterpartyId,
      assignmentOrProjectId: input.assignmentOrProjectId,
      captureDateGc: input.captureDateGc,
      offlineCapturedAtIso: nowIso,
      syncedToServer: true,
      operatorActorId: auth.persona.id,
      startHourMeterOrKm: input.startHourMeterOrKm,
      endHourMeterOrKm: input.endHourMeterOrKm,
      originalActiveHoursClaimed: input.activeHoursClaimed,
      originalStandbyHoursClaimed: input.clientStandbyHoursClaimed,
      activeHoursClaimed: input.activeHoursClaimed,
      clientStandbyHoursClaimed: input.clientStandbyHoursClaimed,
      contestedHours: 0,
      breakdownHoursLogged: input.breakdownHoursLogged,
      photoProofHashSha256: sha256HexSync(`${asset.id}:${input.captureDateGc}:${input.photoEvidenceRef}`),
      reviewSlaExpiresAtIso: new Date(Date.parse(nowIso) + 48 * 3600 * 1000).toISOString(),
      clientSupervisorSignOff: 'PENDING' as const,
    };

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'ops',
      module: 'telemetry',
      action: 'SUBMIT_OFFLINE_HOUR_LOG',
      recordType: 'AssetTelemetryOrHourLog',
      recordId: newId,
      reason: `Submitted ${input.activeHoursClaimed}h active / ${input.clientStandbyHoursClaimed}h standby.`,
      nowIso,
      clientCounterpartyId: asset.clientCounterpartyId,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Hour log ${newId} captured with photo proof hash.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        hourLogs: [...state.hourLogs, logRecord],
        auditEvents: audit.events,
      },
    };
  },

  contestOrSignHourLog(state: AfttWorkspaceState, input: ContestOrSignHourLogInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'CONTEST_OR_SIGN_HOUR_LOG');
    if (!auth.ok) return auth.failure;

    const log = state.hourLogs.find((l) => l.id === input.hourLogId);
    if (!log) return fail(`Hour log "${input.hourLogId}" not found.`, 'NOT_FOUND');

    const isolation = assertClientIsolation(auth.persona, log.clientCounterpartyId);
    if (!isolation.allowed) return fail(isolation.reason, 'TENANT_ISOLATION');

    if (input.decision === 'DISPUTED' && (input.contestedHours <= 0 || !input.reason.trim())) {
      return fail('Disputing an hour log requires positive contestedHours and reason.', 'VALIDATION_ERROR');
    }

    const nowIso = nowTimestampIso(state);
    const signOffHash = sha256HexSync(`${log.id}:${auth.persona.id}:${input.decision}:${input.contestedHours}:${nowIso}`);
    let nextApprovals = state.approvals;
    let approvalId = log.makerCheckerApprovalId;

    if (input.decision === 'DISPUTED' && !approvalId) {
      approvalId = `MC-HR01-${String(state.approvals.length + 1).padStart(3, '0')}`;
      const newApproval: MakerCheckerApproval = {
        id: approvalId,
        requestNumber: `REQ-HR01-${state.approvals.length + 10}`,
        category: 'HOUR_DISPUTE_RESOLUTION',
        title: `Resolve ${input.contestedHours}h dispute on ${log.id}`,
        targetRecordType: 'AssetTelemetryOrHourLog',
        targetRecordId: log.id,
        makerActorId: log.operatorActorId,
        makerRole: 'SITE_OPERATOR',
        status: 'PENDING',
        finalized: false,
        requestedAtIso: nowIso,
        payloadHashSha256: signOffHash,
      };
      nextApprovals = [...state.approvals, newApproval];
    }

    const nextLogs = state.hourLogs.map((l) =>
      l.id === log.id
        ? {
            ...l,
            // Preserve originalActiveHoursClaimed and originalStandbyHoursClaimed intact!
            contestedHours: input.decision === 'DISPUTED' ? input.contestedHours : 0,
            approvedBillableActiveHours:
              input.decision === 'CONFIRMED' ? l.originalActiveHoursClaimed : l.approvedBillableActiveHours,
            approvedBillableStandbyHours:
              input.decision === 'CONFIRMED' ? l.originalStandbyHoursClaimed : l.approvedBillableStandbyHours,
            clientSupervisorSignOff: input.decision,
            clientSignOffActorId: auth.persona.id,
            clientSignOffSha256: signOffHash,
            clientContestReason: input.decision === 'DISPUTED' ? input.reason : undefined,
            disputeCaseStatus: input.decision === 'DISPUTED' ? ('OPEN' as const) : undefined,
            makerCheckerApprovalId: approvalId,
          }
        : l
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'client',
      module: 'rentals-billing',
      action: input.decision === 'DISPUTED' ? 'CLIENT_CONTEST_HOUR_LOG' : 'CLIENT_CONFIRM_HOUR_LOG',
      recordType: 'AssetTelemetryOrHourLog',
      recordId: log.id,
      reason: input.reason || 'Client site supervisor confirmed operator hour log.',
      nowIso,
      clientCounterpartyId: log.clientCounterpartyId,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message:
        input.decision === 'DISPUTED'
          ? `Hour log ${log.id} contested (${input.contestedHours}h) and routed to Maker-Checker HR-01.`
          : `Hour log ${log.id} confirmed cleanly by client supervisor.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        hourLogs: nextLogs,
        approvals: nextApprovals,
        auditEvents: audit.events,
      },
    };
  },

  resolveHr01Dispute(state: AfttWorkspaceState, input: ResolveHr01DisputeInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.checkerActorId, 'APPROVE_HR01_DISPUTE');
    if (!auth.ok) return auth.failure;

    const approval = state.approvals.find((a) => a.id === input.approvalId);
    if (!approval) return fail(`Approval "${input.approvalId}" not found.`, 'NOT_FOUND');

    const sod = assertMakerCheckerSeparation(approval.makerActorId, auth.persona.id);
    if (!sod.allowed) return fail(sod.reason, 'SOD_VIOLATION');

    if (approval.finalized) {
      return fail(`Approval "${approval.id}" is already finalized.`, 'VALIDATION_ERROR');
    }

    const log = state.hourLogs.find((l) => l.id === approval.targetRecordId);
    if (!log) return fail(`Target hour log "${approval.targetRecordId}" not found.`, 'NOT_FOUND');

    if (input.approvedStandbyHours < 0 || input.approvedStandbyHours > log.originalStandbyHoursClaimed) {
      return fail(
        `approvedStandbyHours (${input.approvedStandbyHours}) must lie within 0..${log.originalStandbyHoursClaimed}.`,
        'VALIDATION_ERROR'
      );
    }

    const nowIso = nowTimestampIso(state);
    const nextApprovals = state.approvals.map((a) =>
      a.id === approval.id
        ? {
            ...a,
            checkerActorId: auth.persona.id,
            checkerRole: auth.persona.role,
            status: 'APPROVED' as const,
            finalized: true,
            decidedAtIso: nowIso,
            decisionComment: input.comment,
          }
        : a
    );

    const nextLogs = state.hourLogs.map((l) =>
      l.id === log.id
        ? {
            ...l,
            // Non-destructive CAS rule: original operator claim stays immutable!
            approvedBillableActiveHours: l.originalActiveHoursClaimed,
            approvedBillableStandbyHours: input.approvedStandbyHours,
            disputeCaseStatus: input.decision,
          }
        : l
    );

    const nextContracts = state.contracts.map((c) =>
      c.id === log.assignmentOrProjectId ? { ...c, status: 'ACTIVE' as const } : c
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'ops',
      module: 'rentals-billing',
      action: 'RESOLVE_HR01_DISPUTE',
      recordType: 'MakerCheckerApproval',
      recordId: approval.id,
      reason: `Checker resolved ${log.id} (${input.decision}); original claimed ${log.originalStandbyHoursClaimed}h standby preserved, approved billable standby=${input.approvedStandbyHours}h.`,
      nowIso,
      clientCounterpartyId: log.clientCounterpartyId,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `HR-01 dispute ${approval.id} finalized cleanly with Maker-Checker SHA-256 lock.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        approvals: nextApprovals,
        hourLogs: nextLogs,
        contracts: nextContracts,
        auditEvents: audit.events,
      },
    };
  },

  grantBorrowerConsent(state: AfttWorkspaceState, input: GrantConsentInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'GRANT_OR_REVOKE_CONSENT');
    if (!auth.ok) return auth.failure;

    const passport = state.passports.find((p) => p.id === input.passportId);
    if (!passport) return fail(`Passport "${input.passportId}" not found.`, 'NOT_FOUND');

    const isolation = assertClientIsolation(auth.persona, passport.clientCounterpartyId);
    if (!isolation.allowed) return fail(isolation.reason, 'TENANT_ISOLATION');

    const nowIso = nowTimestampIso(state);
    const consentId = `CNS-${String(state.consents.length + 1).padStart(4, '0')}`;
    const newConsent: BorrowerDataShareConsent = {
      id: consentId,
      clientCounterpartyId: passport.clientCounterpartyId,
      contractorTinPlaceholder: passport.contractorTinPlaceholder,
      passportId: passport.id,
      partnerInstitutionId: input.partnerInstitutionId,
      partnerInstitutionName: input.partnerInstitutionName,
      purpose: input.purpose,
      scope: input.scope,
      grantedAtIso: nowIso,
      expiresAtGc: input.expiresAtGc,
      otpVerifiedSha256: sha256HexSync(`${consentId}:${passport.id}:${input.partnerInstitutionId}:${nowIso}`),
    };

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'client',
      module: 'financing-fi',
      action: 'GRANT_BORROWER_DATA_CONSENT',
      recordType: 'BorrowerDataShareConsent',
      recordId: consentId,
      reason: `Granted scoped passport consent to ${input.partnerInstitutionId} through ${input.expiresAtGc}.`,
      nowIso,
      clientCounterpartyId: passport.clientCounterpartyId,
      partnerBankId: input.partnerInstitutionId,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Consent ${consentId} granted to ${input.partnerInstitutionName}.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        consents: [...state.consents, newConsent],
        auditEvents: audit.events,
      },
    };
  },

  revokeBorrowerConsent(state: AfttWorkspaceState, input: RevokeConsentInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'GRANT_OR_REVOKE_CONSENT');
    if (!auth.ok) return auth.failure;

    const consent = state.consents.find((c) => c.id === input.consentId);
    if (!consent) return fail(`Consent "${input.consentId}" not found.`, 'NOT_FOUND');

    const isolation = assertClientIsolation(auth.persona, consent.clientCounterpartyId);
    if (!isolation.allowed) return fail(isolation.reason, 'TENANT_ISOLATION');

    const nowIso = nowTimestampIso(state);
    const nextConsents = state.consents.map((c) =>
      c.id === consent.id ? { ...c, revokedAtIso: nowIso } : c
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'client',
      module: 'financing-fi',
      action: 'REVOKE_BORROWER_DATA_CONSENT',
      recordType: 'BorrowerDataShareConsent',
      recordId: consent.id,
      reason: `Revoked data-sharing consent for ${consent.partnerInstitutionId}.`,
      nowIso,
      clientCounterpartyId: consent.clientCounterpartyId,
      partnerBankId: consent.partnerInstitutionId,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Consent ${consent.id} revoked; FI read access terminated immediately.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        consents: nextConsents,
        auditEvents: audit.events,
      },
    };
  },

  submitClientPayment(state: AfttWorkspaceState, input: SubmitClientPaymentInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'SUBMIT_CLIENT_PAYMENT');
    if (!auth.ok) return auth.failure;

    try {
      assertMoneyValid(input.amountEtb, 'ETB', { allowNegative: false, label: 'submitClientPayment.amountEtb' });
    } catch (err) {
      return fail(err instanceof Error ? err.message : 'Invalid ETB payment amount.', 'VALIDATION_ERROR');
    }
    if (input.amountEtb.amountCents <= 0) {
      return fail('Payment amount must be strictly greater than zero ETB.', 'VALIDATION_ERROR');
    }

    const contract = state.contracts.find((c) => c.id === input.contractOrLoanId);
    const loan = state.loanFacilities.find((l) => l.id === input.contractOrLoanId);
    const counterpartyId = contract?.clientCounterpartyId ?? loan?.clientCounterpartyId;
    if (!counterpartyId) return fail(`Contract or loan "${input.contractOrLoanId}" not found.`, 'NOT_FOUND');

    const isolation = assertClientIsolation(auth.persona, counterpartyId);
    if (!isolation.allowed) return fail(isolation.reason, 'TENANT_ISOLATION');

    const nowIso = nowTimestampIso(state);
    const payId = `PAY-CLI-${String(state.paymentSubmissions.length + 1).padStart(3, '0')}`;
    const newSubmission: ClientPaymentSubmission = {
      id: payId,
      submittedByPersonaId: auth.persona.id,
      clientCounterpartyId: counterpartyId,
      contractOrLoanId: input.contractOrLoanId,
      paymentPurpose: input.paymentPurpose,
      channel: input.channel,
      amountEtb: input.amountEtb,
      bankRefNumber: input.bankRefNumber,
      slipPhotoHashSha256: sha256HexSync(`${payId}:${input.bankRefNumber}:${input.amountEtb.amountCents}`),
      submittedAtIso: nowIso,
      cashierReconStatus: 'SUBMITTED',
    };

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'client',
      module: 'finance-tax',
      action: 'SUBMIT_CLIENT_PAYMENT_SLIP',
      recordType: 'ClientPaymentSubmission',
      recordId: payId,
      reason: `Submitted ${input.channel} payment ref ${input.bankRefNumber}.`,
      nowIso,
      clientCounterpartyId: counterpartyId,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Payment slip ${payId} submitted for yard cashier reconciliation.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        paymentSubmissions: [...state.paymentSubmissions, newSubmission],
        auditEvents: audit.events,
      },
    };
  },

  issueSparePartsForService(state: AfttWorkspaceState, input: IssueSparePartsInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'ISSUE_SPARE_PARTS');
    if (!auth.ok) return auth.failure;

    if (!Number.isSafeInteger(input.qty) || input.qty <= 0) {
      return fail('Issued part quantity must be a positive safe integer.', 'VALIDATION_ERROR');
    }
    const sku = state.spareParts.find((p) => p.id === input.skuId);
    if (!sku) return fail(`SKU "${input.skuId}" not found.`, 'NOT_FOUND');
    if (sku.qtyOnHand < input.qty) {
      return fail(`Insufficient stock on ${sku.skuCode}: ${sku.qtyOnHand} available.`, 'VALIDATION_ERROR');
    }

    const nowIso = nowTimestampIso(state);
    const nextParts = state.spareParts.map((p) =>
      p.id === sku.id ? { ...p, qtyOnHand: p.qtyOnHand - input.qty } : p
    );
    const nextBookings = state.serviceBookings.map((b) =>
      b.id === input.bookingId
        ? {
            ...b,
            status: 'COMPLETED' as const,
            issuedPartsCount: (b.issuedPartsCount ?? 0) + input.qty,
          }
        : b
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'ops',
      module: 'yard-parts-pos',
      action: 'ISSUE_SPARE_PARTS',
      recordType: 'ServiceBookingRequest',
      recordId: input.bookingId,
      reason: `Issued ${input.qty}x ${sku.skuCode} to asset ${input.assetId}.`,
      nowIso,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Issued ${input.qty}x ${sku.skuCode} to ${input.assetId} (${sku.qtyOnHand - input.qty} remaining).`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        spareParts: nextParts,
        serviceBookings: nextBookings,
        auditEvents: audit.events,
      },
    };
  },

  reconcileYardLine(state: AfttWorkspaceState, input: ReconcileLineInput): AdapterMutationResult {
    const actionName: AfttAction =
      input.action === 'MATCH_POST' ? 'RECONCILE_PAYMENT_MATCH' : 'ESCALATE_RECON_VARIANCE';
    const auth = authorizeOrFail(state, input.actorId, actionName);
    if (!auth.ok) return auth.failure;

    const line = state.reconLines.find((r) => r.id === input.reconLineId);
    if (!line) return fail(`Reconciliation line "${input.reconLineId}" not found.`, 'NOT_FOUND');

    const nowIso = nowTimestampIso(state);
    const nextStatus = input.action === 'MATCH_POST' ? ('MATCHED_POSTED' as const) : ('ESCALATED_CHECKER' as const);
    const nextReconLines = state.reconLines.map((r) =>
      r.id === line.id ? { ...r, resolutionStatus: nextStatus, notes: input.note || r.notes } : r
    );
    const nextPayments = line.paymentSubmissionId
      ? state.paymentSubmissions.map((p) =>
          p.id === line.paymentSubmissionId
            ? {
                ...p,
                cashierReconStatus:
                  input.action === 'MATCH_POST' ? ('MATCHED_POSTED' as const) : ('VARIANCE_EXCEPTION' as const),
                reconciledByActorId: auth.persona.id,
              }
            : p
        )
      : state.paymentSubmissions;

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'ops',
      module: 'yard-parts-pos',
      action: input.action === 'MATCH_POST' ? 'RECONCILE_SLIP_MATCHED' : 'ESCALATE_SLIP_VARIANCE',
      recordType: 'YardReconciliationLine',
      recordId: line.id,
      reason: input.note || `Updated reconciliation line to ${nextStatus}.`,
      nowIso,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Reconciliation line ${line.id} marked ${nextStatus}.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        reconLines: nextReconLines,
        paymentSubmissions: nextPayments,
        auditEvents: audit.events,
      },
    };
  },

  acknowledgeCovenantAlert(state: AfttWorkspaceState, alertId: string, actorId: string): AdapterMutationResult {
    const auth = authorizeOrFail(state, actorId, 'INSPECT_CONSENTED_PASSPORT');
    if (!auth.ok) return auth.failure;

    const alert = state.covenantAlerts.find((a) => a.id === alertId);
    if (!alert) return fail(`Covenant alert "${alertId}" not found.`, 'NOT_FOUND');

    const bankCheck = assertPartnerBankIsolation(auth.persona, alert.partnerBankId);
    if (!bankCheck.allowed) return fail(bankCheck.reason, 'TENANT_ISOLATION');

    const nowIso = nowTimestampIso(state);
    const nextAlerts = state.covenantAlerts.map((a) =>
      a.id === alert.id ? { ...a, acknowledgedByBank: true, acknowledgedByActorId: auth.persona.id } : a
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'fi',
      module: 'financing-fi',
      action: 'BANK_ACKNOWLEDGE_COVENANT_ALERT',
      recordType: 'BankCovenantAlert',
      recordId: alert.id,
      reason: `Acknowledged ${alert.triggerType} alert for facility ${alert.loanFacilityId}.`,
      nowIso,
      partnerBankId: alert.partnerBankId,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Covenant alert ${alert.id} acknowledged by ${auth.persona.displayName}.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        covenantAlerts: nextAlerts,
        auditEvents: audit.events,
      },
    };
  },

  authorizeRemarketingBackstop(state: AfttWorkspaceState, input: AuthorizeRemarketingInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'AUTHORIZE_REMARKETING_OR_PAYG');
    if (!auth.ok) return auth.failure;

    const rmCase = state.remarketingCases.find((r) => r.id === input.remarketingCaseId);
    if (!rmCase) return fail(`Remarketing case "${input.remarketingCaseId}" not found.`, 'NOT_FOUND');

    const bankCheck = assertPartnerBankIsolation(auth.persona, rmCase.partnerBankId);
    if (!bankCheck.allowed) return fail(bankCheck.reason, 'TENANT_ISOLATION');

    if (input.recoveredProceedsEtb) {
      try {
        assertMoneyValid(input.recoveredProceedsEtb, 'ETB', { allowNegative: false });
      } catch (err) {
        return fail(err instanceof Error ? err.message : 'Invalid proceeds amount.', 'VALIDATION_ERROR');
      }
    }

    const nowIso = nowTimestampIso(state);
    const nextCases = state.remarketingCases.map((c) =>
      c.id === rmCase.id
        ? {
            ...c,
            stage: input.nextStage,
            recoveredProceedsEtb: input.recoveredProceedsEtb ?? c.recoveredProceedsEtb,
            authorizedByApproverId: auth.persona.id,
          }
        : c
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'fi',
      module: 'financing-fi',
      action: 'AUTHORIZE_REMARKETING_STAGE',
      recordType: 'RemarketingBackstopCase',
      recordId: rmCase.id,
      reason: `Advanced remarketing recovery stage to ${input.nextStage}.`,
      nowIso,
      partnerBankId: rmCase.partnerBankId,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Remarketing case ${rmCase.id} updated to ${input.nextStage}.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        remarketingCases: nextCases,
        auditEvents: audit.events,
      },
    };
  },

  revokeAdminDeviceSession(state: AfttWorkspaceState, input: RevokeDeviceSessionInput): AdapterMutationResult {
    const auth = authorizeOrFail(state, input.actorId, 'REVOKE_TABLET_OR_VERIFY_TOKEN');
    if (!auth.ok) return auth.failure;

    const session = state.deviceSessions.find((s) => s.id === input.sessionId);
    if (!session) return fail(`Session "${input.sessionId}" not found.`, 'NOT_FOUND');

    const nowIso = nowTimestampIso(state);
    const nextSessions = state.deviceSessions.map((s) =>
      s.id === session.id
        ? {
            ...s,
            status: 'REVOKED' as const,
            revokedByAdminId: auth.persona.id,
            revocationReason: input.reason,
          }
        : s
    );

    const audit = appendAudit(state, {
      actor: auth.persona,
      surface: 'admin',
      module: 'sysadmin',
      action: 'REVOKE_OFFLINE_DEVICE_OR_TOKEN',
      recordType: 'AdminDeviceAndTokenSession',
      recordId: session.id,
      reason: input.reason,
      nowIso,
    });

    return {
      ok: true,
      auditEvent: audit.created,
      message: `Session ${session.id} revoked cleanly; zero financial/GL lines touched.`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        deviceSessions: nextSessions,
        auditEvents: audit.events,
      },
    };
  },

  submitPublicInquiryLead(state: AfttWorkspaceState, input: SubmitPublicLeadInput): AdapterMutationResult {
    if (!input.companyOrCallerName.trim() || !input.phoneOrCorporateEmail.trim()) {
      return fail('Lead name and contact phone/email are required.', 'VALIDATION_ERROR');
    }
    if (input.estimatedMonthlySavingsEtb) {
      try {
        assertMoneyValid(input.estimatedMonthlySavingsEtb, 'ETB', { allowNegative: false });
      } catch (err) {
        return fail(err instanceof Error ? err.message : 'Invalid savings figure.', 'VALIDATION_ERROR');
      }
    }

    const nowIso = nowTimestampIso(state);
    const leadId = `LEAD-${String(state.publicLeads.length + 1).padStart(4, '0')}`;
    const newLead: PublicInquiryLead = {
      id: leadId,
      inquiryType: input.inquiryType,
      companyOrCallerName: input.companyOrCallerName.trim(),
      phoneOrCorporateEmail: input.phoneOrCorporateEmail.trim(),
      requestedAssetClass: input.requestedAssetClass,
      estimatedMonthlySavingsEtb: input.estimatedMonthlySavingsEtb ?? makeEtb(0),
      honeypotAndRateLimitPassed: true,
      triageStatus: input.inquiryType === 'EV_FINANCING_PREQUAL' ? 'ROUTED_TO_FI_PARTNER' : 'NEW_UNASSIGNED',
      createdAtIso: nowIso,
    };

    return {
      ok: true,
      message: `Public inquiry ${leadId} queued cleanly (no internal operational IDs exposed).`,
      state: {
        ...state,
        revision: state.revision + 1,
        lastUpdatedIso: nowIso,
        publicLeads: [...state.publicLeads, newLead],
      },
    };
  },

  getConsentedPassportsForActor(
    state: AfttWorkspaceState,
    actorId: string,
    referenceDateGc: string
  ): readonly RentToOwnCreditPassport[] {
    const persona = findPersona(state, actorId);
    if (!persona) return [];

    if (persona.role === 'FI_LOAN_ANALYST' || persona.role === 'FI_CREDIT_APPROVER') {
      const bankId = persona.partnerBankId;
      if (!bankId) return [];
      return state.passports.filter((passport) =>
        Boolean(findActiveBorrowerConsent(state.consents, bankId, passport.clientCounterpartyId, referenceDateGc))
      );
    }

    if (persona.role === 'CONTRACTOR_OWNER' || persona.role === 'CLIENT_SITE_SUPERVISOR') {
      return state.passports.filter((p) => p.clientCounterpartyId === persona.clientCounterpartyId);
    }

    if (persona.role === 'CEO_COFOUNDER' || persona.role === 'FINANCE_CPA') {
      return state.passports;
    }

    return [];
  },

  getVisibleLoanFacilitiesForActor(state: AfttWorkspaceState, actorId: string): readonly MachineryLoanFacility[] {
    const persona = findPersona(state, actorId);
    if (!persona) return [];

    if (persona.role === 'FI_LOAN_ANALYST' || persona.role === 'FI_CREDIT_APPROVER') {
      return state.loanFacilities.filter((l) => l.partnerInstitutionId === persona.partnerBankId);
    }
    if (persona.role === 'CONTRACTOR_OWNER') {
      return state.loanFacilities.filter((l) => l.clientCounterpartyId === persona.clientCounterpartyId);
    }
    if (persona.role === 'CEO_COFOUNDER' || persona.role === 'FINANCE_CPA') {
      return state.loanFacilities;
    }
    return [];
  },

  getVisibleContractsForActor(state: AfttWorkspaceState, actorId: string): readonly RentalOrFinanceContract[] {
    const persona = findPersona(state, actorId);
    if (!persona) return [];

    if (persona.role === 'CONTRACTOR_OWNER' || persona.role === 'CLIENT_SITE_SUPERVISOR') {
      return state.contracts.filter((c) => c.clientCounterpartyId === persona.clientCounterpartyId);
    }
    if (persona.role === 'CEO_COFOUNDER' || persona.role === 'FINANCE_CPA' || persona.role === 'YARD_PARTS_CASHIER') {
      return state.contracts;
    }
    return [];
  },
};
