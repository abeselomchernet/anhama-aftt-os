export interface EvTelemetryMetrics {
  readonly startSocPct: number;
  readonly endSocPct: number;
  readonly energyConsumedKwh: number;
  readonly batterySoHPct: number;
}

export interface AssetTelemetryOrHourLog {
  readonly id: string;
  readonly assetId: string;
  readonly clientCounterpartyId?: string;
  readonly assignmentOrProjectId: string;
  readonly captureDateGc: string;
  readonly offlineCapturedAtIso: string;
  readonly syncedToServer: boolean;
  readonly operatorActorId: string;
  readonly startHourMeterOrKm: number;
  readonly endHourMeterOrKm: number;
  readonly originalActiveHoursClaimed: number;
  readonly originalStandbyHoursClaimed: number;
  readonly activeHoursClaimed: number;
  readonly clientStandbyHoursClaimed: number;
  readonly contestedHours: number;
  readonly approvedBillableActiveHours?: number;
  readonly approvedBillableStandbyHours?: number;
  readonly breakdownHoursLogged: number;
  readonly evMetrics?: EvTelemetryMetrics;
  readonly photoProofHashSha256: string;
  readonly reviewSlaExpiresAtIso: string;
  readonly clientSupervisorSignOff: 'PENDING' | 'CONFIRMED' | 'DISPUTED' | 'SLA_ESCALATED';
  readonly clientSignOffActorId?: string;
  readonly clientSignOffSha256?: string;
  readonly clientContestReason?: string;
  readonly disputeCaseStatus?: 'OPEN' | 'IN_REVIEW' | 'APPROVED_CREDIT_NOTE' | 'REJECTED_BILL_FULL';
  readonly makerCheckerApprovalId?: string;
}
