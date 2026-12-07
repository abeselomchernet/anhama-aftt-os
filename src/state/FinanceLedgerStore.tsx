import { createContext, useContext } from 'react';
import type {
  AdapterMutationResult,
  ContestOrSignHourLogInput,
  ReconcileLineInput,
  ResolveHr01DisputeInput,
  RevokeDeviceSessionInput,
  SubmitClientPaymentInput,
  SubmitHourLogInput,
} from '../adapters';
import type {
  AdminDeviceAndTokenSession,
  AssetTelemetryOrHourLog,
  AuditEventRecord,
  ClientPaymentSubmission,
  MakerCheckerApproval,
  RentalOrFinanceContract,
  SyntheticLedgerSummary,
  VerificationRoomPacket,
  YardReconciliationLine,
} from '../types';

export interface FinanceLedgerStoreValue {
  readonly visibleContracts: readonly RentalOrFinanceContract[];
  readonly hourLogs: readonly AssetTelemetryOrHourLog[];
  readonly paymentSubmissions: readonly ClientPaymentSubmission[];
  readonly reconLines: readonly YardReconciliationLine[];
  readonly approvals: readonly MakerCheckerApproval[];
  readonly auditEvents: readonly AuditEventRecord[];
  readonly ledgerSummaries: readonly SyntheticLedgerSummary[];
  readonly deviceSessions: readonly AdminDeviceAndTokenSession[];
  readonly verificationPackets: readonly VerificationRoomPacket[];
  readonly submitHourLog: (
    input: Omit<SubmitHourLogInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
  readonly contestOrSignHourLog: (
    input: Omit<ContestOrSignHourLogInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
  readonly resolveHr01Dispute: (
    input: Omit<ResolveHr01DisputeInput, 'checkerActorId'> & { checkerActorId?: string }
  ) => AdapterMutationResult;
  readonly submitClientPayment: (
    input: Omit<SubmitClientPaymentInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
  readonly reconcileYardLine: (
    input: Omit<ReconcileLineInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
  readonly revokeDeviceSession: (
    input: Omit<RevokeDeviceSessionInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
}

export const FinanceLedgerContext = createContext<FinanceLedgerStoreValue | null>(null);

export function useFinanceLedger(): FinanceLedgerStoreValue {
  const ctx = useContext(FinanceLedgerContext);
  if (!ctx) {
    throw new Error('useFinanceLedger must be used within AfttProviders.');
  }
  return ctx;
}
