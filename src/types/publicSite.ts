import type { EtbMoney } from './common';

export interface PublicCatalogListing {
  readonly id: string;
  readonly category: 'HEAVY_MACHINERY' | 'EV_COMMERCIAL_TRUCK' | 'CIVIL_CAPABILITY' | 'GENUINE_PARTS_KIT';
  readonly titleEn: string;
  readonly titleAm: string;
  readonly hsCodeRef?: string;
  readonly summarySpecs: readonly string[]; // Curated specs only: zero unit serials, internal costs, or client sites
  readonly financingEligible: boolean;
  readonly publishedByAdminId: string;
  readonly publishedAtIso: string;
}

export interface PublicInquiryLead {
  readonly id: string;
  readonly inquiryType: 'RENTAL_QUOTE' | 'EV_FINANCING_PREQUAL' | 'PARTS_RESERVATION' | 'TENDER_CONTACT';
  readonly companyOrCallerName: string;
  readonly phoneOrCorporateEmail: string;
  readonly requestedAssetClass: string;
  readonly estimatedMonthlySavingsEtb?: EtbMoney;
  readonly honeypotAndRateLimitPassed: boolean;
  readonly triageStatus: 'NEW_UNASSIGNED' | 'ROUTED_TO_OPS' | 'ROUTED_TO_FI_PARTNER' | 'ARCHIVED_SPAM';
  readonly createdAtIso: string;
}
