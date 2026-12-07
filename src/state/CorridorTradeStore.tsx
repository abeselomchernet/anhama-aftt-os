import { createContext, useContext } from 'react';
import type {
  AdapterMutationResult,
  RegisterShipmentAssetsInput,
  VerifyCustomsDocInput,
} from '../adapters';
import type { ImportShipment, ShipmentAuditEvent } from '../types';

/**
 * Track 1 Scope Lock:
 * Import corridor workflows only (South Korea / UAE -> Djibouti -> Modjo -> Gerji Yard).
 * Export lots and trade-finance packs remain excluded from Track 1.
 */
export interface CorridorTradeStoreValue {
  readonly shipments: readonly ImportShipment[];
  readonly shipmentAudits: readonly ShipmentAuditEvent[];
  readonly verifyCustomsDoc: (
    input: Omit<VerifyCustomsDocInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
  readonly registerShipmentToFleet: (
    input: Omit<RegisterShipmentAssetsInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
}

export const CorridorTradeContext = createContext<CorridorTradeStoreValue | null>(null);

export function useCorridorTrade(): CorridorTradeStoreValue {
  const ctx = useContext(CorridorTradeContext);
  if (!ctx) {
    throw new Error('useCorridorTrade must be used within AfttProviders.');
  }
  return ctx;
}
