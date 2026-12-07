import {
  addMoney,
  convertUsdToEtb,
  makeEtb,
  makeUsd,
  multiplyMoneyInteger,
  parseDecimalToMoney,
  subtractMoney,
} from '../domain/money';
import type {
  AdminDeviceAndTokenSession,
  AfttPersonaProfile,
  AfttWorkspaceState,
  AssetTelemetryOrHourLog,
  AuditEventRecord,
  BankCovenantAlert,
  BorrowerDataShareConsent,
  CivilConstructionProject,
  ClientPaymentSubmission,
  EmcrCollateralDossier,
  EquipmentOrVehicleAsset,
  EvTcoUnderwritingProjection,
  ImportShipment,
  MachineryLoanFacility,
  MakerCheckerApproval,
  OperatingEntity,
  PermitOrComplianceRecord,
  PublicCatalogListing,
  PublicInquiryLead,
  RemarketingBackstopCase,
  RentToOwnCreditPassport,
  RentalOrFinanceContract,
  ServiceBookingRequest,
  SparePartSku,
  SyntheticLedgerSummary,
  VerificationRoomPacket,
  YardReconciliationLine,
} from '../types';

export const DATA_MODE = 'SYNTHETIC_DEMO' as const;
export const SEED_VERSION = 'v3.3-track1-scope-locked' as const;

/**
 * Explicitly identifies the 5-unit Partner Bank collateral pack inside the 6-unit Track 1 fleet
 * (2 heavy construction machines + 3 EV commercial trucks).
 * AST-HIT-330-02 remains outside the collateral pack on Anhama's internal civil Bridge project.
 */
export const COLLATERAL_PACK_ASSET_IDS: readonly [string, string, string, string, string] = [
  'AST-HIT-330-01',
  'AST-DOZ-D65-03',
  'AST-EVL-120-04',
  'AST-EVL-120-05',
  'AST-EVH-350-06',
] as const;

const SEED_ISO = '2026-12-06T09:00:00.000Z';

function buildPersonas(): readonly AfttPersonaProfile[] {
  return [
    {
      id: 'PERSONA-01-CEO',
      role: 'CEO_COFOUNDER',
      displayName: 'Habtamu Tadesse [SYNTHETIC DEMO]',
      titleEn: 'CEO & Co-Founder (Checker)',
      titleAm: 'ዋና ሥራ አስፈጻሚ እና መሥራች',
      surface: 'ops',
      defaultRoute: '/ops/dashboard',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      canApproveActions: true,
      summaryRestriction:
        'Checker for HR-01 disputes, covenant escalations, and remarketing; blocked from self-approval and SysAdmin IAM/key changes.',
    },
    {
      id: 'PERSONA-02-IMP',
      role: 'IMPORT_EXPORT_SPECIALIST',
      displayName: 'Selamawit Bekele [SYNTHETIC DEMO]',
      titleEn: 'Senior Import & Corridor Specialist',
      titleAm: 'ከፍተኛ የኢምፖርት እና ኮሪደር ባለሙያ',
      surface: 'ops',
      defaultRoute: '/ops/corridor',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      canApproveActions: false,
      summaryRestriction:
        'Maker for import corridor milestones, customs docs, and pre-asset registration; no GL posting or PAYG control.',
    },
    {
      id: 'PERSONA-03-OP',
      role: 'SITE_OPERATOR',
      displayName: 'Dawit Kebede [SYNTHETIC DEMO]',
      titleEn: 'Civil Site Engineer / Machine Operator',
      titleAm: 'የሳይት መሐንዲስ እና ኦፕሬተር',
      surface: 'ops',
      defaultRoute: '/ops/telemetry',
      operatingEntityId: 'PRJ-CIVIL-DIV',
      canApproveActions: false,
      summaryRestriction:
        'Submits offline hour-meter/EV telemetry and breakdown requests only; zero access to commercial pricing or bank loans.',
    },
    {
      id: 'PERSONA-04-YARD',
      role: 'YARD_PARTS_CASHIER',
      displayName: 'Mekdes Alemu [SYNTHETIC DEMO]',
      titleEn: 'Yard Workshop & Parts Cashier',
      titleAm: 'የያርድ መለዋወጫ እና ገንዘብ ተቀባይ',
      surface: 'ops',
      defaultRoute: '/ops/yard-pos',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      canApproveActions: false,
      summaryRestriction:
        'Issues HS 8421/8431 spares and prepares slip reconciliation batches; cannot self-approve recon variances.',
    },
    {
      id: 'PERSONA-05-FIN',
      role: 'FINANCE_CPA',
      displayName: 'Binyam Tesfaye [SYNTHETIC DEMO]',
      titleEn: 'Finance Officer / External CPA Reviewer',
      titleAm: 'የፋይናንስ ኃላፊ እና ኦዲተር',
      surface: 'ops',
      defaultRoute: '/ops/finance',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      canApproveActions: false,
      summaryRestriction:
        'Reviews balanced trial balance and TaxRulePack drafts; tax mode locked to NON_FISCAL_DRAFT_ONLY.',
    },
    {
      id: 'PERSONA-06A-FI',
      role: 'FI_LOAN_ANALYST',
      displayName: 'Tigist Hailu [SYNTHETIC DEMO]',
      titleEn: 'Partner Bank Loan Analyst (Maker)',
      titleAm: 'የአጋር ባንክ የብድር ተንታኝ',
      surface: 'fi',
      defaultRoute: '/fi/underwriting',
      partnerBankId: 'BANK-PARTNER-01',
      partnerBankName: 'Ethiopia Commercial Partner Bank A [SYNTHETIC DEMO]',
      canApproveActions: false,
      summaryRestriction:
        'Views only BANK-PARTNER-01 pledged assets and BorrowerDataShareConsent-authorized dossiers; zero internal Anhama spreads.',
    },
    {
      id: 'PERSONA-06B-FI',
      role: 'FI_CREDIT_APPROVER',
      displayName: 'Solomon Girma [SYNTHETIC DEMO]',
      titleEn: 'Partner Bank Credit Committee Approver (Checker)',
      titleAm: 'የባንክ ብድር ኮሚቴ አጽዳቂ',
      surface: 'fi',
      defaultRoute: '/fi/credit-committee',
      partnerBankId: 'BANK-PARTNER-01',
      partnerBankName: 'Ethiopia Commercial Partner Bank A [SYNTHETIC DEMO]',
      canApproveActions: true,
      summaryRestriction:
        'Approves credit reviews, escalates defaults to remarketing, and signs lien releases strictly within BANK-PARTNER-01.',
    },
    {
      id: 'PERSONA-07-SUP',
      role: 'CLIENT_SITE_SUPERVISOR',
      displayName: 'Chala Gemechu [SYNTHETIC DEMO]',
      titleEn: 'Client Site Supervisor (External Counter-Signer)',
      titleAm: 'የደንበኛ ሳይት ተቆጣጣሪ',
      surface: 'client',
      defaultRoute: '/client/hour-logs',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      canApproveActions: true,
      summaryRestriction:
        'Confirms or contests assigned hour logs and books 220h service only for CLI-CONTRACTOR-01.',
    },
    {
      id: 'PERSONA-08-CLI',
      role: 'CONTRACTOR_OWNER',
      displayName: 'Yonas Mulugeta [SYNTHETIC DEMO]',
      titleEn: 'Contractor Owner / EV Fleet Buyer',
      titleAm: 'የኮንትራክተር ባለቤት እና የኢቪ ገዢ',
      surface: 'client',
      defaultRoute: '/client/home',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      canApproveActions: true,
      summaryRestriction:
        'Manages CLI-CONTRACTOR-01 contracts, uploads payment slips, and grants/revokes bank consent on Credit Passport.',
    },
    {
      id: 'PERSONA-09-VRF',
      role: 'EXTERNAL_VERIFIER',
      displayName: 'Tender & Audit Verifier [SYNTHETIC DEMO]',
      titleEn: 'External Read-Only Verifier (Tender / Bank)',
      titleAm: 'የውጭ ተቆጣጣሪ (ለንባብ ብቻ)',
      surface: 'verify',
      defaultRoute: '/verify',
      verifierScopeId: 'VRF-2026-TENDER-01',
      canApproveActions: false,
      summaryRestriction:
        'Opaque time-bound read-only access to watermarked compliance packets; zero mutations or portfolio browsing.',
    },
    {
      id: 'PERSONA-10-ADM',
      role: 'ORG_SYSADMIN',
      displayName: 'Kalkidan Worku [SYNTHETIC DEMO]',
      titleEn: 'Org IT & Security Admin',
      titleAm: 'የሲስተም እና ደህንነት አስተዳዳሪ',
      surface: 'admin',
      defaultRoute: '/admin/security',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      canApproveActions: false,
      summaryRestriction:
        'Manages tablet session revocation, verification tokens, and Public CMS approval; strictly blocked from financial/business approvals.',
    },
  ];
}

export function createInitialAfttSeedState(): AfttWorkspaceState {
  const operatingEntities: readonly OperatingEntity[] = [
    {
      id: 'OWN-ANHAMA-TRADING',
      code: 'ANH-TRD',
      legalName: 'Anhama Trading PLC — Machinery, EV Fleet & Imports [SYNTHETIC DEMO]',
      sectorFocus: 'Import Corridor, Equipment Rental, EV Trucks & Spares',
      baseCurrency: 'ETB',
    },
    {
      id: 'PRJ-CIVIL-DIV',
      code: 'ANH-CIV',
      legalName: 'Anhama Civil Construction Division [SYNTHETIC DEMO]',
      sectorFocus: 'Road, Bridge & Highway Execution Fleet',
      baseCurrency: 'ETB',
    },
  ];

  // Flow A: South Korea shipment using explicit USD + fixed-point FX conversion (no floats)
  const krFobUsd = makeUsd(29_500_000); // USD 295,000.00
  const krFxProvenance = {
    pair: 'USD/ETB' as const,
    rateFixedPoint: '126.5000',
    rateDateGc: '2026-12-01',
    sourceLabel: 'NBE Indicative Reference [SYNTHETIC DEMO]',
  };
  const krFobEtb = convertUsdToEtb(krFobUsd, krFxProvenance.rateFixedPoint);
  const krDutiesEtb = makeEtb(468_250_000); // ETB 4,682,500.00
  const krLandedEtb = addMoney(krFobEtb, krDutiesEtb, { allowNegative: false });

  const aeFobUsd = makeUsd(18_400_000); // USD 184,000.00
  const aeFxProvenance = {
    pair: 'USD/ETB' as const,
    rateFixedPoint: '126.8500',
    rateDateGc: '2026-12-03',
    sourceLabel: 'Partner Bank LC Settlement Quote [SYNTHETIC DEMO]',
  };
  const aeFobEtb = convertUsdToEtb(aeFobUsd, aeFxProvenance.rateFixedPoint);
  const aeDutiesEtb = makeEtb(192_000_000); // ETB 1,920,000.00
  const aeLandedEtb = addMoney(aeFobEtb, aeDutiesEtb, { allowNegative: false });

  const shipments: readonly ImportShipment[] = [
    {
      id: 'SHP-KR-2026-09',
      shipmentNumber: 'SHP-KR-2026-09 [SYNTHETIC DEMO]',
      originCountry: 'South Korea',
      supplierName: 'Busan Heavy Rebuild & Filters Export [SYNTHETIC DEMO]',
      hsCategory: '8429.52 (Excavators) & 8421.23 (Filters)',
      paymentInstrument: 'LC',
      issuingBankName: 'Ethiopia Commercial Partner Bank A [SYNTHETIC DEMO]',
      billOfLadingNumber: 'SYN-BOL-KR-90421',
      fobUsd: krFobUsd,
      fxProvenance: krFxProvenance,
      customsDutiesAndClearingEtb: krDutiesEtb,
      computedLandedCostEtb: krLandedEtb,
      status: 'at_checkpoint',
      currentCheckpoint: 'MODJO_DRY_PORT',
      linkedAssetIds: ['AST-HIT-330-01', 'AST-HIT-330-02'],
      linkedPartsSkus: [
        { skuId: 'SKU-842123-OIL', qty: 24 },
        { skuId: 'SKU-842123-FUEL', qty: 16 },
      ],
      documentChecklist: [
        { docType: 'PROFORMA', label: 'Proforma Invoice (LC Open)', status: 'verified', sensitivity: 'restricted', sha256Hex: 'a101'.repeat(16) },
        { docType: 'LC_CAD', label: 'Bank LC Advice #SYN-LC-209', status: 'verified', sensitivity: 'kyc_grade', sha256Hex: 'b202'.repeat(16) },
        { docType: 'BILL_OF_LADING', label: 'Ocean Bill of Lading (Busan -> Djibouti)', status: 'verified', sensitivity: 'restricted', sha256Hex: 'c303'.repeat(16) },
        { docType: 'COMMERCIAL_INVOICE', label: 'Commercial Invoice', status: 'verified', sensitivity: 'restricted', sha256Hex: 'd404'.repeat(16) },
        { docType: 'PACKING_LIST', label: 'Serialized Machine & 40x Filter Packing List', status: 'verified', sensitivity: 'restricted', sha256Hex: 'e505'.repeat(16) },
        { docType: 'MOTRI_PERMIT', label: 'MoTRI Heavy Equipment Import Approval', status: 'verified', sensitivity: 'public', sha256Hex: 'f606'.repeat(16) },
        { docType: 'CUSTOMS_DECL', label: 'ERCA / Customs Clearance Declaration (Modjo)', status: 'attention', sensitivity: 'kyc_grade' },
      ],
      incidentCount: 1,
      registeredToFleet: false,
    },
    {
      id: 'SHP-AE-2026-14',
      shipmentNumber: 'SHP-AE-2026-14 [SYNTHETIC DEMO]',
      originCountry: 'UAE',
      supplierName: 'Jebel Ali Commercial EV & Spares Hub [SYNTHETIC DEMO]',
      hsCategory: '8704.60.90 (Electric Trucks) & 8421.31 (Air Filters)',
      paymentInstrument: 'CAD',
      issuingBankName: 'Ethiopia Commercial Partner Bank B [SYNTHETIC DEMO]',
      billOfLadingNumber: 'SYN-BOL-AE-44118',
      fobUsd: aeFobUsd,
      fxProvenance: aeFxProvenance,
      customsDutiesAndClearingEtb: aeDutiesEtb,
      computedLandedCostEtb: aeLandedEtb,
      status: 'in_transit',
      currentCheckpoint: 'DJIBOUTI_PORT',
      linkedAssetIds: ['AST-EVL-120-04', 'AST-EVL-120-05'],
      linkedPartsSkus: [{ skuId: 'SKU-842131-AIR', qty: 30 }],
      documentChecklist: [
        { docType: 'PROFORMA', label: 'EV Fleet Proforma', status: 'verified', sensitivity: 'restricted', sha256Hex: '11aa'.repeat(16) },
        { docType: 'LC_CAD', label: 'CAD Reference #SYN-CAD-514', status: 'verified', sensitivity: 'kyc_grade', sha256Hex: '22bb'.repeat(16) },
        { docType: 'BILL_OF_LADING', label: 'Ro-Ro Bill of Lading', status: 'verified', sensitivity: 'restricted', sha256Hex: '33cc'.repeat(16) },
        { docType: 'COMMERCIAL_INVOICE', label: 'Commercial Invoice', status: 'uploaded', sensitivity: 'restricted' },
        { docType: 'PACKING_LIST', label: 'VIN & Battery Serial Schedule', status: 'verified', sensitivity: 'restricted', sha256Hex: '44dd'.repeat(16) },
        { docType: 'MOTRI_PERMIT', label: 'EV Transport Standards Approval', status: 'verified', sensitivity: 'public', sha256Hex: '55ee'.repeat(16) },
        { docType: 'CUSTOMS_DECL', label: 'Customs Declaration (Pending Djibouti Transit)', status: 'missing', sensitivity: 'kyc_grade' },
      ],
      incidentCount: 0,
      registeredToFleet: true,
    },
  ];

  // Exactly 6 Core Fleet Units (5 inside collateralPackAssetIds + 1 internal civil excavator AST-HIT-330-02)
  const assets: readonly EquipmentOrVehicleAsset[] = [
    {
      id: 'AST-HIT-330-01',
      assetCode: 'ANH-EX-330-01',
      serialOrVin: 'SYN-HCM-ZX330-00191',
      importShipmentId: 'SHP-KR-2026-09',
      customsDeclarationRef: 'SYN-ERCA-DECL-2026-101',
      hsCode: '842952',
      oemBrand: 'Hitachi-Class',
      modelName: 'ZX330LC-5G Hydraulic Excavator A [SYNTHETIC DEMO]',
      assetClass: 'EXCAVATOR',
      isElectricVehicle: false,
      yardLocation: 'DEPLOYED_SITE',
      acquisitionChannel: 'IMPORTED_LC',
      landedCostEtb: makeEtb(2_140_000_000), // ETB 21,400,000.00
      currentHourMeter: 221,
      currentOdometerKm: 0,
      nextServiceIntervalHoursOrKm: 250,
      deploymentMode: 'CLIENT_RENTAL',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      inCollateralPack: true,
      partnerBankId: 'BANK-PARTNER-01',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      activeAssignmentId: 'CNT-2026-001',
    },
    {
      id: 'AST-HIT-330-02',
      assetCode: 'ANH-EX-330-02',
      serialOrVin: 'SYN-HCM-ZX330-00192',
      importShipmentId: 'SHP-KR-2026-09',
      customsDeclarationRef: 'SYN-ERCA-DECL-2026-102',
      hsCode: '842952',
      oemBrand: 'Hitachi-Class',
      modelName: 'ZX330LC-5G Hydraulic Excavator B [SYNTHETIC DEMO]',
      assetClass: 'EXCAVATOR',
      isElectricVehicle: false,
      yardLocation: 'DEPLOYED_SITE',
      acquisitionChannel: 'IMPORTED_LC',
      landedCostEtb: makeEtb(2_090_000_000), // ETB 20,900,000.00
      currentHourMeter: 185,
      currentOdometerKm: 0,
      nextServiceIntervalHoursOrKm: 250,
      deploymentMode: 'OWN_CIVIL_PROJECT',
      operatingEntityId: 'PRJ-CIVIL-DIV',
      inCollateralPack: false, // Outside the 5-unit Partner Bank collateral pack
      activeAssignmentId: 'PRJ-BRG-2026-01',
    },
    {
      id: 'AST-DOZ-D65-03',
      assetCode: 'ANH-DZ-D65-03',
      serialOrVin: 'SYN-D65EX-CHASSIS-00388',
      customsDeclarationRef: 'SYN-ERCA-DECL-2025-884',
      hsCode: '842911',
      oemBrand: 'Heavy-Earthworks',
      modelName: 'Crawler Dozer Class C [SYNTHETIC DEMO]',
      assetClass: 'BULLDOZER',
      isElectricVehicle: false,
      yardLocation: 'ANBESSA_YARD',
      acquisitionChannel: 'IMPORTED_LC',
      landedCostEtb: makeEtb(2_450_000_000), // ETB 24,500,000.00
      currentHourMeter: 512,
      currentOdometerKm: 0,
      nextServiceIntervalHoursOrKm: 500,
      deploymentMode: 'FINANCED_SOLD_PAYG',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      inCollateralPack: true,
      partnerBankId: 'BANK-PARTNER-01',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      activeAssignmentId: 'LN-FI-2026-01',
    },
    {
      id: 'AST-EVL-120-04',
      assetCode: 'ANH-EVL-120-04',
      serialOrVin: 'SYN-VIN-EVL120-2026-0004',
      importShipmentId: 'SHP-AE-2026-14',
      hsCode: '87046090',
      oemBrand: 'EV-Commercial',
      modelName: 'EV Light Urban Cargo Truck A (120 kWh) [SYNTHETIC DEMO]',
      assetClass: 'EV_LIGHT_TRUCK',
      isElectricVehicle: true,
      evSpecs: {
        batteryCapacityKwh: 120,
        ratedRangeKm: 320,
        chargerStandard: 'GBT',
        baselineSoHPct: 100,
        currentSoHPct: 97,
      },
      yardLocation: 'DEPLOYED_SITE',
      acquisitionChannel: 'IMPORTED_CAD',
      landedCostEtb: makeEtb(780_000_000), // ETB 7,800,000.00
      currentHourMeter: 0,
      currentOdometerKm: 18420,
      nextServiceIntervalHoursOrKm: 20000,
      deploymentMode: 'FINANCED_SOLD_PAYG',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      inCollateralPack: true,
      partnerBankId: 'BANK-PARTNER-01',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      activeAssignmentId: 'LN-FI-2026-02',
    },
    {
      id: 'AST-EVL-120-05',
      assetCode: 'ANH-EVL-120-05',
      serialOrVin: 'SYN-VIN-EVL120-2026-0005',
      importShipmentId: 'SHP-AE-2026-14',
      hsCode: '87046090',
      oemBrand: 'EV-Commercial',
      modelName: 'EV Light Distribution Truck B (120 kWh) [SYNTHETIC DEMO]',
      assetClass: 'EV_LIGHT_TRUCK',
      isElectricVehicle: true,
      evSpecs: {
        batteryCapacityKwh: 120,
        ratedRangeKm: 320,
        chargerStandard: 'CCS2',
        baselineSoHPct: 100,
        currentSoHPct: 98,
      },
      yardLocation: 'DEPLOYED_SITE',
      acquisitionChannel: 'IMPORTED_CAD',
      landedCostEtb: makeEtb(795_000_000), // ETB 7,950,000.00
      currentHourMeter: 0,
      currentOdometerKm: 14110,
      nextServiceIntervalHoursOrKm: 20000,
      deploymentMode: 'FINANCED_SOLD_PAYG',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      inCollateralPack: true,
      partnerBankId: 'BANK-PARTNER-02',
      clientCounterpartyId: 'CLI-CONTRACTOR-02',
      activeAssignmentId: 'LN-FI-2026-B2',
    },
    {
      id: 'AST-EVH-350-06',
      assetCode: 'ANH-EVH-350-06',
      serialOrVin: 'SYN-VIN-EVH350-2026-0006',
      hsCode: '87046090',
      oemBrand: 'EV-HeavyDuty',
      modelName: 'EV Heavy Tipper/Hauler C (350 kWh) [SYNTHETIC DEMO]',
      assetClass: 'EV_HEAVY_TRUCK',
      isElectricVehicle: true,
      evSpecs: {
        batteryCapacityKwh: 350,
        ratedRangeKm: 260,
        chargerStandard: 'GBT',
        baselineSoHPct: 100,
        currentSoHPct: 96,
      },
      yardLocation: 'BOLE_GERJI_MAIN',
      acquisitionChannel: 'IMPORTED_LC',
      landedCostEtb: makeEtb(1_680_000_000), // ETB 16,800,000.00
      currentHourMeter: 0,
      currentOdometerKm: 24300,
      nextServiceIntervalHoursOrKm: 30000,
      deploymentMode: 'CLIENT_RENTAL',
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      inCollateralPack: true,
      partnerBankId: 'BANK-PARTNER-01',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      activeAssignmentId: 'CNT-2026-002',
    },
  ];

  const civilProjects: readonly CivilConstructionProject[] = [
    {
      id: 'PRJ-BRG-2026-01',
      projectCode: 'PRJ-BRG-2026-01',
      projectName: 'Modjo-Adama Feeder Bridge Rehabilitation [SYNTHETIC DEMO]',
      projectType: 'BRIDGE',
      clientAuthority: 'Regional Roads Authority [SYNTHETIC DEMO]',
      regionZone: 'East Shewa Corridor, Oromia',
      contractValueEtb: makeEtb(12_800_000_000), // ETB 128,000,000.00
      status: 'ACTIVE',
      assignedAssetIds: ['AST-HIT-330-02'],
      internalTransferRateHourlyEtb: makeEtb(1_150_000), // ETB 11,500.00/h internal opportunity transfer
      explosivesAndSafetyPermitsRequired: true,
      permitComplianceIds: ['PRM-EXP-2026-04'],
    },
  ];

  const spareParts: readonly SparePartSku[] = [
    {
      id: 'SKU-842123-OIL',
      skuCode: 'FLT-842123-OIL',
      hsCode: '842123',
      partNameEn: 'Heavy Excavator Engine Oil Filter Kit',
      partNameAm: 'የኤክስካቫተር ሞተር ዘይት ማጣሪያ ኪት',
      compatibleModels: ['Hitachi ZX330LC-5G', 'Crawler Dozer Class C'],
      qtyOnHand: 28,
      reorderLevel: 10,
      weightedAvgUnitCostEtb: makeEtb(485_000),
      counterRetailPriceEtb: makeEtb(695_000),
    },
    {
      id: 'SKU-842123-FUEL',
      skuCode: 'FLT-842123-FUEL',
      hsCode: '842123',
      partNameEn: 'Primary Water-Separator Fuel Filter',
      partNameAm: 'የነዳጅ እና ውሃ መለያ ማጣሪያ',
      compatibleModels: ['Hitachi ZX330LC-5G', 'Crawler Dozer Class C'],
      qtyOnHand: 22,
      reorderLevel: 8,
      weightedAvgUnitCostEtb: makeEtb(540_000),
      counterRetailPriceEtb: makeEtb(760_000),
    },
    {
      id: 'SKU-842131-AIR',
      skuCode: 'FLT-842131-AIR',
      hsCode: '842131',
      partNameEn: 'Dual-Stage Dust Intake Air Filter',
      partNameAm: 'ባለ ሁለት ደረጃ የአየር ማጣሪያ',
      compatibleModels: ['Hitachi ZX330LC-5G', 'EV Heavy Tipper C Cabin Intake'],
      qtyOnHand: 19,
      reorderLevel: 6,
      weightedAvgUnitCostEtb: makeEtb(720_000),
      counterRetailPriceEtb: makeEtb(1_050_000),
    },
    {
      id: 'SKU-8431-TEETH',
      skuCode: 'EXC-8431-GET',
      hsCode: '8431',
      partNameEn: 'Rock Bucket Tooth & Pin Set (5x Pack)',
      partNameAm: 'የኤክስካቫተር ባልዲ ጥርስ እና ፒን ስብስብ',
      compatibleModels: ['Hitachi ZX330LC-5G'],
      qtyOnHand: 14,
      reorderLevel: 5,
      weightedAvgUnitCostEtb: makeEtb(2_100_000),
      counterRetailPriceEtb: makeEtb(2_950_000),
    },
    {
      id: 'SKU-4011-TIRE',
      skuCode: 'TIR-4011-HD12',
      hsCode: '4011',
      partNameEn: 'Commercial EV Heavy Drive Axle Radial Tire',
      partNameAm: 'የከባድ ኢቪ ትራክ ጎማ',
      compatibleModels: ['EV Heavy Tipper C', 'EV Light Cargo Truck A/B'],
      qtyOnHand: 12,
      reorderLevel: 4,
      weightedAvgUnitCostEtb: makeEtb(4_200_000),
      counterRetailPriceEtb: makeEtb(5_600_000),
    },
  ];

  const permits: readonly PermitOrComplianceRecord[] = [
    {
      id: 'PRM-MOTRI-01',
      permitCategory: 'MOTRI_TRADE_LICENSE',
      referenceNumber: 'SYN-MOTRI-BL-2019-8842',
      expiresAtGc: '2027-07-07',
      verificationStatus: 'VERIFIED',
      documentObjectKey: 'synthetic/permits/motri-trade-license.pdf',
    },
    {
      id: 'PRM-IMPEXP-02',
      permitCategory: 'IMPORT_EXPORT_LICENSE',
      referenceNumber: 'SYN-MOTRI-IE-2019-3310',
      expiresAtGc: '2027-06-30',
      verificationStatus: 'VERIFIED',
      documentObjectKey: 'synthetic/permits/import-export-license.pdf',
    },
    {
      id: 'PRM-VAT-03',
      permitCategory: 'VAT_TAX_CLEARANCE',
      referenceNumber: 'SYN-MOR-CLEAR-2019-Q1',
      expiresAtGc: '2027-03-31',
      verificationStatus: 'VERIFIED',
      documentObjectKey: 'synthetic/permits/vat-clearance-draft.pdf',
    },
    {
      id: 'PRM-EXP-2026-04',
      permitCategory: 'EXPLOSIVES_PETROCHEM_PERMIT',
      referenceNumber: 'SYN-CIV-SAFETY-2026-19',
      linkedAssetOrProjectId: 'PRJ-BRG-2026-01',
      expiresAtGc: '2027-01-20',
      verificationStatus: 'EXPIRING_SOON',
      documentObjectKey: 'synthetic/permits/civil-safety-permit.pdf',
    },
    {
      id: 'PRM-INS-2026-05',
      permitCategory: 'MACHINERY_INSURANCE',
      referenceNumber: 'SYN-INS-COMPREHENSIVE-D65',
      linkedAssetOrProjectId: 'AST-DOZ-D65-03',
      expiresAtGc: '2027-01-10',
      verificationStatus: 'EXPIRING_SOON',
      documentObjectKey: 'synthetic/permits/dozer-insurance-policy.pdf',
    },
  ];

  const serviceBookings: readonly ServiceBookingRequest[] = [
    {
      id: 'SRV-220H-001',
      assetId: 'AST-HIT-330-01',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      requestedByRole: 'PREVENTIVE_250H_TRIGGER',
      triggerLevel: 'PREVENTIVE_220H_REMINDER',
      preferredLocation: 'GERJI_WORKSHOP',
      scheduledDateGc: '2026-12-09',
      linkedPartsSkuIds: ['SKU-842123-OIL', 'SKU-842123-FUEL'],
      status: 'REQUESTED',
    },
  ];

  const contracts: readonly RentalOrFinanceContract[] = [
    {
      id: 'CNT-2026-001',
      contractNumber: 'CNT-2026-001 [SYNTHETIC DEMO]',
      contractKind: 'EQUIPMENT_RENTAL',
      assetId: 'AST-HIT-330-01',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      counterpartyName: 'Oromia Corridor Contractors PLC [SYNTHETIC DEMO]',
      counterpartyTinPlaceholder: 'SYNTH-TIN-CLI-001',
      contractLanguage: 'am',
      startDateGc: '2026-09-01',
      endDateGc: '2027-02-28',
      ethiopianPeriodLabel: '2019 EC — Meskerem to Yekatit',
      minimumBillableHoursPerMonth: 200,
      activeHourlyRateEtb: makeEtb(1_250_000), // ETB 12,500.00/h
      clientStandbyHourlyRateEtb: makeEtb(650_000), // ETB 6,500.00/h standby
      weatherHoldRatePct: 40,
      breakdownGraceHours: 12,
      billingUnit: 'HOUR',
      operatorProvidedBy: 'ANHAMA',
      fuelAndFilterProvidedBy: 'CLIENT',
      securityDepositEtb: makeEtb(65_000_000), // ETB 650,000.00 escrow deposit
      status: 'DISPUTED_HOURS',
    },
    {
      id: 'CNT-2026-002',
      contractNumber: 'CNT-2026-002 [SYNTHETIC DEMO]',
      contractKind: 'EV_FLEET_LEASE',
      assetId: 'AST-EVH-350-06',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      counterpartyName: 'Oromia Corridor Contractors PLC [SYNTHETIC DEMO]',
      counterpartyTinPlaceholder: 'SYNTH-TIN-CLI-001',
      contractLanguage: 'en',
      startDateGc: '2026-10-15',
      endDateGc: '2028-10-14',
      ethiopianPeriodLabel: '2019 EC — Tikimt Two-Year EV Lease',
      minimumBillableHoursPerMonth: 180,
      activeHourlyRateEtb: makeEtb(820_000),
      clientStandbyHourlyRateEtb: makeEtb(350_000),
      weatherHoldRatePct: 50,
      breakdownGraceHours: 8,
      billingUnit: 'HOUR',
      operatorProvidedBy: 'CLIENT',
      fuelAndFilterProvidedBy: 'CLIENT',
      securityDepositEtb: makeEtb(85_000_000),
      status: 'ACTIVE',
    },
  ];

  // Flow B: Operator logs 142 active + 38 standby; Client Supervisor contests 12 standby hours -> HR-01 Maker-Checker
  const hourLogs: readonly AssetTelemetryOrHourLog[] = [
    {
      id: 'LOG-2026-09-01',
      assetId: 'AST-HIT-330-01',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      assignmentOrProjectId: 'CNT-2026-001',
      captureDateGc: '2026-12-05',
      offlineCapturedAtIso: '2026-12-05T15:40:00.000Z',
      syncedToServer: true,
      operatorActorId: 'PERSONA-03-OP',
      startHourMeterOrKm: 41,
      endHourMeterOrKm: 221,
      originalActiveHoursClaimed: 142,
      originalStandbyHoursClaimed: 38,
      activeHoursClaimed: 142,
      clientStandbyHoursClaimed: 38,
      contestedHours: 12,
      breakdownHoursLogged: 0,
      photoProofHashSha256: 'c707'.repeat(16),
      reviewSlaExpiresAtIso: '2026-12-07T15:40:00.000Z',
      clientSupervisorSignOff: 'DISPUTED',
      clientSignOffActorId: 'PERSONA-07-SUP',
      clientSignOffSha256: 'd808'.repeat(16),
      clientContestReason: 'Client haulage road closure during morning rain shift; 12h standby contested under Clause 6.3 [SYNTHETIC DEMO].',
      disputeCaseStatus: 'OPEN',
      makerCheckerApprovalId: 'MC-2026-HR01',
    },
  ];

  const dozerPrice = makeEtb(2_650_000_000); // ETB 26,500,000.00
  const dozerAux = makeEtb(280_000_000); // ETB 2,800,000.00 (~10.57% <= 15% DBE cap)
  const dozerDown = makeEtb(662_500_000); // 25% down payment (>= 20% floor)
  const dozerPrincipal = subtractMoney(addMoney(dozerPrice, dozerAux), dozerDown);

  const evAPrice = makeEtb(860_000_000); // ETB 8,600,000.00
  const evAAux = makeEtb(68_000_000); // ETB 680,000.00 (~7.9%)
  const evADown = makeEtb(215_000_000); // 25%
  const evAPrincipal = subtractMoney(addMoney(evAPrice, evAAux), evADown);

  const evBPrice = makeEtb(860_000_000);
  const evBAux = makeEtb(64_000_000);
  const evBDown = makeEtb(215_000_000);
  const evBPrincipal = subtractMoney(addMoney(evBPrice, evBAux), evBDown);

  const loanFacilities: readonly MachineryLoanFacility[] = [
    {
      id: 'LN-FI-2026-01',
      loanRef: 'LN-FI-2026-01 [SYNTHETIC DEMO]',
      assetId: 'AST-DOZ-D65-03',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      borrowerName: 'Oromia Corridor Contractors PLC [SYNTHETIC DEMO]',
      borrowerIdRef: 'SYNTH-TIN-CLI-001',
      lendingModel: 'PARTNER_FI_CO_LENDING',
      partnerInstitutionId: 'BANK-PARTNER-01',
      partnerInstitutionName: 'Ethiopia Commercial Partner Bank A [SYNTHETIC DEMO]',
      assetPriceEtb: dozerPrice,
      commissioningAndAuxCostsEtb: dozerAux,
      downPaymentEtb: dozerDown,
      financedPrincipalEtb: dozerPrincipal,
      termMonths: 48,
      monthlyInstallmentEtb: makeEtb(58_400_000), // ETB 584,000.00/mo
      nextDueDateGc: '2026-12-15',
      overdueDays: 16,
      comprehensiveInsurancePolicyRef: 'SYN-INS-D65-2026',
      insuranceExpiresAtGc: '2027-01-10',
      emcrRegistrationNumber: 'SYN-EMCR-1147-2026-0001',
      collateralLienRegistered: true,
      syntheticUtilizationScore: 682,
      scoreDisclaimer: 'SYNTHETIC_ADVISORY_NOT_CREDIT_DECISION',
      paygControlState: 'SOFT_WARNING_ALERT',
      lastPaygJwsTokenId: 'SYN-JWS-AUDIT-REF-01',
      facilityDecisionStatus: 'ANALYST_VERIFIED',
      verifiedByAnalystId: 'PERSONA-06A-FI',
    },
    {
      id: 'LN-FI-2026-02',
      loanRef: 'LN-FI-2026-02 [SYNTHETIC DEMO]',
      assetId: 'AST-EVL-120-04',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      borrowerName: 'Oromia Corridor Contractors PLC [SYNTHETIC DEMO]',
      borrowerIdRef: 'SYNTH-TIN-CLI-001',
      lendingModel: 'CAPITAL_GOODS_LEASE',
      partnerInstitutionId: 'BANK-PARTNER-01',
      partnerInstitutionName: 'Ethiopia Commercial Partner Bank A [SYNTHETIC DEMO]',
      assetPriceEtb: evAPrice,
      commissioningAndAuxCostsEtb: evAAux,
      downPaymentEtb: evADown,
      financedPrincipalEtb: evAPrincipal,
      termMonths: 36,
      monthlyInstallmentEtb: makeEtb(26_200_000),
      nextDueDateGc: '2026-12-22',
      overdueDays: 0,
      comprehensiveInsurancePolicyRef: 'SYN-INS-EVL4-2026',
      insuranceExpiresAtGc: '2027-08-30',
      emcrRegistrationNumber: 'SYN-EMCR-1147-2026-0002',
      collateralLienRegistered: true,
      syntheticUtilizationScore: 845,
      scoreDisclaimer: 'SYNTHETIC_ADVISORY_NOT_CREDIT_DECISION',
      paygControlState: 'COVENANT_GREEN',
      facilityDecisionStatus: 'APPROVER_SANCTIONED',
      verifiedByAnalystId: 'PERSONA-06A-FI',
      approvedByApproverId: 'PERSONA-06B-FI',
    },
    {
      id: 'LN-FI-2026-B2',
      loanRef: 'LN-FI-2026-B2 [SYNTHETIC DEMO]',
      assetId: 'AST-EVL-120-05',
      clientCounterpartyId: 'CLI-CONTRACTOR-02',
      borrowerName: 'Sheger Freight Syndicate PLC [SYNTHETIC DEMO]',
      borrowerIdRef: 'SYNTH-TIN-CLI-002',
      lendingModel: 'PARTNER_FI_CO_LENDING',
      partnerInstitutionId: 'BANK-PARTNER-02',
      partnerInstitutionName: 'Ethiopia Commercial Partner Bank B [SYNTHETIC DEMO]',
      assetPriceEtb: evBPrice,
      commissioningAndAuxCostsEtb: evBAux,
      downPaymentEtb: evBDown,
      financedPrincipalEtb: evBPrincipal,
      termMonths: 36,
      monthlyInstallmentEtb: makeEtb(25_950_000),
      nextDueDateGc: '2026-12-25',
      overdueDays: 0,
      comprehensiveInsurancePolicyRef: 'SYN-INS-EVL5-2026',
      insuranceExpiresAtGc: '2027-09-15',
      emcrRegistrationNumber: 'SYN-EMCR-1147-2026-B005',
      collateralLienRegistered: true,
      syntheticUtilizationScore: 810,
      scoreDisclaimer: 'SYNTHETIC_ADVISORY_NOT_CREDIT_DECISION',
      paygControlState: 'COVENANT_GREEN',
      facilityDecisionStatus: 'APPROVER_SANCTIONED',
    },
  ];

  const emcrDossiers: readonly EmcrCollateralDossier[] = [
    {
      id: 'EMCR-2026-001',
      loanFacilityId: 'LN-FI-2026-01',
      assetId: 'AST-DOZ-D65-03',
      partnerBankId: 'BANK-PARTNER-01',
      grantorTinPlaceholder: 'SYNTH-TIN-CLI-001',
      exactSerialOrVin: 'SYN-D65EX-CHASSIS-00388',
      makeAndManufacturer: 'Heavy-Earthworks Crawler Dozer Class C',
      equipmentInvoiceValueEtb: dozerPrice,
      commissioningAndAuxCostPct: 10.57,
      downPaymentRatioPct: 25.0,
      replacementAttachmentsLinked: ['ATT-RIPPER-SYN-03A', 'ATT-BLADE-SU-03B'],
      receivablesAssignedContractIds: ['CNT-2026-001'],
      physicalPlateInspectionHashSha256: 'a909'.repeat(16),
      emcrFilingChecklistComplete: true,
      verifiedByAnalystId: 'PERSONA-06A-FI',
    },
  ];

  // Blueprint v3.3 §7 EV TCO projections across DEPOT, MIXED, and PUBLIC tariffs + 50% tariff stress
  // Integer cent calculations: 4500 km/month, EV 0.90 kWh/km (=4050 kWh), Diesel eq 0.32 L/km (=1440 L)
  // Diesel monthly cost = 1440 * 18046 = 25,986,240 cents (ETB 259,862.40)
  const monthlyProjectedKm = 4500;
  const dieselPrice = parseDecimalToMoney('180.46', 'ETB');
  const dieselMonthlyCost = multiplyMoneyInteger(dieselPrice, 1440); // ETB 259,862.40

  const buildEvProjection = (
    id: string,
    chargingScenario: 'DEPOT' | 'MIXED' | 'PUBLIC',
    tariffStr: string,
    stressedTariffStr: string,
    dscr: number
  ): EvTcoUnderwritingProjection => {
    const tariff = parseDecimalToMoney(tariffStr, 'ETB');
    const stressedTariff = parseDecimalToMoney(stressedTariffStr, 'ETB');
    const energyCost = multiplyMoneyInteger(tariff, 4050);
    const stressedEnergyCost = multiplyMoneyInteger(stressedTariff, 4050);
    return {
      id,
      assetId: 'AST-EVL-120-04',
      loanFacilityId: 'LN-FI-2026-02',
      partnerBankId: 'BANK-PARTNER-01',
      monthlyProjectedKm,
      chargingScenario,
      gridTariffPerKwhEtb: tariff,
      dieselBenchmarkPerLiterEtb: dieselPrice,
      evKwhPerKm: 0.9,
      dieselLitersPerKmEquivalent: 0.32,
      projectedMonthlyEnergySavingsEtb: subtractMoney(dieselMonthlyCost, energyCost),
      projectedMonthlyDscr: dscr,
      stressedTariffPlus50PctSavingsEtb: subtractMoney(dieselMonthlyCost, stressedEnergyCost),
      batteryReplacementReserveEtb: makeEtb(2_500_000), // ETB 25,000.00/mo reserve
      benchmarkProvenanceNote:
        'Mid-2026 Addis Ababa diesel (~180.46 ETB/L) vs synthetic utility/commercial tariff tiers [SYNTHETIC DEMO].',
    };
  };

  const evProjections: readonly EvTcoUnderwritingProjection[] = [
    buildEvProjection('TCO-EV4-DEPOT', 'DEPOT', '3.00', '4.50', 1.72),
    buildEvProjection('TCO-EV4-MIXED', 'MIXED', '9.75', '14.63', 1.54),
    buildEvProjection('TCO-EV4-PUBLIC', 'PUBLIC', '16.50', '24.75', 1.38),
  ];

  const covenantAlerts: readonly BankCovenantAlert[] = [
    {
      id: 'ALR-COV-001',
      loanFacilityId: 'LN-FI-2026-01',
      assetId: 'AST-DOZ-D65-03',
      partnerBankId: 'BANK-PARTNER-01',
      triggerType: 'IDLE_OVER_14_DAYS',
      severity: 'CRITICAL',
      escalationLevel: 3,
      triggeredAtIso: '2026-12-06T06:00:00.000Z',
      acknowledgedByBank: false,
      resolutionNotes: 'Escalated to Level 3 after 14+ days yard idle & 16d past due [SYNTHETIC DEMO].',
    },
  ];

  const remarketingCases: readonly RemarketingBackstopCase[] = [
    {
      id: 'RMK-2026-001',
      loanFacilityId: 'LN-FI-2026-01',
      assetId: 'AST-DOZ-D65-03',
      partnerBankId: 'BANK-PARTNER-01',
      partnerBankName: 'Ethiopia Commercial Partner Bank A [SYNTHETIC DEMO]',
      stage: 'YARD_INSPECTION',
      verifiedServicePassportScore: 86,
      refurbishmentCostEtb: makeEtb(42_500_000), // ETB 425,000.00
      remarketingFeeBps: 450, // 4.50% recovery facilitation fee
    },
  ];

  const passports: readonly RentToOwnCreditPassport[] = [
    {
      id: 'PAS-R2O-001',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      contractorName: 'Oromia Corridor Contractors PLC [SYNTHETIC DEMO]',
      contractorTinPlaceholder: 'SYNTH-TIN-CLI-001',
      linkedRentalContractIds: ['CNT-2026-001', 'CNT-2026-002'],
      monthsVerifiedHistory: 18,
      onTimePaymentRatioPct: 96,
      verifiedMeterHoursTotal: 1940,
      preventiveServiceCompliancePct: 95,
      recommendedDownPaymentCreditPct: 25,
      passportReadinessStatus: 'BANK_ELIGIBLE',
    },
  ];

  const consents: readonly BorrowerDataShareConsent[] = [
    {
      id: 'CNS-2026-001',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      contractorTinPlaceholder: 'SYNTH-TIN-CLI-001',
      passportId: 'PAS-R2O-001',
      partnerInstitutionId: 'BANK-PARTNER-01',
      partnerInstitutionName: 'Ethiopia Commercial Partner Bank A [SYNTHETIC DEMO]',
      purpose: 'Equipment & EV fleet credit underwriting dossier review',
      scope: ['RENT_TO_OWN_PASSPORT', 'PAYMENT_HISTORY', 'MACHINE_TELEMETRY', 'EV_SOH_METRICS'],
      grantedAtIso: '2026-12-04T10:15:00.000Z',
      expiresAtGc: '2027-03-04',
      otpVerifiedSha256: 'e707'.repeat(16),
    },
  ];

  const paymentAmount = makeEtb(85_000_000); // ETB 850,000.00
  const paymentSubmissions: readonly ClientPaymentSubmission[] = [
    {
      id: 'PAY-CLI-001',
      submittedByPersonaId: 'PERSONA-08-CLI',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
      contractOrLoanId: 'CNT-2026-001',
      paymentPurpose: 'RENTAL_INVOICE',
      channel: 'CBE_TRANSFER',
      amountEtb: paymentAmount,
      bankRefNumber: 'SYN-CBE-FT26340911',
      slipPhotoHashSha256: 'f808'.repeat(16),
      submittedAtIso: '2026-12-06T08:10:00.000Z',
      cashierReconStatus: 'SUBMITTED',
    },
  ];

  const reconLines: readonly YardReconciliationLine[] = [
    {
      id: 'REC-MATCH-01',
      batchId: 'BATCH-2026-12-06',
      paymentSubmissionId: 'PAY-CLI-001',
      internalRef: 'RCP-POS-0881',
      externalBankRef: 'SYN-CBE-FT26340911',
      channel: 'CBE_TRANSFER',
      recordedAmountEtb: paymentAmount,
      bankStatementAmountEtb: paymentAmount,
      varianceEtb: makeEtb(0),
      exceptionClass: 'matched',
      resolutionStatus: 'MATCHED_POSTED',
      notes: 'Exact CBE slip and internal receipt match [SYNTHETIC DEMO].',
    },
    {
      id: 'REC-VAR-02',
      batchId: 'BATCH-2026-12-06',
      internalRef: 'RCP-POS-0882',
      externalBankRef: 'SYN-TB-TXN-77410',
      channel: 'TELEBIRR',
      recordedAmountEtb: makeEtb(1_450_000),
      bankStatementAmountEtb: makeEtb(1_390_000),
      varianceEtb: makeEtb(60_000),
      exceptionClass: 'amount_mismatch',
      resolutionStatus: 'OPEN',
      notes: 'Intentional synthetic amount mismatch pending Finance Maker-Checker review [SYNTHETIC DEMO].',
    },
  ];

  // Track 1 Scope Lock: 4 curated PublicCatalogListing cards ONLY (no export line) & 2 non-export leads
  const publicListings: readonly PublicCatalogListing[] = [
    {
      id: 'PUB-CAT-EXCAVATOR',
      category: 'HEAVY_MACHINERY',
      titleEn: '33-Ton Hydraulic Excavator Class (Wet/Dry Rental & Civil Support)',
      titleAm: '33 ቶን ሃይድሮሊክ ኤክስካቫተር (ለኪራይ እና ሲቪል ሥራ)',
      hsCodeRef: '842952',
      summarySpecs: ['Operating weight class ~33T', 'Preventive 250h service program', 'Hour-meter verified billing'],
      financingEligible: true,
      publishedByAdminId: 'PERSONA-10-ADM',
      publishedAtIso: SEED_ISO,
    },
    {
      id: 'PUB-CAT-DOZER',
      category: 'HEAVY_MACHINERY',
      titleEn: 'Crawler Dozer Class (Highway & Quarrying Earthworks)',
      titleAm: 'ክራውለር ዶዘር (ለመንገድ እና ቁፋሮ ሥራ)',
      hsCodeRef: '842911',
      summarySpecs: ['EMCR bank-collateral ready', '250h GERJI workshop support', 'Standby clause clarity'],
      financingEligible: true,
      publishedByAdminId: 'PERSONA-10-ADM',
      publishedAtIso: SEED_ISO,
    },
    {
      id: 'PUB-CAT-EV-TRUCK',
      category: 'EV_COMMERCIAL_TRUCK',
      titleEn: 'Commercial EV Cargo & Heavy Tipper Trucks (120 kWh – 350 kWh)',
      titleAm: 'የንግድ ኤሌክትሪክ የጭነት መኪኖች (120 - 350 ኪ.ዋ.ሰ)',
      hsCodeRef: '87046090',
      summarySpecs: ['Zero diesel volatility', 'Live SoH battery passport', 'Partner bank TCO co-lending'],
      financingEligible: true,
      publishedByAdminId: 'PERSONA-10-ADM',
      publishedAtIso: SEED_ISO,
    },
    {
      id: 'PUB-CAT-FILTERS',
      category: 'GENUINE_PARTS_KIT',
      titleEn: 'Genuine HS 8421 Filter & Hydraulic Service Kits',
      titleAm: 'ኦሪጅናል የኤችኤስ 8421 ማጣሪያ እና የጥገና ኪቶች',
      hsCodeRef: '842123',
      summarySpecs: ['Oil, fuel & dual-stage air kits', 'Direct Gerji counter dispatch', 'Matched to machine service logs'],
      financingEligible: false,
      publishedByAdminId: 'PERSONA-10-ADM',
      publishedAtIso: SEED_ISO,
    },
  ];

  const publicLeads: readonly PublicInquiryLead[] = [
    {
      id: 'LEAD-2026-001',
      inquiryType: 'EV_FINANCING_PREQUAL',
      companyOrCallerName: 'Abay Urban Logistics SC [SYNTHETIC DEMO]',
      phoneOrCorporateEmail: '+251900000111',
      requestedAssetClass: 'EV_LIGHT_TRUCK',
      estimatedMonthlySavingsEtb: makeEtb(24_771_240),
      honeypotAndRateLimitPassed: true,
      triageStatus: 'ROUTED_TO_FI_PARTNER',
      createdAtIso: '2026-12-05T11:20:00.000Z',
    },
    {
      id: 'LEAD-2026-002',
      inquiryType: 'RENTAL_QUOTE',
      companyOrCallerName: 'Rift Valley Road Builders PLC [SYNTHETIC DEMO]',
      phoneOrCorporateEmail: 'tenders@synthetic-example.invalid',
      requestedAssetClass: 'EXCAVATOR',
      honeypotAndRateLimitPassed: true,
      triageStatus: 'NEW_UNASSIGNED',
      createdAtIso: '2026-12-06T07:45:00.000Z',
    },
  ];

  const deviceSessions: readonly AdminDeviceAndTokenSession[] = [
    {
      id: 'DEV-TAB-01',
      sessionKind: 'OFFLINE_TABLET_KEY',
      assignedActorOrAudience: 'PERSONA-03-OP (Modjo Field Tablet #1 [SYNTHETIC DEMO])',
      tenantScopeId: 'PRJ-CIVIL-DIV',
      status: 'ACTIVE',
      lastSeenOrVerifiedIso: '2026-12-06T08:50:00.000Z',
      expiresAtIso: '2027-01-06T08:50:00.000Z',
      tokenHint: 'syn-tab-01..8f2a',
    },
    {
      id: 'DEV-TAB-02',
      sessionKind: 'OFFLINE_TABLET_KEY',
      assignedActorOrAudience: 'Retired Field Tablet #2 [SYNTHETIC DEMO]',
      tenantScopeId: 'OWN-ANHAMA-TRADING',
      status: 'REVOKED',
      lastSeenOrVerifiedIso: '2026-11-28T16:12:00.000Z',
      expiresAtIso: '2026-12-28T16:12:00.000Z',
      tokenHint: 'syn-tab-02..1c90',
      revokedByAdminId: 'PERSONA-10-ADM',
      revocationReason: 'Routine synthetic lost-device containment drill.',
    },
  ];

  const verificationPackets: readonly VerificationRoomPacket[] = [
    {
      tokenId: 'VRF-2026-TENDER-01',
      audienceLabel: 'Public Tender Board / Partner Bank Due-Diligence [SYNTHETIC DEMO]',
      scopeLabel: 'MoTRI Trade & Import Compliance + EMCR Readiness Summary',
      expiresAtIso: '2026-12-20T23:59:59.000Z',
      status: 'ACTIVE',
      includedPermitIds: ['PRM-MOTRI-01', 'PRM-IMPEXP-02', 'PRM-VAT-03'],
      includedShipmentIds: ['SHP-KR-2026-09'],
      watermarkText: 'SYNTHETIC_DEMO_VERIFICATION_ONLY — DO NOT DISTRIBUTE AS LIVE STATUTORY RECORD',
    },
  ];

  const approvals: readonly MakerCheckerApproval[] = [
    {
      id: 'MC-2026-HR01',
      requestNumber: 'REQ-HR01-2026-009',
      category: 'HOUR_DISPUTE_RESOLUTION',
      title: 'Resolve 12h contested standby on AST-HIT-330-01 (CNT-2026-001)',
      targetRecordType: 'AssetTelemetryOrHourLog',
      targetRecordId: 'LOG-2026-09-01',
      makerActorId: 'PERSONA-03-OP',
      makerRole: 'SITE_OPERATOR',
      status: 'PENDING',
      finalized: false,
      requestedAtIso: '2026-12-05T17:10:00.000Z',
      payloadHashSha256: '1234'.repeat(16),
      creditAdjustmentEtb: makeEtb(7_800_000), // 12h * ETB 6,500 standby = ETB 78,000.00 potential adjustment
    },
  ];

  const auditEvents: readonly AuditEventRecord[] = [
    {
      id: 'AUD-0001',
      seq: 1,
      timestampIso: SEED_ISO,
      actorId: 'PERSONA-03-OP',
      actorRole: 'SITE_OPERATOR',
      surface: 'ops',
      module: 'telemetry',
      action: 'SUBMIT_OFFLINE_HOUR_LOG',
      recordType: 'AssetTelemetryOrHourLog',
      recordId: 'LOG-2026-09-01',
      reason: 'Seed synthetic offline hour-meter capture (142 active / 38 standby).',
      prevHashSha256: '0'.repeat(64),
      eventHashSha256: 'a'.repeat(64),
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      clientCounterpartyId: 'CLI-CONTRACTOR-01',
    },
  ];

  const ledgerSummaries: readonly SyntheticLedgerSummary[] = [
    {
      operatingEntityId: 'OWN-ANHAMA-TRADING',
      totalDebitEtb: makeEtb(7_365_000_000),
      totalCreditEtb: makeEtb(7_365_000_000),
      balanced: true,
      depositEscrowTieOutPct: 100,
      taxMode: 'NON_FISCAL_DRAFT_ONLY',
      statutoryNotice:
        'TAX ENGINE LOCKED TO NON_FISCAL_DRAFT_ONLY — Pending CPA & Ethiopian Ministry of Revenues Directive 1142/2026 clearance.',
    },
    {
      operatingEntityId: 'PRJ-CIVIL-DIV',
      totalDebitEtb: makeEtb(2_210_000_000),
      totalCreditEtb: makeEtb(2_210_000_000),
      balanced: true,
      depositEscrowTieOutPct: 100,
      taxMode: 'NON_FISCAL_DRAFT_ONLY',
      statutoryNotice:
        'TAX ENGINE LOCKED TO NON_FISCAL_DRAFT_ONLY — Synthetic internal division ledger only.',
    },
  ];

  return {
    schemaVersion: 1,
    seedVersion: SEED_VERSION,
    dataMode: DATA_MODE,
    revision: 1,
    lastUpdatedIso: SEED_ISO,
    activePersonaId: 'PERSONA-01-CEO',
    activePortal: 'public',
    activeLocale: 'en',
    operatingEntities,
    personas: buildPersonas(),
    assets,
    collateralPackAssetIds: COLLATERAL_PACK_ASSET_IDS,
    civilProjects,
    spareParts,
    permits,
    serviceBookings,
    shipments,
    shipmentAudits: [
      {
        id: 'SHP-AUD-001',
        shipmentId: 'SHP-KR-2026-09',
        checkpoint: 'MODJO_DRY_PORT',
        actorId: 'PERSONA-02-IMP',
        actorRole: 'IMPORT_EXPORT_SPECIALIST',
        action: 'CHECKPOINT_ARRIVAL_FLAGGED',
        note: 'Arrived Modjo Dry Port; customs declaration marked attention pending clearance [SYNTHETIC DEMO].',
        recordedAtIso: '2026-12-04T13:30:00.000Z',
      },
    ],
    contracts,
    hourLogs,
    loanFacilities,
    emcrDossiers,
    evProjections,
    covenantAlerts,
    remarketingCases,
    passports,
    consents,
    paymentSubmissions,
    reconLines,
    publicListings,
    publicLeads,
    deviceSessions,
    verificationPackets,
    approvals,
    auditEvents,
    ledgerSummaries,
  };
}
