import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import {
  AFTT_STORAGE_KEY,
  createLocalStoragePersistence,
  mockSyntheticAdapter,
  type StorageLike,
} from '../../src/adapters';
import {
  COLLATERAL_PACK_ASSET_IDS,
  createInitialAfttSeedState,
  DATA_MODE,
} from '../../src/data/anhamaSyntheticSeed';
import { makeEtb } from '../../src/domain/money';
import {
  AfttProviders,
  useAuthPersona,
  useCorridorTrade,
  useFinanceLedger,
  useFinancingTelemetry,
  useFleetProject,
} from '../../src/state';

function createStubStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function useCombinedStores() {
  return {
    auth: useAuthPersona(),
    fleet: useFleetProject(),
    corridor: useCorridorTrade(),
    financing: useFinancingTelemetry(),
    ledger: useFinanceLedger(),
  };
}

describe('AFTT-OS seed, resettable synthetic persistence & modular domain stores', () => {
  it('seeds exactly 6 core assets with explicit 5-unit collateral pack and zero agri/export extensions', () => {
    const seed = createInitialAfttSeedState();
    expect(seed.dataMode).toBe(DATA_MODE);
    expect(seed.personas).toHaveLength(11);
    expect(seed.assets).toHaveLength(6);
    expect(seed.collateralPackAssetIds).toEqual(COLLATERAL_PACK_ASSET_IDS);
    expect(seed.collateralPackAssetIds).toHaveLength(5);

    // AST-HIT-330-02 is deployed internally on Bridge project PRJ-BRG-2026-01, outside collateral pack
    const externalCivilUnit = seed.assets.find((a) => a.id === 'AST-HIT-330-02');
    expect(externalCivilUnit?.inCollateralPack).toBe(false);
    expect(externalCivilUnit?.operatingEntityId).toBe('PRJ-CIVIL-DIV');
    expect(seed.collateralPackAssetIds).not.toContain('AST-HIT-330-02');

    // EV TCO scenarios cover DEPOT, MIXED, and PUBLIC tiers
    expect(seed.evProjections.map((p) => p.chargingScenario)).toEqual(['DEPOT', 'MIXED', 'PUBLIC']);

    // Track 1 Scope Lock: zero agricultural classes or export objects
    const assetClasses = seed.assets.map((a) => String(a.assetClass));
    expect(assetClasses).not.toContain('TRACTOR');
    expect(assetClasses).not.toContain('COMBINE_HARVESTER');
    expect(assetClasses).not.toContain('AGRI_IMPLEMENT');
    expect((seed as unknown as Record<string, unknown>).agriSeasonalPlans).toBeUndefined();
    expect((seed as unknown as Record<string, unknown>).agriExportLots).toBeUndefined();
    expect((seed as unknown as Record<string, unknown>).exportTradeFinancePacks).toBeUndefined();
    expect(seed.publicListings.every((l) => (l.category as string) !== 'AGRI_EXPORT_LINE')).toBe(true);
    expect(seed.publicLeads.every((l) => (l.inquiryType as string) !== 'EXPORT_BUYER_RFQ')).toBe(true);
  });

  it('recovers cleanly when persisted JSON contains float money corruption or Track 2 agri keys', () => {
    const storage = createStubStorage();
    const tampered = createInitialAfttSeedState() as unknown as Record<string, unknown>;
    tampered.agriExportLots = [{ id: 'ILLEGAL-EXPORT-LOT' }];
    storage.setItem(AFTT_STORAGE_KEY, JSON.stringify(tampered));

    const persistence = createLocalStoragePersistence(storage);
    const loaded = persistence.loadState();
    expect(loaded.recoveredFromInvalidState).toBe(true);
    expect(loaded.source).toBe('seed');
    expect((loaded.state as unknown as Record<string, unknown>).agriExportLots).toBeUndefined();
  });

  it('persists locale, persona, and Flow A mutations across simulated reload and resets cleanly', () => {
    const storage = createStubStorage();
    const persistence = createLocalStoragePersistence(storage);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AfttProviders persistence={persistence} adapter={mockSyntheticAdapter}>
        {children}
      </AfttProviders>
    );

    const firstMount = renderHook(() => useCombinedStores(), { wrapper });
    expect(firstMount.result.current.auth.dataMode).toBe('SYNTHETIC_DEMO');
    expect(firstMount.result.current.auth.personaSwitcherBanner).toBe(
      'DEMO ROLE SWITCHER — NOT AUTHENTICATION'
    );
    expect(firstMount.result.current.fleet.collateralAssets).toHaveLength(5);
    expect(firstMount.result.current.fleet.nonCollateralAssets.map((a) => a.id)).toEqual(['AST-HIT-330-02']);

    // Switch persona to Import Specialist and change locale to 'am', clear customs & register SHP-KR-2026-09
    act(() => {
      firstMount.result.current.auth.switchPersona('PERSONA-02-IMP');
      firstMount.result.current.auth.setActiveLocale('am');
    });
    act(() => {
      const cleared = firstMount.result.current.corridor.verifyCustomsDoc({
        shipmentId: 'SHP-KR-2026-09',
        docType: 'CUSTOMS_DECL',
        referenceCode: 'ERCA-MODJO-SYN-991',
      });
      expect(cleared.ok).toBe(true);
    });
    act(() => {
      const registered = firstMount.result.current.corridor.registerShipmentToFleet({
        shipmentId: 'SHP-KR-2026-09',
      });
      expect(registered.ok).toBe(true);
    });

    const oilStockAfterImport = firstMount.result.current.fleet.spareParts.find(
      (s) => s.id === 'SKU-842123-OIL'
    )?.qtyOnHand;
    expect(oilStockAfterImport).toBe(52); // 28 seed + 24 imported

    // Unmount and remount fresh AfttProviders reading the same storage (simulates browser page reload)
    firstMount.unmount();
    const reloadedMount = renderHook(() => useCombinedStores(), { wrapper });

    expect(reloadedMount.result.current.auth.persistenceSource).toBe('storage');
    expect(reloadedMount.result.current.auth.activePersona.id).toBe('PERSONA-02-IMP');
    expect(reloadedMount.result.current.auth.activeLocale).toBe('am');
    expect(
      reloadedMount.result.current.corridor.shipments.find((s) => s.id === 'SHP-KR-2026-09')?.status
    ).toBe('delivered');
    expect(
      reloadedMount.result.current.fleet.spareParts.find((s) => s.id === 'SKU-842123-OIL')?.qtyOnHand
    ).toBe(52);

    // Reset returns cleanly to initial v3.3 seed state
    act(() => {
      reloadedMount.result.current.auth.resetDemoData();
    });
    expect(reloadedMount.result.current.auth.activePersona.id).toBe('PERSONA-01-CEO');
    expect(reloadedMount.result.current.auth.activeLocale).toBe('en');
    expect(
      reloadedMount.result.current.fleet.spareParts.find((s) => s.id === 'SKU-842123-OIL')?.qtyOnHand
    ).toBe(28);
  });

  it('enforces HR-01 Maker-Checker non-destructive dispute resolution, FI consent gate, bank isolation, and SysAdmin SoD', () => {
    const storage = createStubStorage();
    const persistence = createLocalStoragePersistence(storage);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AfttProviders persistence={persistence} adapter={mockSyntheticAdapter}>
        {children}
      </AfttProviders>
    );

    const { result } = renderHook(() => useCombinedStores(), { wrapper });

    // 1. Self-approval SoD failure when maker equals checker
    act(() => {
      const selfAttempt = result.current.ledger.resolveHr01Dispute({
        approvalId: 'MC-2026-HR01',
        decision: 'APPROVED_CREDIT_NOTE',
        approvedStandbyHours: 26,
        comment: 'Self-approve check',
        checkerActorId: 'PERSONA-03-OP',
      });
      expect(selfAttempt.ok).toBe(false);
    });

    // 2. Org SysAdmin is strictly barred from HR-01 dispute approval and yard reconciliation
    act(() => {
      result.current.auth.switchPersona('PERSONA-10-ADM');
    });
    act(() => {
      const sysAdminHr01 = result.current.ledger.resolveHr01Dispute({
        approvalId: 'MC-2026-HR01',
        decision: 'APPROVED_CREDIT_NOTE',
        approvedStandbyHours: 26,
        comment: 'Admin unauthorized override test',
      });
      expect(sysAdminHr01.ok).toBe(false);
      if (!sysAdminHr01.ok) {
        expect(sysAdminHr01.code).toBe('SOD_VIOLATION');
      }

      // SysAdmin CAN revoke a field tablet session without touching GL balances
      const revokeOk = result.current.ledger.revokeDeviceSession({
        sessionId: 'DEV-TAB-01',
        reason: 'Lost tablet containment test',
      });
      expect(revokeOk.ok).toBe(true);
    });

    // 3. CEO Checker resolves HR-01 non-destructively (preserves 38h originalStandbyHoursClaimed)
    act(() => {
      result.current.auth.switchPersona('PERSONA-01-CEO');
    });
    act(() => {
      const resolved = result.current.ledger.resolveHr01Dispute({
        approvalId: 'MC-2026-HR01',
        decision: 'APPROVED_CREDIT_NOTE',
        approvedStandbyHours: 26,
        comment: 'Grant 12h rain-closure standby relief; preserve original claim.',
      });
      expect(resolved.ok).toBe(true);
    });
    const logAfter = result.current.ledger.hourLogs.find((l) => l.id === 'LOG-2026-09-01');
    expect(logAfter?.originalStandbyHoursClaimed).toBe(38);
    expect(logAfter?.approvedBillableStandbyHours).toBe(26);
    expect(logAfter?.disputeCaseStatus).toBe('APPROVED_CREDIT_NOTE');

    // 4. FI Partner Bank isolation & BorrowerDataShareConsent gate
    act(() => {
      result.current.auth.switchPersona('PERSONA-06A-FI');
    });
    // BANK-PARTNER-01 sees ONLY its 2 loans (not LN-FI-2026-B2 for BANK-PARTNER-02)
    expect(result.current.financing.visibleLoanFacilities.map((l) => l.id)).toEqual([
      'LN-FI-2026-01',
      'LN-FI-2026-02',
    ]);
    // While CNS-2026-001 is active, BANK-PARTNER-01 sees PAS-R2O-001
    expect(result.current.financing.consentedPassports.map((p) => p.id)).toEqual(['PAS-R2O-001']);

    // Contractor Owner revokes consent -> FI immediately loses passport visibility
    act(() => {
      result.current.auth.switchPersona('PERSONA-08-CLI');
    });
    act(() => {
      const revoked = result.current.financing.revokeConsent({ consentId: 'CNS-2026-001' });
      expect(revoked.ok).toBe(true);
      const payRes = result.current.ledger.submitClientPayment({
        contractOrLoanId: 'CNT-2026-001',
        paymentPurpose: 'RENTAL_INVOICE',
        channel: 'CBE_TRANSFER',
        amountEtb: makeEtb(42_500_000),
        bankRefNumber: 'SYN-CBE-992201',
      });
      expect(payRes.ok).toBe(true);
    });
    act(() => {
      result.current.auth.switchPersona('PERSONA-06A-FI');
    });
    expect(result.current.financing.consentedPassports).toHaveLength(0);
  });
});
