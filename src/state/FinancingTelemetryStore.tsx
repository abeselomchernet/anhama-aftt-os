import { createContext, useContext } from 'react';
import type {
  AdapterMutationResult,
  AuthorizeRemarketingInput,
  GrantConsentInput,
  RevokeConsentInput,
  SubmitPublicLeadInput,
} from '../adapters';
import type {
  BankCovenantAlert,
  BorrowerDataShareConsent,
  EmcrCollateralDossier,
  EvTcoUnderwritingProjection,
  MachineryLoanFacility,
  PublicCatalogListing,
  PublicInquiryLead,
  RemarketingBackstopCase,
  RentToOwnCreditPassport,
} from '../types';

export interface FinancingTelemetryStoreValue {
  readonly visibleLoanFacilities: readonly MachineryLoanFacility[];
  readonly emcrDossiers: readonly EmcrCollateralDossier[];
  readonly evProjections: readonly EvTcoUnderwritingProjection[];
  readonly covenantAlerts: readonly BankCovenantAlert[];
  readonly remarketingCases: readonly RemarketingBackstopCase[];
  readonly consentedPassports: readonly RentToOwnCreditPassport[];
  readonly consents: readonly BorrowerDataShareConsent[];
  readonly publicListings: readonly PublicCatalogListing[];
  readonly publicLeads: readonly PublicInquiryLead[];
  readonly grantConsent: (
    input: Omit<GrantConsentInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
  readonly revokeConsent: (
    input: Omit<RevokeConsentInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
  readonly acknowledgeCovenantAlert: (alertId: string, actorId?: string) => AdapterMutationResult;
  readonly authorizeRemarketing: (
    input: Omit<AuthorizeRemarketingInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
  readonly submitPublicLead: (input: SubmitPublicLeadInput) => AdapterMutationResult;
}

export const FinancingTelemetryContext = createContext<FinancingTelemetryStoreValue | null>(null);

export function useFinancingTelemetry(): FinancingTelemetryStoreValue {
  const ctx = useContext(FinancingTelemetryContext);
  if (!ctx) {
    throw new Error('useFinancingTelemetry must be used within AfttProviders.');
  }
  return ctx;
}
