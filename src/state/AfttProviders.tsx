import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  createLocalStoragePersistence,
  EPHEMERAL_STORAGE_DISCLOSURE,
  mockSyntheticAdapter,
  type AdapterMutationResult,
  type AfttDomainAdapter,
  type AfttPersistencePort,
  type AfttPersistenceStatus,
  type IssueSparePartsInput,
} from '../adapters';
import { authorizePersonaAction, canPersonaAccessSurface } from '../security/afttRbac';
import { assertTrack1PortalBoundary } from '../security/runtimeBoundary';
import type { AfttWorkspaceState, PortalSurface } from '../types';
import { AuthPersonaContext } from './AuthPersonaContext';
import { CorridorTradeContext } from './CorridorTradeStore';
import { FinanceLedgerContext } from './FinanceLedgerStore';
import { FinancingTelemetryContext } from './FinancingTelemetryStore';
import { FleetProjectContext } from './FleetProjectStore';

export interface AfttProvidersProps {
  readonly persistence?: AfttPersistencePort;
  readonly adapter?: AfttDomainAdapter;
  readonly children: ReactNode;
}

export function AfttProviders({ persistence: persistenceProp, adapter: adapterProp, children }: AfttProvidersProps) {
  const persistence = useMemo(() => persistenceProp ?? createLocalStoragePersistence(), [persistenceProp]);
  const adapter = adapterProp ?? mockSyntheticAdapter;
  const boundaryInfo = useMemo(() => assertTrack1PortalBoundary(adapter), [adapter]);

  const [bootMeta] = useState(() => persistence.loadState());
  const [state, setState] = useState<AfttWorkspaceState>(bootMeta.state);
  const [persistenceStatus, setPersistenceStatus] = useState<AfttPersistenceStatus>(bootMeta.status);
  const [lastFeedback, setLastFeedback] = useState<string | null>(bootMeta.warning ?? null);

  const stateRef = useRef<AfttWorkspaceState>(state);
  stateRef.current = state;

  const commitState = useCallback(
    (nextState: AfttWorkspaceState, feedbackMessage?: string | null) => {
      const nextStatus = persistence.saveState(nextState);
      setPersistenceStatus(nextStatus);
      stateRef.current = nextState;
      setState(nextState);
      if (feedbackMessage !== undefined) {
        if (!nextStatus.isPersistent && feedbackMessage !== null) {
          setLastFeedback(`${feedbackMessage} (${EPHEMERAL_STORAGE_DISCLOSURE})`);
        } else {
          setLastFeedback(feedbackMessage);
        }
      } else if (!nextStatus.isPersistent) {
        setLastFeedback(EPHEMERAL_STORAGE_DISCLOSURE);
      }
    },
    [persistence]
  );

  const runMutation = useCallback(
    (fn: (current: AfttWorkspaceState) => AdapterMutationResult): AdapterMutationResult => {
      const result = fn(stateRef.current);
      if (result.ok) {
        commitState(result.state, result.message);
      } else {
        setLastFeedback(result.error);
      }
      return result;
    },
    [commitState]
  );

  const activePersona = useMemo(
    () => state.personas.find((p) => p.id === state.activePersonaId) ?? state.personas[0],
    [state.personas, state.activePersonaId]
  );

  const switchPersona = useCallback(
    (personaId: string) => {
      const current = stateRef.current;
      const target = current.personas.find((p) => p.id === personaId);
      if (!target) {
        setLastFeedback(`Persona "${personaId}" not found.`);
        return;
      }
      commitState(
        {
          ...current,
          revision: current.revision + 1,
          activePersonaId: target.id,
          activePortal: target.surface,
        },
        `Switched synthetic role to ${target.displayName} (${target.surface}).`
      );
    },
    [commitState]
  );

  const setActivePortal = useCallback(
    (portal: PortalSurface) => {
      const current = stateRef.current;
      commitState({ ...current, activePortal: portal });
    },
    [commitState]
  );

  const setActiveLocale = useCallback(
    (locale: 'en' | 'am' | 'om') => {
      const current = stateRef.current;
      commitState({ ...current, activeLocale: locale });
    },
    [commitState]
  );

  const resetDemoData = useCallback(() => {
    const fresh = persistence.resetState();
    const nextStatus = persistence.getStatus();
    setPersistenceStatus(nextStatus);
    stateRef.current = fresh;
    setState(fresh);
    setLastFeedback(
      nextStatus.isPersistent
        ? 'Synthetic demo workspace reset in browser localStorage to baseline v3.3 seed.'
        : `Synthetic demo workspace reset in memory only. ${EPHEMERAL_STORAGE_DISCLOSURE}`
    );
  }, [persistence]);

  const authValue = useMemo(
    () => ({
      dataMode: state.dataMode,
      personaSwitcherBanner: boundaryInfo.personaSwitcherNotice,
      clientControlNotice: boundaryInfo.clientControlNotice,
      personas: state.personas,
      activePersona,
      activePortal: state.activePortal,
      activeLocale: state.activeLocale,
      revision: state.revision,
      lastUpdatedIso: state.lastUpdatedIso,
      persistenceSource: bootMeta.source,
      recoveredFromInvalidState: bootMeta.recoveredFromInvalidState,
      persistenceStatus,
      temporaryStorageDisclosure: persistenceStatus.disclosureText,
      lastFeedback,
      switchPersona,
      setActivePortal,
      setActiveLocale,
      resetDemoData,
      canAccessSurface: (surface: PortalSurface) => canPersonaAccessSurface(activePersona, surface),
      authorizeAction: (action: Parameters<typeof authorizePersonaAction>[1]) =>
        authorizePersonaAction(activePersona, action),
    }),
    [
      state.dataMode,
      boundaryInfo.personaSwitcherNotice,
      boundaryInfo.clientControlNotice,
      state.personas,
      activePersona,
      state.activePortal,
      state.activeLocale,
      state.revision,
      state.lastUpdatedIso,
      bootMeta.source,
      bootMeta.recoveredFromInvalidState,
      persistenceStatus,
      lastFeedback,
      switchPersona,
      setActivePortal,
      setActiveLocale,
      resetDemoData,
    ]
  );

  const issueSpareParts = useCallback(
    (input: Omit<IssueSparePartsInput, 'actorId'> & { actorId?: string }) =>
      runMutation((curr) =>
        adapter.issueSparePartsForService(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const fleetValue = useMemo(() => {
    const packSet = new Set<string>(state.collateralPackAssetIds);
    return {
      assets: state.assets,
      collateralPackAssetIds: state.collateralPackAssetIds,
      collateralAssets: state.assets.filter((a) => packSet.has(a.id)),
      nonCollateralAssets: state.assets.filter((a) => !packSet.has(a.id)),
      civilProjects: state.civilProjects,
      spareParts: state.spareParts,
      permits: state.permits,
      serviceBookings: state.serviceBookings,
      issueSpareParts,
    };
  }, [
    state.assets,
    state.collateralPackAssetIds,
    state.civilProjects,
    state.spareParts,
    state.permits,
    state.serviceBookings,
    issueSpareParts,
  ]);

  const verifyCustomsDoc = useCallback(
    (input: { shipmentId: string; docType: Parameters<typeof adapter.verifyCustomsDocument>[1]['docType']; referenceCode: string; actorId?: string }) =>
      runMutation((curr) =>
        adapter.verifyCustomsDocument(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const registerShipmentToFleet = useCallback(
    (input: { shipmentId: string; actorId?: string }) =>
      runMutation((curr) =>
        adapter.registerShipmentToFleet(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const corridorValue = useMemo(
    () => ({
      shipments: state.shipments,
      shipmentAudits: state.shipmentAudits,
      verifyCustomsDoc,
      registerShipmentToFleet,
    }),
    [state.shipments, state.shipmentAudits, verifyCustomsDoc, registerShipmentToFleet]
  );

  const referenceDateGc = useMemo(() => state.lastUpdatedIso.slice(0, 10), [state.lastUpdatedIso]);

  const grantConsent = useCallback(
    (input: Omit<Parameters<typeof adapter.grantBorrowerConsent>[1], 'actorId'> & { actorId?: string }) =>
      runMutation((curr) =>
        adapter.grantBorrowerConsent(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const revokeConsent = useCallback(
    (input: { consentId: string; actorId?: string }) =>
      runMutation((curr) =>
        adapter.revokeBorrowerConsent(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const acknowledgeCovenantAlert = useCallback(
    (alertId: string, actorId?: string) =>
      runMutation((curr) => adapter.acknowledgeCovenantAlert(curr, alertId, actorId ?? curr.activePersonaId)),
    [adapter, runMutation]
  );

  const authorizeRemarketing = useCallback(
    (input: Omit<Parameters<typeof adapter.authorizeRemarketingBackstop>[1], 'actorId'> & { actorId?: string }) =>
      runMutation((curr) =>
        adapter.authorizeRemarketingBackstop(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const submitPublicLead = useCallback(
    (input: Parameters<typeof adapter.submitPublicInquiryLead>[1]) =>
      runMutation((curr) => adapter.submitPublicInquiryLead(curr, input)),
    [adapter, runMutation]
  );

  const financingValue = useMemo(() => {
    const visibleLoanFacilities = adapter.getVisibleLoanFacilitiesForActor(state, activePersona.id);
    const consentedPassports = adapter.getConsentedPassportsForActor(state, activePersona.id, referenceDateGc);
    const visibleEmcr =
      activePersona.role === 'FI_LOAN_ANALYST' || activePersona.role === 'FI_CREDIT_APPROVER'
        ? state.emcrDossiers.filter((d) => d.partnerBankId === activePersona.partnerBankId)
        : state.emcrDossiers;
    const visibleAlerts =
      activePersona.role === 'FI_LOAN_ANALYST' || activePersona.role === 'FI_CREDIT_APPROVER'
        ? state.covenantAlerts.filter((a) => a.partnerBankId === activePersona.partnerBankId)
        : state.covenantAlerts;
    const visibleRemarketing =
      activePersona.role === 'FI_LOAN_ANALYST' || activePersona.role === 'FI_CREDIT_APPROVER'
        ? state.remarketingCases.filter((r) => r.partnerBankId === activePersona.partnerBankId)
        : state.remarketingCases;

    return {
      visibleLoanFacilities,
      emcrDossiers: visibleEmcr,
      evProjections: state.evProjections,
      covenantAlerts: visibleAlerts,
      remarketingCases: visibleRemarketing,
      consentedPassports,
      consents: state.consents,
      publicListings: state.publicListings,
      publicLeads: state.publicLeads,
      grantConsent,
      revokeConsent,
      acknowledgeCovenantAlert,
      authorizeRemarketing,
      submitPublicLead,
    };
  }, [
    adapter,
    state,
    activePersona,
    referenceDateGc,
    grantConsent,
    revokeConsent,
    acknowledgeCovenantAlert,
    authorizeRemarketing,
    submitPublicLead,
  ]);

  const submitHourLog = useCallback(
    (input: Omit<Parameters<typeof adapter.submitHourLog>[1], 'actorId'> & { actorId?: string }) =>
      runMutation((curr) =>
        adapter.submitHourLog(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const contestOrSignHourLog = useCallback(
    (input: Omit<Parameters<typeof adapter.contestOrSignHourLog>[1], 'actorId'> & { actorId?: string }) =>
      runMutation((curr) =>
        adapter.contestOrSignHourLog(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const resolveHr01Dispute = useCallback(
    (input: Omit<Parameters<typeof adapter.resolveHr01Dispute>[1], 'checkerActorId'> & { checkerActorId?: string }) =>
      runMutation((curr) =>
        adapter.resolveHr01Dispute(curr, { ...input, checkerActorId: input.checkerActorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const submitClientPayment = useCallback(
    (input: Omit<Parameters<typeof adapter.submitClientPayment>[1], 'actorId'> & { actorId?: string }) =>
      runMutation((curr) =>
        adapter.submitClientPayment(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const reconcileYardLine = useCallback(
    (input: Omit<Parameters<typeof adapter.reconcileYardLine>[1], 'actorId'> & { actorId?: string }) =>
      runMutation((curr) =>
        adapter.reconcileYardLine(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const revokeDeviceSession = useCallback(
    (input: Omit<Parameters<typeof adapter.revokeAdminDeviceSession>[1], 'actorId'> & { actorId?: string }) =>
      runMutation((curr) =>
        adapter.revokeAdminDeviceSession(curr, { ...input, actorId: input.actorId ?? curr.activePersonaId })
      ),
    [adapter, runMutation]
  );

  const financeLedgerValue = useMemo(
    () => ({
      visibleContracts: adapter.getVisibleContractsForActor(state, activePersona.id),
      hourLogs: state.hourLogs,
      paymentSubmissions: state.paymentSubmissions,
      reconLines: state.reconLines,
      approvals: state.approvals,
      auditEvents: state.auditEvents,
      ledgerSummaries: state.ledgerSummaries,
      deviceSessions: state.deviceSessions,
      verificationPackets: state.verificationPackets,
      submitHourLog,
      contestOrSignHourLog,
      resolveHr01Dispute,
      submitClientPayment,
      reconcileYardLine,
      revokeDeviceSession,
    }),
    [
      adapter,
      state,
      activePersona.id,
      submitHourLog,
      contestOrSignHourLog,
      resolveHr01Dispute,
      submitClientPayment,
      reconcileYardLine,
      revokeDeviceSession,
    ]
  );

  return (
    <AuthPersonaContext.Provider value={authValue}>
      <FleetProjectContext.Provider value={fleetValue}>
        <CorridorTradeContext.Provider value={corridorValue}>
          <FinancingTelemetryContext.Provider value={financingValue}>
            <FinanceLedgerContext.Provider value={financeLedgerValue}>{children}</FinanceLedgerContext.Provider>
          </FinancingTelemetryContext.Provider>
        </CorridorTradeContext.Provider>
      </FleetProjectContext.Provider>
    </AuthPersonaContext.Provider>
  );
}
