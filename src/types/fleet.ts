import type { EtbMoney, OperatingEntityId } from './common';

/**
 * Track 1 Scope Lock:
 * Agricultural machinery classes (TRACTOR, COMBINE_HARVESTER, AGRI_IMPLEMENT) and agriSpecs
 * remain deferred out of Track 1 WP-02..WP-08 per WP-02 execution directive.
 */
export type AssetClass =
  | 'EXCAVATOR'
  | 'BULLDOZER'
  | 'LOADER'
  | 'CRANE_360'
  | 'EV_LIGHT_TRUCK'
  | 'EV_HEAVY_TRUCK'
  | 'DIESEL_HAULER';

export type AcquisitionChannel = 'IMPORTED_LC' | 'IMPORTED_CAD' | 'LOCAL_PURCHASE' | 'SUB_LEASED';

export type AssetDeploymentMode =
  | 'YARD_AVAILABLE'
  | 'CLIENT_RENTAL'
  | 'OWN_CIVIL_PROJECT'
  | 'FINANCED_SOLD_PAYG'
  | 'WORKSHOP_MAINTENANCE';

export interface EvAssetSpecs {
  readonly batteryCapacityKwh: number;
  readonly ratedRangeKm: number;
  readonly chargerStandard: 'CCS2' | 'GBT' | 'AC_TYPE2';
  readonly baselineSoHPct: number;
  readonly currentSoHPct: number;
}

export interface EquipmentOrVehicleAsset {
  readonly id: string;
  readonly assetCode: string;
  readonly serialOrVin: string;
  readonly importShipmentId?: string;
  readonly customsDeclarationRef?: string;
  readonly hsCode: string;
  readonly oemBrand: string;
  readonly modelName: string;
  readonly assetClass: AssetClass;
  readonly isElectricVehicle: boolean;
  readonly evSpecs?: EvAssetSpecs;
  readonly yardLocation: 'BOLE_GERJI_MAIN' | 'ANBESSA_YARD' | 'MODJO_BONDED' | 'DEPLOYED_SITE';
  readonly acquisitionChannel: AcquisitionChannel;
  readonly landedCostEtb: EtbMoney;
  readonly currentHourMeter: number;
  readonly currentOdometerKm: number;
  readonly nextServiceIntervalHoursOrKm: number;
  readonly deploymentMode: AssetDeploymentMode;
  readonly operatingEntityId: OperatingEntityId;
  readonly inCollateralPack: boolean;
  readonly partnerBankId?: string;
  readonly clientCounterpartyId?: string;
  readonly activeAssignmentId?: string;
}

export interface CivilConstructionProject {
  readonly id: string;
  readonly projectCode: string;
  readonly projectName: string;
  readonly projectType: 'HIGHWAY_ROAD' | 'BRIDGE' | 'TUNNEL' | 'ROAD_MAINTENANCE';
  readonly clientAuthority: string;
  readonly regionZone: string;
  readonly contractValueEtb: EtbMoney;
  readonly status: 'TENDERING' | 'MOBILIZING' | 'ACTIVE' | 'HANDOVER' | 'CLOSED';
  readonly assignedAssetIds: readonly string[];
  readonly internalTransferRateHourlyEtb: EtbMoney;
  readonly explosivesAndSafetyPermitsRequired: boolean;
  readonly permitComplianceIds: readonly string[];
}

export interface SparePartSku {
  readonly id: string;
  readonly skuCode: string;
  readonly hsCode: '842123' | '842131' | '8431' | '4011';
  readonly partNameEn: string;
  readonly partNameAm: string;
  readonly compatibleModels: readonly string[];
  readonly qtyOnHand: number;
  readonly reorderLevel: number;
  readonly weightedAvgUnitCostEtb: EtbMoney;
  readonly counterRetailPriceEtb: EtbMoney;
}

export interface PermitOrComplianceRecord {
  readonly id: string;
  readonly permitCategory:
    | 'MOTRI_TRADE_LICENSE'
    | 'IMPORT_EXPORT_LICENSE'
    | 'VAT_TAX_CLEARANCE'
    | 'EXPLOSIVES_PETROCHEM_PERMIT'
    | 'MACHINERY_INSURANCE'
    | 'ROAD_LIBRE';
  readonly referenceNumber: string;
  readonly linkedAssetOrProjectId?: string;
  readonly expiresAtGc: string;
  readonly verificationStatus: 'VERIFIED' | 'EXPIRING_SOON' | 'EXPIRED';
  readonly documentObjectKey: string;
}

export interface ServiceBookingRequest {
  readonly id: string;
  readonly assetId: string;
  readonly clientCounterpartyId?: string;
  readonly requestedByRole:
    | 'CLIENT_SUPERVISOR'
    | 'CONTRACTOR_OWNER'
    | 'YARD_TECH'
    | 'PREVENTIVE_250H_TRIGGER';
  readonly triggerLevel: 'PREVENTIVE_220H_REMINDER' | 'DUE_250H' | 'BREAKDOWN_URGENT';
  readonly preferredLocation: 'GERJI_WORKSHOP' | 'ANBESSA_YARD' | 'MOBILE_SITE_DISPATCH';
  readonly scheduledDateGc: string;
  readonly linkedPartsSkuIds: readonly string[];
  readonly status: 'REQUESTED' | 'DISPATCHED' | 'COMPLETED';
  readonly issuedPartsCount?: number;
}
