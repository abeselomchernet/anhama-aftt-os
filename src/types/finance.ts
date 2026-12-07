import type { EtbMoney } from './common';

/**
 * Track 1 Scope Lock:
 * AgriSeasonalRepaymentPlan and VENDOR_INSTALLMENT_PILOT are excluded per Blueprint v3.3 §8.1 A5
 * and the WP-02 execution directive.
 */

export interface RentalOrFinanceContract {
  readonly id: string;
  readonly contractNumber: string;
  readonly contractKind: 'EQUIPMENT_RENTAL' | 'EV_FLEET_LEASE' | 'HIRE_PURCHASE_LOAN';
  readonly assetId: string;
  readonly clientCounterpartyId: string;
  readonly counterpartyName: string;
  readonly counterpartyTinPlaceholder: string;
  readonly contractLanguage: 'en' | 'am' | 'om';
  readonly startDateGc: string;
  readonly endDateGc: string;
  readonly ethiopianPeriodLabel: string;
  readonly minimumBillableHoursPerMonth: number;
  readonly activeHourlyRateEtb: EtbMoney;
  readonly clientStandbyHourlyRateEtb: EtbMoney;
  readonly weatherHoldRatePct: number;
  readonly breakdownGraceHours: number;
  readonly billingUnit: 'HOUR' | 'DAY';
  readonly operatorProvidedBy: 'ANHAMA' | 'CLIENT';
  readonly fuelAndFilterProvidedBy: 'ANHAMA' | 'CLIENT';
  readonly securityDepositEtb: EtbMoney;
  readonly status: 'DRAFT' | 'PENDING_CHECKER' | 'ACTIVE' | 'DISPUTED_HOURS' | 'TERMINATED';
}

export interface MachineryLoanFacility {
  readonly id: string;
  readonly loanRef: string;
  readonly assetId: string;
  readonly clientCounterpartyId: string;
  readonly borrowerName: string;
  readonly borrowerIdRef: string;
  readonly lendingModel: 'PARTNER_FI_CO_LENDING' | 'CAPITAL_GOODS_LEASE';
  readonly partnerInstitutionId: string;
  readonly partnerInstitutionName: string;
  readonly assetPriceEtb: EtbMoney;
  readonly commissioningAndAuxCostsEtb: EtbMoney;
  readonly downPaymentEtb: EtbMoney;
  readonly financedPrincipalEtb: EtbMoney;
  readonly termMonths: number;
  readonly monthlyInstallmentEtb: EtbMoney;
  readonly nextDueDateGc: string;
  readonly overdueDays: number;
  readonly comprehensiveInsurancePolicyRef: string;
  readonly insuranceExpiresAtGc: string;
  readonly emcrRegistrationNumber?: string;
  readonly collateralLienRegistered: boolean;
  readonly syntheticUtilizationScore: number; // 0-1000 synthetic indicator only; NEVER a live credit approval
  readonly scoreDisclaimer: 'SYNTHETIC_ADVISORY_NOT_CREDIT_DECISION';
  readonly paygControlState:
    | 'COVENANT_GREEN'
    | 'SOFT_WARNING_ALERT'
    | 'PHASE3_LOCK_PENDING_APPROVAL'
    | 'PHASE3_HARDWARE_LOCKED_OEM_CLEARED';
  readonly lastPaygJwsTokenId?: string;
  readonly facilityDecisionStatus: 'UNDER_ANALYST_REVIEW' | 'ANALYST_VERIFIED' | 'APPROVER_SANCTIONED';
  readonly verifiedByAnalystId?: string;
  readonly approvedByApproverId?: string;
}

export interface RentToOwnCreditPassport {
  readonly id: string;
  readonly clientCounterpartyId: string;
  readonly contractorName: string;
  readonly contractorTinPlaceholder: string;
  readonly linkedRentalContractIds: readonly string[];
  readonly monthsVerifiedHistory: number;
  readonly onTimePaymentRatioPct: number;
  readonly verifiedMeterHoursTotal: number;
  readonly preventiveServiceCompliancePct: number;
  readonly recommendedDownPaymentCreditPct: number;
  readonly passportReadinessStatus: 'ACCUMULATING' | 'BANK_ELIGIBLE' | 'SUBMITTED_TO_FI' | 'APPROVED';
}

export interface EmcrCollateralDossier {
  readonly id: string;
  readonly loanFacilityId: string;
  readonly assetId: string;
  readonly partnerBankId: string;
  readonly grantorTinPlaceholder: string;
  readonly exactSerialOrVin: string;
  readonly makeAndManufacturer: string;
  readonly equipmentInvoiceValueEtb: EtbMoney;
  readonly commissioningAndAuxCostPct: number;
  readonly downPaymentRatioPct: number;
  readonly replacementAttachmentsLinked: readonly string[];
  readonly receivablesAssignedContractIds: readonly string[];
  readonly physicalPlateInspectionHashSha256: string;
  readonly emcrFilingChecklistComplete: boolean;
  readonly verifiedByAnalystId?: string;
}

export interface BankCovenantAlert {
  readonly id: string;
  readonly loanFacilityId: string;
  readonly assetId: string;
  readonly partnerBankId: string;
  readonly triggerType:
    | 'IDLE_OVER_14_DAYS'
    | 'MISSED_250H_SERVICE'
    | 'EV_BATTERY_SOH_OR_THERMAL'
    | 'INSURANCE_EXPIRING'
    | 'INSTALLMENT_PAST_DUE';
  readonly severity: 'WARNING' | 'CRITICAL';
  readonly escalationLevel: 1 | 2 | 3;
  readonly triggeredAtIso: string;
  readonly acknowledgedByBank: boolean;
  readonly acknowledgedByActorId?: string;
  readonly resolutionNotes?: string;
}

export interface RemarketingBackstopCase {
  readonly id: string;
  readonly loanFacilityId: string;
  readonly assetId: string;
  readonly partnerBankId: string;
  readonly partnerBankName: string;
  readonly stage:
    | 'DEFAULT_NOTICE'
    | 'YARD_INSPECTION'
    | 'REFURBISHMENT_QUOTED'
    | 'LISTED_FOR_RESALE'
    | 'SOLD_SETTLED_TO_BANK';
  readonly verifiedServicePassportScore: number;
  readonly refurbishmentCostEtb: EtbMoney;
  readonly remarketingFeeBps: number;
  readonly recoveredProceedsEtb?: EtbMoney;
  readonly authorizedByApproverId?: string;
}

export type EvChargingScenario = 'DEPOT' | 'MIXED' | 'PUBLIC';

export interface EvTcoUnderwritingProjection {
  readonly id: string;
  readonly assetId: string;
  readonly loanFacilityId?: string;
  readonly partnerBankId?: string;
  readonly monthlyProjectedKm: number;
  readonly chargingScenario: EvChargingScenario;
  readonly gridTariffPerKwhEtb: EtbMoney;
  readonly dieselBenchmarkPerLiterEtb: EtbMoney;
  readonly evKwhPerKm: number;
  readonly dieselLitersPerKmEquivalent: number;
  readonly projectedMonthlyEnergySavingsEtb: EtbMoney;
  readonly projectedMonthlyDscr: number;
  readonly stressedTariffPlus50PctSavingsEtb: EtbMoney;
  readonly batteryReplacementReserveEtb: EtbMoney;
  readonly benchmarkProvenanceNote: string;
}

export interface BorrowerDataShareConsent {
  readonly id: string;
  readonly clientCounterpartyId: string;
  readonly contractorTinPlaceholder: string;
  readonly passportId: string;
  readonly partnerInstitutionId: string;
  readonly partnerInstitutionName: string;
  readonly purpose: string;
  readonly scope: readonly (
    | 'RENT_TO_OWN_PASSPORT'
    | 'PAYMENT_HISTORY'
    | 'MACHINE_TELEMETRY'
    | 'EV_SOH_METRICS'
  )[];
  readonly grantedAtIso: string;
  readonly expiresAtGc: string;
  readonly otpVerifiedSha256: string;
  readonly revokedAtIso?: string;
}

export interface ClientPaymentSubmission {
  readonly id: string;
  readonly submittedByPersonaId: string;
  readonly clientCounterpartyId: string;
  readonly contractOrLoanId: string;
  readonly paymentPurpose: 'SECURITY_DEPOSIT' | 'RENTAL_INVOICE' | 'LOAN_INSTALLMENT' | 'PARTS_INVOICE';
  readonly channel: 'CBE_TRANSFER' | 'TELEBIRR' | 'BANK_SLIP' | 'CASH';
  readonly amountEtb: EtbMoney;
  readonly bankRefNumber: string;
  readonly slipPhotoHashSha256: string;
  readonly submittedAtIso: string;
  readonly cashierReconStatus: 'SUBMITTED' | 'MATCHED_POSTED' | 'VARIANCE_EXCEPTION';
  readonly varianceEtb?: EtbMoney;
  readonly reconciledByActorId?: string;
}

export type SlipReconExceptionClass =
  | 'matched'
  | 'missing_at_provider'
  | 'missing_at_till'
  | 'amount_mismatch'
  | 'duplicate';

export interface YardReconciliationLine {
  readonly id: string;
  readonly batchId: string;
  readonly paymentSubmissionId?: string;
  readonly internalRef: string;
  readonly externalBankRef: string;
  readonly channel: 'CBE_TRANSFER' | 'TELEBIRR' | 'CASH';
  readonly recordedAmountEtb: EtbMoney;
  readonly bankStatementAmountEtb: EtbMoney;
  readonly varianceEtb: EtbMoney;
  readonly exceptionClass: SlipReconExceptionClass;
  readonly resolutionStatus: 'OPEN' | 'MATCHED_POSTED' | 'ESCALATED_CHECKER';
  readonly notes: string;
}
