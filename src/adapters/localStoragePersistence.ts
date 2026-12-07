import { createInitialAfttSeedState, DATA_MODE, SEED_VERSION } from '../data/anhamaSyntheticSeed';
import { assertMoneyValid } from '../domain/money';
import type { AfttWorkspaceState } from '../types';
import type { AfttPersistencePort, LoadedAfttPersistenceResult, StorageLike } from './types';

export const AFTT_STORAGE_KEY = 'aftt_os_track1_synthetic_state_v1';

const FORBIDDEN_AGRI_EXPORT_CLASSES = new Set([
  'TRACTOR',
  'COMBINE_HARVESTER',
  'AGRI_IMPLEMENT',
]);

const FORBIDDEN_AGRI_EXPORT_TOP_KEYS = [
  'agriSeasonalPlans',
  'agriExportLots',
  'exportTraceRecords',
  'exportTradeFinancePacks',
];

function createMemoryStorageFallback(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

export function resolveDefaultBrowserStorage(): StorageLike {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Fall through to in-memory storage when storage access is denied (e.g. strict sandbox)
  }
  return createMemoryStorageFallback();
}

function cloneState(state: AfttWorkspaceState): AfttWorkspaceState {
  return JSON.parse(JSON.stringify(state)) as AfttWorkspaceState;
}

/**
 * Validates persisted synthetic state integrity:
 * - Track 1 schema & DATA_MODE=SYNTHETIC_DEMO banner enforcement
 * - Bounded safe-integer Money validation on every persisted financial record
 * - 6-unit fleet & explicit 5-unit collateral pack check
 * - Strict exclusion of deferred agricultural / export extensions
 */
export function validateAfttWorkspaceState(candidate: unknown): string | null {
  if (!candidate || typeof candidate !== 'object') {
    return 'Persisted state is not a valid object.';
  }
  const s = candidate as Record<string, unknown>;
  if (s.schemaVersion !== 1 || s.seedVersion !== SEED_VERSION || s.dataMode !== DATA_MODE) {
    return 'Schema version, seed version, or DATA_MODE mismatch.';
  }
  if (typeof s.revision !== 'number' || !Number.isSafeInteger(s.revision) || s.revision < 1) {
    return 'Invalid revision counter.';
  }
  for (const forbiddenKey of FORBIDDEN_AGRI_EXPORT_TOP_KEYS) {
    if (forbiddenKey in s) {
      return `Track 1 scope lock violation: forbidden key "${forbiddenKey}" present.`;
    }
  }
  if (!Array.isArray(s.assets) || s.assets.length < 6) {
    return 'Persisted fleet must retain at least the 6 core assets.';
  }
  if (!Array.isArray(s.collateralPackAssetIds) || s.collateralPackAssetIds.length !== 5) {
    return 'Persisted collateralPackAssetIds must explicitly contain 5 asset IDs.';
  }
  const assetIds = new Set<string>();
  try {
    for (const asset of s.assets as Array<Record<string, unknown>>) {
      if (typeof asset.id !== 'string' || typeof asset.assetClass !== 'string') {
        return 'Malformed asset entry.';
      }
      if (FORBIDDEN_AGRI_EXPORT_CLASSES.has(asset.assetClass) || 'agriSpecs' in asset) {
        return `Track 1 scope lock violation: forbidden agricultural asset "${asset.id}".`;
      }
      assertMoneyValid(asset.landedCostEtb, 'ETB', { allowNegative: false, label: `asset.${asset.id}.landedCostEtb` });
      assetIds.add(asset.id);
    }
    for (const packId of s.collateralPackAssetIds as unknown[]) {
      if (typeof packId !== 'string' || !assetIds.has(packId)) {
        return `Collateral pack ID "${String(packId)}" missing from fleet assets.`;
      }
    }
    for (const shipment of (s.shipments as Array<Record<string, unknown>>) ?? []) {
      assertMoneyValid(shipment.fobUsd, 'USD', { allowNegative: false, label: `shipment.${String(shipment.id)}.fobUsd` });
      assertMoneyValid(shipment.customsDutiesAndClearingEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(shipment.computedLandedCostEtb, 'ETB', { allowNegative: false });
    }
    for (const loan of (s.loanFacilities as Array<Record<string, unknown>>) ?? []) {
      if (loan.lendingModel === 'DBE_AGRI_LEASE_LINE' || loan.lendingModel === 'VENDOR_INSTALLMENT_PILOT') {
        return `Track 1 scope lock violation: forbidden lendingModel "${String(loan.lendingModel)}".`;
      }
      assertMoneyValid(loan.assetPriceEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(loan.commissioningAndAuxCostsEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(loan.downPaymentEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(loan.financedPrincipalEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(loan.monthlyInstallmentEtb, 'ETB', { allowNegative: false });
    }
    for (const contract of (s.contracts as Array<Record<string, unknown>>) ?? []) {
      assertMoneyValid(contract.activeHourlyRateEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(contract.clientStandbyHourlyRateEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(contract.securityDepositEtb, 'ETB', { allowNegative: false });
    }
    for (const pay of (s.paymentSubmissions as Array<Record<string, unknown>>) ?? []) {
      assertMoneyValid(pay.amountEtb, 'ETB', { allowNegative: false });
    }
    for (const rec of (s.reconLines as Array<Record<string, unknown>>) ?? []) {
      assertMoneyValid(rec.recordedAmountEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(rec.bankStatementAmountEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(rec.varianceEtb, 'ETB', { allowNegative: true });
    }
    for (const led of (s.ledgerSummaries as Array<Record<string, unknown>>) ?? []) {
      assertMoneyValid(led.totalDebitEtb, 'ETB', { allowNegative: false });
      assertMoneyValid(led.totalCreditEtb, 'ETB', { allowNegative: false });
    }
  } catch (err) {
    return err instanceof Error ? err.message : 'Monetary integrity validation failed.';
  }

  return null;
}

export function createLocalStoragePersistence(
  storage: StorageLike = resolveDefaultBrowserStorage(),
  storageKey = AFTT_STORAGE_KEY
): AfttPersistencePort {
  return {
    storageKey,
    loadState(): LoadedAfttPersistenceResult {
      const raw = storage.getItem(storageKey);
      if (!raw) {
        const fresh = cloneState(createInitialAfttSeedState());
        storage.setItem(storageKey, JSON.stringify(fresh));
        return { state: fresh, source: 'seed', recoveredFromInvalidState: false };
      }

      try {
        const parsed = JSON.parse(raw) as unknown;
        const validationError = validateAfttWorkspaceState(parsed);
        if (validationError) {
          const fresh = cloneState(createInitialAfttSeedState());
          storage.setItem(storageKey, JSON.stringify(fresh));
          return {
            state: fresh,
            source: 'seed',
            recoveredFromInvalidState: true,
            warning: `Recovered resettable seed after invalid persisted payload: ${validationError}`,
          };
        }
        return {
          state: parsed as AfttWorkspaceState,
          source: 'storage',
          recoveredFromInvalidState: false,
        };
      } catch {
        const fresh = cloneState(createInitialAfttSeedState());
        storage.setItem(storageKey, JSON.stringify(fresh));
        return {
          state: fresh,
          source: 'seed',
          recoveredFromInvalidState: true,
          warning: 'Recovered resettable seed after malformed JSON payload in synthetic storage.',
        };
      }
    },

    saveState(nextState: AfttWorkspaceState): void {
      const validationError = validateAfttWorkspaceState(nextState);
      if (validationError) {
        throw new Error(`Refusing to persist invalid AFTT workspace state: ${validationError}`);
      }
      storage.setItem(storageKey, JSON.stringify(nextState));
    },

    resetState(): AfttWorkspaceState {
      storage.removeItem(storageKey);
      const fresh = cloneState(createInitialAfttSeedState());
      storage.setItem(storageKey, JSON.stringify(fresh));
      return fresh;
    },
  };
}
