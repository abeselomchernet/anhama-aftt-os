import type { AfttPersonaRole, EtbMoney, FxRateProvenance, UsdMoney } from './common';

/**
 * Track 1 Scope Lock:
 * Agricultural export lots (AgriExportLot), ExportLotTraceRecord, and ExportTradeFinancePack
 * (Flow E / Phase 2+) are intentionally excluded from Track 1 WP-02..WP-08.
 */

export type ShipmentStatus =
  | 'draft'
  | 'in_transit'
  | 'at_checkpoint'
  | 'cleared'
  | 'delivered'
  | 'held';

export type CorridorCheckpoint =
  | 'OVERSEAS_PORT'
  | 'DJIBOUTI_PORT'
  | 'MODJO_DRY_PORT'
  | 'KALITY_CUSTOMS'
  | 'GERJI_YARD';

export type CorridorDocumentType =
  | 'PROFORMA'
  | 'LC_CAD'
  | 'BILL_OF_LADING'
  | 'COMMERCIAL_INVOICE'
  | 'PACKING_LIST'
  | 'MOTRI_PERMIT'
  | 'CUSTOMS_DECL';

export type CorridorDocumentStatus = 'missing' | 'uploaded' | 'verified' | 'attention' | 'expired';

export type CorridorSensitivity = 'public' | 'restricted' | 'kyc_grade';

export interface ShipmentDocumentItem {
  readonly docType: CorridorDocumentType;
  readonly label: string;
  readonly status: CorridorDocumentStatus;
  readonly sensitivity: CorridorSensitivity;
  readonly sha256Hex?: string;
  readonly updatedAtIso?: string;
}

export interface ImportShipment {
  readonly id: string;
  readonly shipmentNumber: string;
  readonly originCountry: 'South Korea' | 'Japan' | 'Indonesia' | 'UAE' | 'China' | 'India' | 'Other';
  readonly supplierName: string;
  readonly hsCategory: string;
  readonly paymentInstrument: 'LC' | 'CAD' | 'TT_APPROVED' | 'SUPPLIER_CREDIT';
  readonly issuingBankName: string;
  readonly billOfLadingNumber: string;
  readonly fobUsd: UsdMoney;
  readonly fxProvenance: FxRateProvenance;
  readonly customsDutiesAndClearingEtb: EtbMoney;
  readonly computedLandedCostEtb: EtbMoney;
  readonly status: ShipmentStatus;
  readonly currentCheckpoint: CorridorCheckpoint;
  readonly linkedAssetIds: readonly string[];
  readonly linkedPartsSkus: ReadonlyArray<{ readonly skuId: string; readonly qty: number }>;
  readonly documentChecklist: readonly ShipmentDocumentItem[];
  readonly incidentCount: number;
  readonly registeredToFleet: boolean;
}

export interface ShipmentAuditEvent {
  readonly id: string;
  readonly shipmentId: string;
  readonly checkpoint: CorridorCheckpoint;
  readonly actorId: string;
  readonly actorRole: AfttPersonaRole;
  readonly action: string;
  readonly note: string;
  readonly recordedAtIso: string;
}
