import { DATA_MODE, SEED_VERSION } from '../data/anhamaSyntheticSeed';
import { assertMoneyValid } from '../domain/money';

class StateValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StateValidationError';
  }
}

const REQUIRED_COLLECTION_KEYS = [
  'operatingEntities',
  'personas',
  'assets',
  'collateralPackAssetIds',
  'civilProjects',
  'spareParts',
  'permits',
  'serviceBookings',
  'shipments',
  'shipmentAudits',
  'contracts',
  'hourLogs',
  'loanFacilities',
  'emcrDossiers',
  'evProjections',
  'covenantAlerts',
  'remarketingCases',
  'passports',
  'consents',
  'paymentSubmissions',
  'reconLines',
  'publicListings',
  'publicLeads',
  'deviceSessions',
  'verificationPackets',
  'approvals',
  'auditEvents',
  'ledgerSummaries',
] as const;

const ALLOWED_TOP_LEVEL_KEYS = new Set<string>([
  'schemaVersion',
  'seedVersion',
  'dataMode',
  'revision',
  'lastUpdatedIso',
  'activePersonaId',
  'activePortal',
  'activeLocale',
  ...REQUIRED_COLLECTION_KEYS,
]);

const PORTAL_SURFACES = new Set(['public', 'ops', 'client', 'fi', 'admin', 'verify']);
const LOCALES = new Set(['en', 'am', 'om']);
const OPERATING_ENTITY_IDS = new Set(['OWN-ANHAMA-TRADING', 'PRJ-CIVIL-DIV']);
const PERSONA_ROLES = new Set([
  'CEO_COFOUNDER',
  'IMPORT_EXPORT_SPECIALIST',
  'SITE_OPERATOR',
  'YARD_PARTS_CASHIER',
  'FINANCE_CPA',
  'FI_LOAN_ANALYST',
  'FI_CREDIT_APPROVER',
  'CLIENT_SITE_SUPERVISOR',
  'CONTRACTOR_OWNER',
  'EXTERNAL_VERIFIER',
  'ORG_SYSADMIN',
]);
const ASSET_CLASSES = new Set([
  'EXCAVATOR',
  'BULLDOZER',
  'LOADER',
  'CRANE_360',
  'EV_LIGHT_TRUCK',
  'EV_HEAVY_TRUCK',
  'DIESEL_HAULER',
]);
const ACQUISITION_CHANNELS = new Set(['IMPORTED_LC', 'IMPORTED_CAD', 'LOCAL_PURCHASE', 'SUB_LEASED']);
const DEPLOYMENT_MODES = new Set([
  'YARD_AVAILABLE',
  'CLIENT_RENTAL',
  'OWN_CIVIL_PROJECT',
  'FINANCED_SOLD_PAYG',
  'WORKSHOP_MAINTENANCE',
]);
const YARD_LOCATIONS = new Set(['BOLE_GERJI_MAIN', 'ANBESSA_YARD', 'MODJO_BONDED', 'DEPLOYED_SITE']);
const CHARGER_STANDARDS = new Set(['CCS2', 'GBT', 'AC_TYPE2']);
const PROJECT_TYPES = new Set(['HIGHWAY_ROAD', 'BRIDGE', 'TUNNEL', 'ROAD_MAINTENANCE']);
const PROJECT_STATUSES = new Set(['TENDERING', 'MOBILIZING', 'ACTIVE', 'HANDOVER', 'CLOSED']);
const SPARE_HS_CODES = new Set(['842123', '842131', '8431', '4011']);
const PERMIT_CATEGORIES = new Set([
  'MOTRI_TRADE_LICENSE',
  'IMPORT_EXPORT_LICENSE',
  'VAT_TAX_CLEARANCE',
  'EXPLOSIVES_PETROCHEM_PERMIT',
  'MACHINERY_INSURANCE',
  'ROAD_LIBRE',
]);
const PERMIT_STATUSES = new Set(['VERIFIED', 'EXPIRING_SOON', 'EXPIRED']);
const BOOKING_REQUESTED_BY = new Set([
  'CLIENT_SUPERVISOR',
  'CONTRACTOR_OWNER',
  'YARD_TECH',
  'PREVENTIVE_250H_TRIGGER',
]);
const BOOKING_TRIGGERS = new Set(['PREVENTIVE_220H_REMINDER', 'DUE_250H', 'BREAKDOWN_URGENT']);
const BOOKING_LOCATIONS = new Set(['GERJI_WORKSHOP', 'ANBESSA_YARD', 'MOBILE_SITE_DISPATCH']);
const BOOKING_STATUSES = new Set(['REQUESTED', 'DISPATCHED', 'COMPLETED']);
const SHIPMENT_STATUSES = new Set(['draft', 'in_transit', 'at_checkpoint', 'cleared', 'delivered', 'held']);
const CORRIDOR_CHECKPOINTS = new Set([
  'OVERSEAS_PORT',
  'DJIBOUTI_PORT',
  'MODJO_DRY_PORT',
  'KALITY_CUSTOMS',
  'GERJI_YARD',
]);
const CORRIDOR_DOC_TYPES = new Set([
  'PROFORMA',
  'LC_CAD',
  'BILL_OF_LADING',
  'COMMERCIAL_INVOICE',
  'PACKING_LIST',
  'MOTRI_PERMIT',
  'CUSTOMS_DECL',
]);
const CORRIDOR_DOC_STATUSES = new Set(['missing', 'uploaded', 'verified', 'attention', 'expired']);
const CORRIDOR_SENSITIVITIES = new Set(['public', 'restricted', 'kyc_grade']);
const ORIGIN_COUNTRIES = new Set(['South Korea', 'Japan', 'Indonesia', 'UAE', 'China', 'India', 'Other']);
const PAYMENT_INSTRUMENTS = new Set(['LC', 'CAD', 'TT_APPROVED', 'SUPPLIER_CREDIT']);
const CONTRACT_KINDS = new Set(['EQUIPMENT_RENTAL', 'EV_FLEET_LEASE', 'HIRE_PURCHASE_LOAN']);
const CONTRACT_STATUSES = new Set(['DRAFT', 'PENDING_CHECKER', 'ACTIVE', 'DISPUTED_HOURS', 'TERMINATED']);
const BILLING_UNITS = new Set(['HOUR', 'DAY']);
const PARTY_PROVIDERS = new Set(['ANHAMA', 'CLIENT']);
const LENDING_MODELS = new Set(['PARTNER_FI_CO_LENDING', 'CAPITAL_GOODS_LEASE']);
const PAYG_STATES = new Set([
  'COVENANT_GREEN',
  'SOFT_WARNING_ALERT',
  'PHASE3_LOCK_PENDING_APPROVAL',
  'PHASE3_HARDWARE_LOCKED_OEM_CLEARED',
]);
const FACILITY_DECISIONS = new Set(['UNDER_ANALYST_REVIEW', 'ANALYST_VERIFIED', 'APPROVER_SANCTIONED']);
const EV_SCENARIOS = new Set(['DEPOT', 'MIXED', 'PUBLIC']);
const COVENANT_TRIGGERS = new Set([
  'IDLE_OVER_14_DAYS',
  'MISSED_250H_SERVICE',
  'EV_BATTERY_SOH_OR_THERMAL',
  'INSURANCE_EXPIRING',
  'INSTALLMENT_PAST_DUE',
]);
const COVENANT_SEVERITIES = new Set(['WARNING', 'CRITICAL']);
const REMARKETING_STAGES = new Set([
  'DEFAULT_NOTICE',
  'YARD_INSPECTION',
  'REFURBISHMENT_QUOTED',
  'LISTED_FOR_RESALE',
  'SOLD_SETTLED_TO_BANK',
]);
const PASSPORT_STATUSES = new Set(['ACCUMULATING', 'BANK_ELIGIBLE', 'SUBMITTED_TO_FI', 'APPROVED']);
const CONSENT_SCOPES = new Set([
  'RENT_TO_OWN_PASSPORT',
  'PAYMENT_HISTORY',
  'MACHINE_TELEMETRY',
  'EV_SOH_METRICS',
]);
const PAYMENT_PURPOSES = new Set(['SECURITY_DEPOSIT', 'RENTAL_INVOICE', 'LOAN_INSTALLMENT', 'PARTS_INVOICE']);
const PAYMENT_CHANNELS = new Set(['CBE_TRANSFER', 'TELEBIRR', 'BANK_SLIP', 'CASH']);
const PAYMENT_RECON_STATUSES = new Set(['SUBMITTED', 'MATCHED_POSTED', 'VARIANCE_EXCEPTION']);
const RECON_CHANNELS = new Set(['CBE_TRANSFER', 'TELEBIRR', 'CASH']);
const RECON_EXCEPTIONS = new Set(['matched', 'missing_at_provider', 'missing_at_till', 'amount_mismatch', 'duplicate']);
const RECON_RESOLUTION_STATUSES = new Set(['OPEN', 'MATCHED_POSTED', 'ESCALATED_CHECKER']);
const PUBLIC_LISTING_CATEGORIES = new Set([
  'HEAVY_MACHINERY',
  'EV_COMMERCIAL_TRUCK',
  'CIVIL_CAPABILITY',
  'GENUINE_PARTS_KIT',
]);
const PUBLIC_INQUIRY_TYPES = new Set([
  'RENTAL_QUOTE',
  'EV_FINANCING_PREQUAL',
  'PARTS_RESERVATION',
  'TENDER_CONTACT',
]);
const PUBLIC_LEAD_TRIAGES = new Set(['NEW_UNASSIGNED', 'ROUTED_TO_OPS', 'ROUTED_TO_FI_PARTNER', 'ARCHIVED_SPAM']);
const DEVICE_SESSION_KINDS = new Set(['OFFLINE_TABLET_KEY', 'VERIFICATION_ROOM_TOKEN']);
const DEVICE_SESSION_STATUSES = new Set(['ACTIVE', 'REVOKED', 'EXPIRED']);
const APPROVAL_CATEGORIES = new Set([
  'HOUR_DISPUTE_RESOLUTION',
  'COVENANT_ESCALATION',
  'REMARKETING_BACKSTOP',
  'MANUAL_JOURNAL',
  'RECON_VARIANCE_ADJUSTMENT',
]);
const APPROVAL_STATUSES = new Set(['PENDING', 'APPROVED', 'REJECTED']);
const HOUR_SIGNOFF_STATUSES = new Set(['PENDING', 'CONFIRMED', 'DISPUTED', 'SLA_ESCALATED']);
const DISPUTE_CASE_STATUSES = new Set(['OPEN', 'IN_REVIEW', 'APPROVED_CREDIT_NOTE', 'REJECTED_BILL_FULL']);

/**
 * Exact Track 2 agricultural/export structure keys forbidden at ANY nesting depth.
 */
const FORBIDDEN_NESTED_KEYS = new Set([
  'agrispecs',
  'agriseasonalplans',
  'agriseasonalplan',
  'agriseasonalrepaymentplan',
  'agriexportlots',
  'agriexportlot',
  'exportlottracerecords',
  'exportlottracerecord',
  'exporttracerecords',
  'exporttradefinancepacks',
  'exporttradefinancepack',
  'activeseasonwindows',
  'installmentmonthsgc',
  'preseasoncheckleaddays',
  'cropcycle',
  'shareduseholders',
  'approvedbybankactorid',
  'implementserials',
  'seasoncalendarid',
  'usageunit',
  'sourcingchannel',
  'fxrepatriationstatus',
  'buyercountry',
  'buyermarket',
  'tracerecordids',
  'tradefinancepackid',
  'seasonalplanid',
  'expectedfxproceedsusdcents',
  'creditedfxproceedsusdcents',
  'linkedimportlcids',
  'marketcompliancechecklist',
  'packreadiness',
  'originrefinternal',
  'export_lots',
  'exportlots',
  'export_packs',
  'exportpacks',
  'agri_specs',
  'agri_seasonal_plans',
  'agri_export_lots',
  'export_trade_finance_packs',
  'export_lot_trace_records',
]);

const FORBIDDEN_KEY_PATTERN =
  /^(agri|crop|tractor|harvester|combine_?harvester|export_?lot|export_?trace|export_?trade_?finance|export_?pack|season_?window|seasonal_?plan)/i;

/**
 * Exact forbidden agricultural & export enum/domain identifiers while leaving legitimate
 * Track 1 import/export roles & supplier descriptors (`IMPORT_EXPORT_SPECIALIST`,
 * `IMPORT_EXPORT_LICENSE`, `Busan Heavy Rebuild & Filters Export`) intact.
 */
const FORBIDDEN_DOMAIN_VALUES = new Set([
  'TRACTOR',
  'COMBINE_HARVESTER',
  'AGRI_IMPLEMENT',
  'FARMER_UNION_SHARED_USE',
  'PRE_SEASON_CHECK',
  'DBE_AGRI_LEASE_LINE',
  'VENDOR_INSTALLMENT_PILOT',
  'AGRI_EXPORT_LINE',
  'EXPORT_BUYER_RFQ',
  'HECTARE',
  'COFFEE',
  'HUMERA_SESAME',
  'MEHER_MAIN_SEASON',
  'BELG_SHORT_SEASON',
  'IRRIGATED_DRY_SEASON',
  'DIRECT_FARMER_COOP',
  'ECX',
  'PRE_EXPORT_FINANCE',
  'ORIGIN_COOP_OR_FARM',
  'ECX_OR_WAREHOUSE',
  'PROCESSING_OR_CLEANING',
  'CONTAINER_STUFFING',
  'FX_CREDITED_AT_BANK',
  'SHIPPED_AWAITING_CAD',
  'AGRISEASONALREPAYMENTPLAN',
  'AGRIEXPORTLOT',
  'EXPORTLOTTRACERECORD',
  'EXPORTTRADEFINANCEPACK',
]);

function fail(message: string): never {
  throw new StateValidationError(message);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function assertRecord(value: unknown, path: string): Record<string, unknown> {
  if (!isPlainObject(value)) {
    fail(`${path} must be a plain object.`);
  }
  return value;
}

function assertArray(value: unknown, path: string, opts?: { minLength?: number; exactLength?: number }): unknown[] {
  if (!Array.isArray(value)) {
    fail(`${path} must be an array.`);
  }
  if (opts?.exactLength !== undefined && value.length !== opts.exactLength) {
    fail(`${path} must contain exactly ${opts.exactLength} entries (found ${value.length}).`);
  }
  if (opts?.minLength !== undefined && value.length < opts.minLength) {
    fail(`${path} must contain at least ${opts.minLength} entries (found ${value.length}).`);
  }
  return value;
}

function assertNonEmptyString(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    fail(`${path} must be a non-empty string.`);
  }
  return value;
}

function assertBoolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') {
    fail(`${path} must be a boolean.`);
  }
  return value;
}

function assertFiniteNumber(value: unknown, path: string, min = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min) {
    fail(`${path} must be a finite number >= ${min}.`);
  }
  return value;
}

function assertSafeNonNegInt(value: unknown, path: string, min = 0): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min) {
    fail(`${path} must be a safe integer >= ${min}.`);
  }
  return value;
}

function assertEnum(value: unknown, allowed: ReadonlySet<string>, path: string): string {
  const str = assertNonEmptyString(value, path);
  if (!allowed.has(str)) {
    fail(`Invalid enum value "${str}" at ${path}.`);
  }
  return str;
}

function assertUniqueId(seen: Set<string>, id: string, path: string): void {
  if (seen.has(id)) {
    fail(`Duplicate identifier "${id}" detected at ${path}.`);
  }
  seen.add(id);
}

function validateMoneyField(
  value: unknown,
  currency: 'ETB' | 'USD',
  path: string,
  allowNegative = false
): void {
  try {
    assertMoneyValid(value, currency, { allowNegative, label: path });
  } catch (err) {
    fail(`${path}: ${err instanceof Error ? err.message : 'Invalid money payload.'}`);
  }
}

function scanForbiddenScopeRecursively(
  node: unknown,
  path: string,
  visiting: WeakSet<object>,
  visitedClean: WeakSet<object>,
  depth = 0
): void {
  if (depth > 32) {
    fail(`Maximum validation depth exceeded at ${path}.`);
  }
  if (node === null || node === undefined) {
    return;
  }
  if (typeof node === 'string') {
    const normalized = node.trim();
    if (FORBIDDEN_DOMAIN_VALUES.has(normalized) || FORBIDDEN_DOMAIN_VALUES.has(normalized.toUpperCase())) {
      fail(`Track 1 scope lock violation: forbidden agricultural/export token "${normalized}" at ${path}.`);
    }
    return;
  }
  if (typeof node !== 'object') {
    return;
  }
  if (visiting.has(node)) {
    fail(`Circular reference detected at ${path}.`);
  }
  if (visitedClean.has(node)) {
    return;
  }
  visiting.add(node);
  try {
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        scanForbiddenScopeRecursively(node[i], `${path}[${i}]`, visiting, visitedClean, depth + 1);
      }
    } else {
      for (const [key, val] of Object.entries(node as Record<string, unknown>)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
          fail(`Forbidden prototype pollution key "${key}" at ${path}.`);
        }
        const lowerKey = key.toLowerCase();
        if (FORBIDDEN_NESTED_KEYS.has(lowerKey) || FORBIDDEN_KEY_PATTERN.test(key)) {
          fail(`Track 1 scope lock violation: forbidden property "${key}" at ${path}.`);
        }
        scanForbiddenScopeRecursively(val, `${path}.${key}`, visiting, visitedClean, depth + 1);
      }
    }
    visitedClean.add(node);
  } finally {
    visiting.delete(node);
  }
}

function validateCollectionsAndEntities(s: Record<string, unknown>): void {
  // Operating entities
  const entities = assertArray(s.operatingEntities, 'operatingEntities', { minLength: 1 });
  const entityIds = new Set<string>();
  entities.forEach((raw, idx) => {
    const rec = assertRecord(raw, `operatingEntities[${idx}]`);
    const id = assertEnum(rec.id, OPERATING_ENTITY_IDS, `operatingEntities[${idx}].id`);
    assertUniqueId(entityIds, id, `operatingEntities[${idx}].id`);
    assertNonEmptyString(rec.code, `operatingEntities[${idx}].code`);
    assertNonEmptyString(rec.legalName, `operatingEntities[${idx}].legalName`);
    assertEnum(rec.baseCurrency, new Set(['ETB', 'USD']), `operatingEntities[${idx}].baseCurrency`);
  });

  // Personas
  const personas = assertArray(s.personas, 'personas', { minLength: 1 });
  const personaIds = new Set<string>();
  personas.forEach((raw, idx) => {
    const rec = assertRecord(raw, `personas[${idx}]`);
    const id = assertNonEmptyString(rec.id, `personas[${idx}].id`);
    assertUniqueId(personaIds, id, `personas[${idx}].id`);
    assertEnum(rec.role, PERSONA_ROLES, `personas[${idx}].role`);
    assertEnum(rec.surface, PORTAL_SURFACES, `personas[${idx}].surface`);
    assertNonEmptyString(rec.displayName, `personas[${idx}].displayName`);
    assertBoolean(rec.canApproveActions, `personas[${idx}].canApproveActions`);
  });

  const activePersonaId = assertNonEmptyString(s.activePersonaId, 'activePersonaId');
  if (!personaIds.has(activePersonaId)) {
    fail(`activePersonaId "${activePersonaId}" does not reference any persona.`);
  }

  // Strictly 6 unique fleet assets + 5 unique collateral pack references + 6th outside pack
  const assets = assertArray(s.assets, 'assets', { exactLength: 6 });
  const assetIds = new Set<string>();
  const collateralFlags = new Map<string, boolean>();
  assets.forEach((raw, idx) => {
    const rec = assertRecord(raw, `assets[${idx}]`);
    const p = `assets[${idx}]`;
    const id = assertNonEmptyString(rec.id, `${p}.id`);
    assertUniqueId(assetIds, id, `${p}.id`);
    assertNonEmptyString(rec.assetCode, `${p}.assetCode`);
    assertNonEmptyString(rec.serialOrVin, `${p}.serialOrVin`);
    assertNonEmptyString(rec.hsCode, `${p}.hsCode`);
    assertEnum(rec.assetClass, ASSET_CLASSES, `${p}.assetClass`);
    const isEv = assertBoolean(rec.isElectricVehicle, `${p}.isElectricVehicle`);
    if (isEv || rec.evSpecs !== undefined) {
      const ev = assertRecord(rec.evSpecs, `${p}.evSpecs`);
      assertFiniteNumber(ev.batteryCapacityKwh, `${p}.evSpecs.batteryCapacityKwh`, 1);
      assertFiniteNumber(ev.ratedRangeKm, `${p}.evSpecs.ratedRangeKm`, 1);
      assertEnum(ev.chargerStandard, CHARGER_STANDARDS, `${p}.evSpecs.chargerStandard`);
      assertFiniteNumber(ev.baselineSoHPct, `${p}.evSpecs.baselineSoHPct`, 0);
      assertFiniteNumber(ev.currentSoHPct, `${p}.evSpecs.currentSoHPct`, 0);
    }
    assertEnum(rec.yardLocation, YARD_LOCATIONS, `${p}.yardLocation`);
    assertEnum(rec.acquisitionChannel, ACQUISITION_CHANNELS, `${p}.acquisitionChannel`);
    validateMoneyField(rec.landedCostEtb, 'ETB', `${p}.landedCostEtb`);
    assertFiniteNumber(rec.currentHourMeter, `${p}.currentHourMeter`, 0);
    assertFiniteNumber(rec.currentOdometerKm, `${p}.currentOdometerKm`, 0);
    assertFiniteNumber(rec.nextServiceIntervalHoursOrKm, `${p}.nextServiceIntervalHoursOrKm`, 1);
    assertEnum(rec.deploymentMode, DEPLOYMENT_MODES, `${p}.deploymentMode`);
    assertEnum(rec.operatingEntityId, OPERATING_ENTITY_IDS, `${p}.operatingEntityId`);
    const inPack = assertBoolean(rec.inCollateralPack, `${p}.inCollateralPack`);
    collateralFlags.set(id, inPack);
  });

  const collateralIds = assertArray(s.collateralPackAssetIds, 'collateralPackAssetIds', { exactLength: 5 });
  const collateralSet = new Set<string>();
  collateralIds.forEach((rawId, idx) => {
    const id = assertNonEmptyString(rawId, `collateralPackAssetIds[${idx}]`);
    assertUniqueId(collateralSet, id, `collateralPackAssetIds[${idx}]`);
    if (!assetIds.has(id)) {
      fail(`collateralPackAssetIds[${idx}] ("${id}") does not reference an existing asset.`);
    }
    if (collateralFlags.get(id) !== true) {
      fail(`Collateral pack asset "${id}" must have inCollateralPack=true.`);
    }
  });

  const outsideAssets = Array.from(assetIds).filter((id) => !collateralSet.has(id));
  if (outsideAssets.length !== 1) {
    fail(`Expected exactly 1 asset outside collateral pack, found ${outsideAssets.length}.`);
  }
  if (collateralFlags.get(outsideAssets[0]) !== false) {
    fail(`Non-collateral asset "${outsideAssets[0]}" must have inCollateralPack=false.`);
  }

  // Civil projects
  const projects = assertArray(s.civilProjects, 'civilProjects', { minLength: 1 });
  const projectIds = new Set<string>();
  projects.forEach((raw, idx) => {
    const rec = assertRecord(raw, `civilProjects[${idx}]`);
    const id = assertNonEmptyString(rec.id, `civilProjects[${idx}].id`);
    assertUniqueId(projectIds, id, `civilProjects[${idx}].id`);
    assertEnum(rec.projectType, PROJECT_TYPES, `civilProjects[${idx}].projectType`);
    assertEnum(rec.status, PROJECT_STATUSES, `civilProjects[${idx}].status`);
    validateMoneyField(rec.contractValueEtb, 'ETB', `civilProjects[${idx}].contractValueEtb`);
    validateMoneyField(
      rec.internalTransferRateHourlyEtb,
      'ETB',
      `civilProjects[${idx}].internalTransferRateHourlyEtb`
    );
    const assigned = assertArray(rec.assignedAssetIds, `civilProjects[${idx}].assignedAssetIds`, { minLength: 1 });
    assigned.forEach((aId, aIdx) => {
      const ref = assertNonEmptyString(aId, `civilProjects[${idx}].assignedAssetIds[${aIdx}]`);
      if (!assetIds.has(ref)) {
        fail(`civilProjects[${idx}].assignedAssetIds[${aIdx}] references unknown asset "${ref}".`);
      }
    });
  });

  // Spare parts
  const spareParts = assertArray(s.spareParts, 'spareParts', { minLength: 1 });
  const skuIds = new Set<string>();
  spareParts.forEach((raw, idx) => {
    const rec = assertRecord(raw, `spareParts[${idx}]`);
    const id = assertNonEmptyString(rec.id, `spareParts[${idx}].id`);
    assertUniqueId(skuIds, id, `spareParts[${idx}].id`);
    assertEnum(rec.hsCode, SPARE_HS_CODES, `spareParts[${idx}].hsCode`);
    assertSafeNonNegInt(rec.qtyOnHand, `spareParts[${idx}].qtyOnHand`, 0);
    assertSafeNonNegInt(rec.reorderLevel, `spareParts[${idx}].reorderLevel`, 0);
    validateMoneyField(rec.weightedAvgUnitCostEtb, 'ETB', `spareParts[${idx}].weightedAvgUnitCostEtb`);
    validateMoneyField(rec.counterRetailPriceEtb, 'ETB', `spareParts[${idx}].counterRetailPriceEtb`);
  });

  // Permits
  const permits = assertArray(s.permits, 'permits', { minLength: 1 });
  permits.forEach((raw, idx) => {
    const rec = assertRecord(raw, `permits[${idx}]`);
    assertNonEmptyString(rec.id, `permits[${idx}].id`);
    assertEnum(rec.permitCategory, PERMIT_CATEGORIES, `permits[${idx}].permitCategory`);
    assertEnum(rec.verificationStatus, PERMIT_STATUSES, `permits[${idx}].verificationStatus`);
  });

  // Service bookings
  const bookings = assertArray(s.serviceBookings, 'serviceBookings');
  bookings.forEach((raw, idx) => {
    const rec = assertRecord(raw, `serviceBookings[${idx}]`);
    const assetRef = assertNonEmptyString(rec.assetId, `serviceBookings[${idx}].assetId`);
    if (!assetIds.has(assetRef)) fail(`serviceBookings[${idx}].assetId references unknown asset "${assetRef}".`);
    assertEnum(rec.requestedByRole, BOOKING_REQUESTED_BY, `serviceBookings[${idx}].requestedByRole`);
    assertEnum(rec.triggerLevel, BOOKING_TRIGGERS, `serviceBookings[${idx}].triggerLevel`);
    assertEnum(rec.preferredLocation, BOOKING_LOCATIONS, `serviceBookings[${idx}].preferredLocation`);
    assertEnum(rec.status, BOOKING_STATUSES, `serviceBookings[${idx}].status`);
    assertArray(rec.linkedPartsSkuIds, `serviceBookings[${idx}].linkedPartsSkuIds`);
  });

  // Import shipments & shipment audits
  const shipments = assertArray(s.shipments, 'shipments', { minLength: 1 });
  const shipmentIds = new Set<string>();
  shipments.forEach((raw, idx) => {
    const rec = assertRecord(raw, `shipments[${idx}]`);
    const p = `shipments[${idx}]`;
    const id = assertNonEmptyString(rec.id, `${p}.id`);
    assertUniqueId(shipmentIds, id, `${p}.id`);
    assertEnum(rec.originCountry, ORIGIN_COUNTRIES, `${p}.originCountry`);
    assertEnum(rec.paymentInstrument, PAYMENT_INSTRUMENTS, `${p}.paymentInstrument`);
    validateMoneyField(rec.fobUsd, 'USD', `${p}.fobUsd`);
    const fx = assertRecord(rec.fxProvenance, `${p}.fxProvenance`);
    if (fx.pair !== 'USD/ETB') fail(`${p}.fxProvenance.pair must equal "USD/ETB".`);
    assertNonEmptyString(fx.rateFixedPoint, `${p}.fxProvenance.rateFixedPoint`);
    validateMoneyField(rec.customsDutiesAndClearingEtb, 'ETB', `${p}.customsDutiesAndClearingEtb`);
    validateMoneyField(rec.computedLandedCostEtb, 'ETB', `${p}.computedLandedCostEtb`);
    assertEnum(rec.status, SHIPMENT_STATUSES, `${p}.status`);
    assertEnum(rec.currentCheckpoint, CORRIDOR_CHECKPOINTS, `${p}.currentCheckpoint`);
    assertBoolean(rec.registeredToFleet, `${p}.registeredToFleet`);
    assertArray(rec.linkedAssetIds, `${p}.linkedAssetIds`);
    assertArray(rec.linkedPartsSkus, `${p}.linkedPartsSkus`);
    const docs = assertArray(rec.documentChecklist, `${p}.documentChecklist`, { minLength: 1 });
    docs.forEach((docRaw, dIdx) => {
      const doc = assertRecord(docRaw, `${p}.documentChecklist[${dIdx}]`);
      assertEnum(doc.docType, CORRIDOR_DOC_TYPES, `${p}.documentChecklist[${dIdx}].docType`);
      assertEnum(doc.status, CORRIDOR_DOC_STATUSES, `${p}.documentChecklist[${dIdx}].status`);
      assertEnum(doc.sensitivity, CORRIDOR_SENSITIVITIES, `${p}.documentChecklist[${dIdx}].sensitivity`);
    });
  });

  const shipmentAudits = assertArray(s.shipmentAudits, 'shipmentAudits');
  shipmentAudits.forEach((raw, idx) => {
    const rec = assertRecord(raw, `shipmentAudits[${idx}]`);
    const shpId = assertNonEmptyString(rec.shipmentId, `shipmentAudits[${idx}].shipmentId`);
    if (!shipmentIds.has(shpId)) fail(`shipmentAudits[${idx}].shipmentId references unknown shipment "${shpId}".`);
    assertEnum(rec.checkpoint, CORRIDOR_CHECKPOINTS, `shipmentAudits[${idx}].checkpoint`);
    assertEnum(rec.actorRole, PERSONA_ROLES, `shipmentAudits[${idx}].actorRole`);
  });

  // Contracts
  const contracts = assertArray(s.contracts, 'contracts', { minLength: 1 });
  const contractIds = new Set<string>();
  contracts.forEach((raw, idx) => {
    const rec = assertRecord(raw, `contracts[${idx}]`);
    const p = `contracts[${idx}]`;
    const id = assertNonEmptyString(rec.id, `${p}.id`);
    assertUniqueId(contractIds, id, `${p}.id`);
    assertEnum(rec.contractKind, CONTRACT_KINDS, `${p}.contractKind`);
    const assetRef = assertNonEmptyString(rec.assetId, `${p}.assetId`);
    if (!assetIds.has(assetRef)) fail(`${p}.assetId references unknown asset "${assetRef}".`);
    assertEnum(rec.contractLanguage, LOCALES, `${p}.contractLanguage`);
    assertEnum(rec.billingUnit, BILLING_UNITS, `${p}.billingUnit`);
    assertEnum(rec.operatorProvidedBy, PARTY_PROVIDERS, `${p}.operatorProvidedBy`);
    assertEnum(rec.fuelAndFilterProvidedBy, PARTY_PROVIDERS, `${p}.fuelAndFilterProvidedBy`);
    assertEnum(rec.status, CONTRACT_STATUSES, `${p}.status`);
    validateMoneyField(rec.activeHourlyRateEtb, 'ETB', `${p}.activeHourlyRateEtb`);
    validateMoneyField(rec.clientStandbyHourlyRateEtb, 'ETB', `${p}.clientStandbyHourlyRateEtb`);
    validateMoneyField(rec.securityDepositEtb, 'ETB', `${p}.securityDepositEtb`);
  });

  // Hour logs
  const hourLogs = assertArray(s.hourLogs, 'hourLogs');
  hourLogs.forEach((raw, idx) => {
    const rec = assertRecord(raw, `hourLogs[${idx}]`);
    const p = `hourLogs[${idx}]`;
    assertNonEmptyString(rec.id, `${p}.id`);
    const assetRef = assertNonEmptyString(rec.assetId, `${p}.assetId`);
    if (!assetIds.has(assetRef)) fail(`${p}.assetId references unknown asset "${assetRef}".`);
    assertFiniteNumber(rec.originalActiveHoursClaimed, `${p}.originalActiveHoursClaimed`, 0);
    assertFiniteNumber(rec.originalStandbyHoursClaimed, `${p}.originalStandbyHoursClaimed`, 0);
    assertFiniteNumber(rec.activeHoursClaimed, `${p}.activeHoursClaimed`, 0);
    assertFiniteNumber(rec.clientStandbyHoursClaimed, `${p}.clientStandbyHoursClaimed`, 0);
    assertFiniteNumber(rec.contestedHours, `${p}.contestedHours`, 0);
    assertEnum(rec.clientSupervisorSignOff, HOUR_SIGNOFF_STATUSES, `${p}.clientSupervisorSignOff`);
    if (rec.disputeCaseStatus !== undefined) {
      assertEnum(rec.disputeCaseStatus, DISPUTE_CASE_STATUSES, `${p}.disputeCaseStatus`);
    }
  });

  // Loan facilities
  const loans = assertArray(s.loanFacilities, 'loanFacilities', { minLength: 1 });
  const loanIds = new Set<string>();
  loans.forEach((raw, idx) => {
    const rec = assertRecord(raw, `loanFacilities[${idx}]`);
    const p = `loanFacilities[${idx}]`;
    const id = assertNonEmptyString(rec.id, `${p}.id`);
    assertUniqueId(loanIds, id, `${p}.id`);
    assertEnum(rec.lendingModel, LENDING_MODELS, `${p}.lendingModel`);
    if (rec.scoreDisclaimer !== 'SYNTHETIC_ADVISORY_NOT_CREDIT_DECISION') {
      fail(`${p}.scoreDisclaimer must equal "SYNTHETIC_ADVISORY_NOT_CREDIT_DECISION".`);
    }
    assertEnum(rec.paygControlState, PAYG_STATES, `${p}.paygControlState`);
    assertEnum(rec.facilityDecisionStatus, FACILITY_DECISIONS, `${p}.facilityDecisionStatus`);
    validateMoneyField(rec.assetPriceEtb, 'ETB', `${p}.assetPriceEtb`);
    validateMoneyField(rec.commissioningAndAuxCostsEtb, 'ETB', `${p}.commissioningAndAuxCostsEtb`);
    validateMoneyField(rec.downPaymentEtb, 'ETB', `${p}.downPaymentEtb`);
    validateMoneyField(rec.financedPrincipalEtb, 'ETB', `${p}.financedPrincipalEtb`);
    validateMoneyField(rec.monthlyInstallmentEtb, 'ETB', `${p}.monthlyInstallmentEtb`);
  });

  // EMCR dossiers
  const emcrs = assertArray(s.emcrDossiers, 'emcrDossiers');
  emcrs.forEach((raw, idx) => {
    const rec = assertRecord(raw, `emcrDossiers[${idx}]`);
    assertNonEmptyString(rec.id, `emcrDossiers[${idx}].id`);
    validateMoneyField(rec.equipmentInvoiceValueEtb, 'ETB', `emcrDossiers[${idx}].equipmentInvoiceValueEtb`);
    assertBoolean(rec.emcrFilingChecklistComplete, `emcrDossiers[${idx}].emcrFilingChecklistComplete`);
  });

  // EV TCO projections
  const evProjections = assertArray(s.evProjections, 'evProjections');
  evProjections.forEach((raw, idx) => {
    const rec = assertRecord(raw, `evProjections[${idx}]`);
    const p = `evProjections[${idx}]`;
    assertNonEmptyString(rec.id, `${p}.id`);
    assertEnum(rec.chargingScenario, EV_SCENARIOS, `${p}.chargingScenario`);
    validateMoneyField(rec.gridTariffPerKwhEtb, 'ETB', `${p}.gridTariffPerKwhEtb`);
    validateMoneyField(rec.dieselBenchmarkPerLiterEtb, 'ETB', `${p}.dieselBenchmarkPerLiterEtb`);
    validateMoneyField(rec.projectedMonthlyEnergySavingsEtb, 'ETB', `${p}.projectedMonthlyEnergySavingsEtb`, true);
    validateMoneyField(rec.stressedTariffPlus50PctSavingsEtb, 'ETB', `${p}.stressedTariffPlus50PctSavingsEtb`, true);
    validateMoneyField(rec.batteryReplacementReserveEtb, 'ETB', `${p}.batteryReplacementReserveEtb`);
  });

  // Covenant alerts & Remarketing cases
  const alerts = assertArray(s.covenantAlerts, 'covenantAlerts');
  alerts.forEach((raw, idx) => {
    const rec = assertRecord(raw, `covenantAlerts[${idx}]`);
    assertEnum(rec.triggerType, COVENANT_TRIGGERS, `covenantAlerts[${idx}].triggerType`);
    assertEnum(rec.severity, COVENANT_SEVERITIES, `covenantAlerts[${idx}].severity`);
    if (rec.escalationLevel !== 1 && rec.escalationLevel !== 2 && rec.escalationLevel !== 3) {
      fail(`covenantAlerts[${idx}].escalationLevel must be 1, 2, or 3.`);
    }
    assertBoolean(rec.acknowledgedByBank, `covenantAlerts[${idx}].acknowledgedByBank`);
  });

  const remarketing = assertArray(s.remarketingCases, 'remarketingCases');
  remarketing.forEach((raw, idx) => {
    const rec = assertRecord(raw, `remarketingCases[${idx}]`);
    assertEnum(rec.stage, REMARKETING_STAGES, `remarketingCases[${idx}].stage`);
    validateMoneyField(rec.refurbishmentCostEtb, 'ETB', `remarketingCases[${idx}].refurbishmentCostEtb`);
    assertSafeNonNegInt(rec.remarketingFeeBps, `remarketingCases[${idx}].remarketingFeeBps`, 0);
    if (rec.recoveredProceedsEtb !== undefined) {
      validateMoneyField(rec.recoveredProceedsEtb, 'ETB', `remarketingCases[${idx}].recoveredProceedsEtb`);
    }
  });

  // Passports & consents
  const passports = assertArray(s.passports, 'passports', { minLength: 1 });
  passports.forEach((raw, idx) => {
    const rec = assertRecord(raw, `passports[${idx}]`);
    assertEnum(rec.passportReadinessStatus, PASSPORT_STATUSES, `passports[${idx}].passportReadinessStatus`);
    assertArray(rec.linkedRentalContractIds, `passports[${idx}].linkedRentalContractIds`);
  });

  const consents = assertArray(s.consents, 'consents');
  consents.forEach((raw, idx) => {
    const rec = assertRecord(raw, `consents[${idx}]`);
    const scopes = assertArray(rec.scope, `consents[${idx}].scope`, { minLength: 1 });
    scopes.forEach((sc, sIdx) => assertEnum(sc, CONSENT_SCOPES, `consents[${idx}].scope[${sIdx}]`));
  });

  // Payments & recon lines
  const payments = assertArray(s.paymentSubmissions, 'paymentSubmissions');
  payments.forEach((raw, idx) => {
    const rec = assertRecord(raw, `paymentSubmissions[${idx}]`);
    assertEnum(rec.paymentPurpose, PAYMENT_PURPOSES, `paymentSubmissions[${idx}].paymentPurpose`);
    assertEnum(rec.channel, PAYMENT_CHANNELS, `paymentSubmissions[${idx}].channel`);
    assertEnum(rec.cashierReconStatus, PAYMENT_RECON_STATUSES, `paymentSubmissions[${idx}].cashierReconStatus`);
    validateMoneyField(rec.amountEtb, 'ETB', `paymentSubmissions[${idx}].amountEtb`);
    if (rec.varianceEtb !== undefined) {
      validateMoneyField(rec.varianceEtb, 'ETB', `paymentSubmissions[${idx}].varianceEtb`, true);
    }
  });

  const recons = assertArray(s.reconLines, 'reconLines');
  recons.forEach((raw, idx) => {
    const rec = assertRecord(raw, `reconLines[${idx}]`);
    assertEnum(rec.channel, RECON_CHANNELS, `reconLines[${idx}].channel`);
    assertEnum(rec.exceptionClass, RECON_EXCEPTIONS, `reconLines[${idx}].exceptionClass`);
    assertEnum(rec.resolutionStatus, RECON_RESOLUTION_STATUSES, `reconLines[${idx}].resolutionStatus`);
    validateMoneyField(rec.recordedAmountEtb, 'ETB', `reconLines[${idx}].recordedAmountEtb`);
    validateMoneyField(rec.bankStatementAmountEtb, 'ETB', `reconLines[${idx}].bankStatementAmountEtb`);
    validateMoneyField(rec.varianceEtb, 'ETB', `reconLines[${idx}].varianceEtb`, true);
  });

  // Public listings & leads
  const listings = assertArray(s.publicListings, 'publicListings', { minLength: 1 });
  listings.forEach((raw, idx) => {
    const rec = assertRecord(raw, `publicListings[${idx}]`);
    assertEnum(rec.category, PUBLIC_LISTING_CATEGORIES, `publicListings[${idx}].category`);
    assertArray(rec.summarySpecs, `publicListings[${idx}].summarySpecs`, { minLength: 1 });
    assertBoolean(rec.financingEligible, `publicListings[${idx}].financingEligible`);
  });

  const leads = assertArray(s.publicLeads, 'publicLeads');
  leads.forEach((raw, idx) => {
    const rec = assertRecord(raw, `publicLeads[${idx}]`);
    assertEnum(rec.inquiryType, PUBLIC_INQUIRY_TYPES, `publicLeads[${idx}].inquiryType`);
    assertEnum(rec.triageStatus, PUBLIC_LEAD_TRIAGES, `publicLeads[${idx}].triageStatus`);
    if (rec.estimatedMonthlySavingsEtb !== undefined) {
      validateMoneyField(rec.estimatedMonthlySavingsEtb, 'ETB', `publicLeads[${idx}].estimatedMonthlySavingsEtb`);
    }
  });

  // Admin device sessions & verification packets
  const sessions = assertArray(s.deviceSessions, 'deviceSessions');
  sessions.forEach((raw, idx) => {
    const rec = assertRecord(raw, `deviceSessions[${idx}]`);
    assertEnum(rec.sessionKind, DEVICE_SESSION_KINDS, `deviceSessions[${idx}].sessionKind`);
    assertEnum(rec.status, DEVICE_SESSION_STATUSES, `deviceSessions[${idx}].status`);
  });

  const packets = assertArray(s.verificationPackets, 'verificationPackets');
  packets.forEach((raw, idx) => {
    const rec = assertRecord(raw, `verificationPackets[${idx}]`);
    assertEnum(rec.status, DEVICE_SESSION_STATUSES, `verificationPackets[${idx}].status`);
    assertArray(rec.includedPermitIds, `verificationPackets[${idx}].includedPermitIds`);
    assertArray(rec.includedShipmentIds, `verificationPackets[${idx}].includedShipmentIds`);
  });

  // Approvals
  const approvals = assertArray(s.approvals, 'approvals');
  approvals.forEach((raw, idx) => {
    const rec = assertRecord(raw, `approvals[${idx}]`);
    assertEnum(rec.category, APPROVAL_CATEGORIES, `approvals[${idx}].category`);
    assertEnum(rec.makerRole, PERSONA_ROLES, `approvals[${idx}].makerRole`);
    if (rec.checkerRole !== undefined) {
      assertEnum(rec.checkerRole, PERSONA_ROLES, `approvals[${idx}].checkerRole`);
    }
    assertEnum(rec.status, APPROVAL_STATUSES, `approvals[${idx}].status`);
    assertBoolean(rec.finalized, `approvals[${idx}].finalized`);
    if (rec.creditAdjustmentEtb !== undefined) {
      validateMoneyField(rec.creditAdjustmentEtb, 'ETB', `approvals[${idx}].creditAdjustmentEtb`, true);
    }
  });

  // Audit events
  const auditEvents = assertArray(s.auditEvents, 'auditEvents', { minLength: 1 });
  auditEvents.forEach((raw, idx) => {
    const rec = assertRecord(raw, `auditEvents[${idx}]`);
    assertSafeNonNegInt(rec.seq, `auditEvents[${idx}].seq`, 1);
    assertEnum(rec.actorRole, PERSONA_ROLES, `auditEvents[${idx}].actorRole`);
    assertEnum(rec.surface, PORTAL_SURFACES, `auditEvents[${idx}].surface`);
    assertNonEmptyString(rec.prevHashSha256, `auditEvents[${idx}].prevHashSha256`);
    assertNonEmptyString(rec.eventHashSha256, `auditEvents[${idx}].eventHashSha256`);
  });

  // Ledger summaries
  const ledgerSummaries = assertArray(s.ledgerSummaries, 'ledgerSummaries', { minLength: 1 });
  const ledgerEntityIds = new Set<string>();
  ledgerSummaries.forEach((raw, idx) => {
    const rec = assertRecord(raw, `ledgerSummaries[${idx}]`);
    const entityId = assertEnum(rec.operatingEntityId, OPERATING_ENTITY_IDS, `ledgerSummaries[${idx}].operatingEntityId`);
    assertUniqueId(ledgerEntityIds, entityId, `ledgerSummaries[${idx}].operatingEntityId`);
    validateMoneyField(rec.totalDebitEtb, 'ETB', `ledgerSummaries[${idx}].totalDebitEtb`);
    validateMoneyField(rec.totalCreditEtb, 'ETB', `ledgerSummaries[${idx}].totalCreditEtb`);
    assertBoolean(rec.balanced, `ledgerSummaries[${idx}].balanced`);
    if (rec.taxMode !== 'NON_FISCAL_DRAFT_ONLY') {
      fail(`ledgerSummaries[${idx}].taxMode must be "NON_FISCAL_DRAFT_ONLY".`);
    }
  });
}

/**
 * Validates persisted synthetic state strictly:
 * - Track 1 schema, seed version, DATA_MODE=SYNTHETIC_DEMO & top-level property allowlist
 * - Recursive agricultural & export scope-lock scanning across arbitrary nesting
 * - Exactly 6 unique fleet assets and exactly 5 unique collateral pack IDs (+ 6th outside pack)
 * - Presence and element-level validation of all 28 domain collections & branded Money objects
 */
export function validateAfttWorkspaceState(candidate: unknown): string | null {
  try {
    const s = assertRecord(candidate, 'state');

    for (const key of Object.keys(s)) {
      if (!ALLOWED_TOP_LEVEL_KEYS.has(key)) {
        fail(`Unexpected top-level property "${key}" in persisted workspace state.`);
      }
    }
    for (const requiredKey of ALLOWED_TOP_LEVEL_KEYS) {
      if (!(requiredKey in s)) {
        fail(`Missing required top-level property "${requiredKey}" in persisted workspace state.`);
      }
    }

    if (s.schemaVersion !== 1 || s.seedVersion !== SEED_VERSION || s.dataMode !== DATA_MODE) {
      fail('Schema version, seed version, or DATA_MODE mismatch.');
    }
    assertSafeNonNegInt(s.revision, 'revision', 1);
    const iso = assertNonEmptyString(s.lastUpdatedIso, 'lastUpdatedIso');
    if (Number.isNaN(Date.parse(iso))) {
      fail('lastUpdatedIso must be a valid ISO timestamp.');
    }
    assertEnum(s.activePortal, PORTAL_SURFACES, 'activePortal');
    assertEnum(s.activeLocale, LOCALES, 'activeLocale');

    // Deep recursive scope-lock & prototype-pollution check across the full state tree
    scanForbiddenScopeRecursively(s, '$', new WeakSet<object>(), new WeakSet<object>());

    validateCollectionsAndEntities(s);
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : 'Persisted workspace state validation failed.';
  }
}
