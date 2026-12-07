import { createContext, useContext } from 'react';
import type { AdapterMutationResult, IssueSparePartsInput } from '../adapters';
import type {
  CivilConstructionProject,
  EquipmentOrVehicleAsset,
  PermitOrComplianceRecord,
  ServiceBookingRequest,
  SparePartSku,
} from '../types';

export interface FleetProjectStoreValue {
  readonly assets: readonly EquipmentOrVehicleAsset[];
  readonly collateralPackAssetIds: readonly [string, string, string, string, string];
  readonly collateralAssets: readonly EquipmentOrVehicleAsset[];
  readonly nonCollateralAssets: readonly EquipmentOrVehicleAsset[];
  readonly civilProjects: readonly CivilConstructionProject[];
  readonly spareParts: readonly SparePartSku[];
  readonly permits: readonly PermitOrComplianceRecord[];
  readonly serviceBookings: readonly ServiceBookingRequest[];
  readonly issueSpareParts: (
    input: Omit<IssueSparePartsInput, 'actorId'> & { actorId?: string }
  ) => AdapterMutationResult;
}

export const FleetProjectContext = createContext<FleetProjectStoreValue | null>(null);

export function useFleetProject(): FleetProjectStoreValue {
  const ctx = useContext(FleetProjectContext);
  if (!ctx) {
    throw new Error('useFleetProject must be used within AfttProviders.');
  }
  return ctx;
}
