import type {
  AfttPersonaProfile,
  AuditEventRecord,
  DataMode,
  MakerCheckerApproval,
  OperatingEntity,
  PortalSurface,
  SyntheticLedgerSummary,
} from './common';
import type {
  CivilConstructionProject,
  EquipmentOrVehicleAsset,
  PermitOrComplianceRecord,
  ServiceBookingRequest,
  SparePartSku,
} from './fleet';
import type { ImportShipment, ShipmentAuditEvent } from './corridor';
import type {
  BankCovenantAlert,
  BorrowerDataShareConsent,
  ClientPaymentSubmission,
  EmcrCollateralDossier,
  EvTcoUnderwritingProjection,
  MachineryLoanFacility,
  RemarketingBackstopCase,
  RentalOrFinanceContract,
  RentToOwnCreditPassport,
  YardReconciliationLine,
} from './finance';
import type { AssetTelemetryOrHourLog } from './telemetry';
import type { PublicCatalogListing, PublicInquiryLead } from './publicSite';
import type { AdminDeviceAndTokenSession, VerificationRoomPacket } from './admin';

export interface AfttWorkspaceState {
  readonly schemaVersion: 1;
  readonly seedVersion: 'v3.3-track1-scope-locked';
  readonly dataMode: DataMode;
  readonly revision: number;
  readonly lastUpdatedIso: string;
  readonly activePersonaId: string;
  readonly activePortal: PortalSurface;
  readonly activeLocale: 'en' | 'am' | 'om';
  readonly operatingEntities: readonly OperatingEntity[];
  readonly personas: readonly AfttPersonaProfile[];
  readonly assets: readonly EquipmentOrVehicleAsset[];
  readonly collateralPackAssetIds: readonly [string, string, string, string, string];
  readonly civilProjects: readonly CivilConstructionProject[];
  readonly spareParts: readonly SparePartSku[];
  readonly permits: readonly PermitOrComplianceRecord[];
  readonly serviceBookings: readonly ServiceBookingRequest[];
  readonly shipments: readonly ImportShipment[];
  readonly shipmentAudits: readonly ShipmentAuditEvent[];
  readonly contracts: readonly RentalOrFinanceContract[];
  readonly hourLogs: readonly AssetTelemetryOrHourLog[];
  readonly loanFacilities: readonly MachineryLoanFacility[];
  readonly emcrDossiers: readonly EmcrCollateralDossier[];
  readonly evProjections: readonly EvTcoUnderwritingProjection[];
  readonly covenantAlerts: readonly BankCovenantAlert[];
  readonly remarketingCases: readonly RemarketingBackstopCase[];
  readonly passports: readonly RentToOwnCreditPassport[];
  readonly consents: readonly BorrowerDataShareConsent[];
  readonly paymentSubmissions: readonly ClientPaymentSubmission[];
  readonly reconLines: readonly YardReconciliationLine[];
  readonly publicListings: readonly PublicCatalogListing[];
  readonly publicLeads: readonly PublicInquiryLead[];
  readonly deviceSessions: readonly AdminDeviceAndTokenSession[];
  readonly verificationPackets: readonly VerificationRoomPacket[];
  readonly approvals: readonly MakerCheckerApproval[];
  readonly auditEvents: readonly AuditEventRecord[];
  readonly ledgerSummaries: readonly SyntheticLedgerSummary[];
}
