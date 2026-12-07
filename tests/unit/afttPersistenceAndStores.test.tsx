import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  AFTT_STORAGE_KEY,
  createLocalStoragePersistence,
  detectBrowserLocalStorage,
  EPHEMERAL_STORAGE_DISCLOSURE,
  mockSyntheticAdapter,
  validateAfttWorkspaceState,
  type StorageLike,
} from '../../src/adapters';
import {
  COLLATERAL_PACK_ASSET_IDS,
  createInitialAfttSeedState,
  DATA_MODE,
} from '../../src/data/anhamaSyntheticSeed';
import { makeEtb } from '../../src/domain/money';
import {
  AfttPersistenceBanner,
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

function cloneSeedMutable(): Record<string, unknown> {
  return JSON.parse(JSON.stringify(createInitialAfttSeedState())) as Record<string, unknown>;
}

describe('AFTT-OS WP-02.1A strict persisted-state validation', () => {
  it('accepts valid WP-02 seed data including legitimate import/export specialist & supplier fields', () => {
    const valid = createInitialAfttSeedState();
    expect(validateAfttWorkspaceState(valid)).toBeNull();
    expect(valid.personas.some((p) => p.role === 'IMPORT_EXPORT_SPECIALIST')).toBe(true);
    expect(valid.permits.some((p) => p.permitCategory === 'IMPORT_EXPORT_LICENSE')).toBe(true);

    const storage = createStubStorage();
    storage.setItem(AFTT_STORAGE_KEY, JSON.stringify(valid));
    const persistence = createLocalStoragePersistence(storage);
    const loaded = persistence.loadState();
    expect(loaded.source).toBe('storage');
    expect(loaded.recoveredFromInvalidState).toBe(false);
  });

  it('rejects duplicate asset IDs, seven assets, and fewer than six assets', () => {
    const dupAssets = cloneSeedMutable();
    const assetsArr = dupAssets.assets as Array<Record<string, unknown>>;
    assetsArr[5] = { ...assetsArr[0], inCollateralPack: false };
    expect(validateAfttWorkspaceState(dupAssets)).toMatch(/Duplicate identifier/i);

    const sevenAssets = cloneSeedMutable();
    const sevenArr = sevenAssets.assets as Array<Record<string, unknown>>;
    sevenArr.push({
      ...sevenArr[1],
      id: 'AST-EXTRA-07',
      assetCode: 'ANH-EXTRA-07',
      serialOrVin: 'SYN-EXTRA-07',
      inCollateralPack: false,
    });
    expect(validateAfttWorkspaceState(sevenAssets)).toMatch(/exactly 6 entries/i);

    const fiveAssets = cloneSeedMutable();
    const fiveArr = fiveAssets.assets as Array<Record<string, unknown>>;
    fiveArr.pop();
    expect(validateAfttWorkspaceState(fiveAssets)).toMatch(/exactly 6 entries/i);
  });

  it('rejects duplicate collateral IDs, six collateral references, missing collateral references, and invalid 6th-unit collateral flag', () => {
    const dupCollateral = cloneSeedMutable();
    dupCollateral.collateralPackAssetIds = [
      'AST-HIT-330-01',
      'AST-HIT-330-01',
      'AST-DOZ-D65-03',
      'AST-EVL-120-04',
      'AST-EVL-120-05',
    ];
    expect(validateAfttWorkspaceState(dupCollateral)).toMatch(/Duplicate identifier/i);

    const sixCollateral = cloneSeedMutable();
    sixCollateral.collateralPackAssetIds = [...COLLATERAL_PACK_ASSET_IDS, 'AST-HIT-330-02'];
    expect(validateAfttWorkspaceState(sixCollateral)).toMatch(/exactly 5 entries/i);

    const missingCollateral = cloneSeedMutable();
    missingCollateral.collateralPackAssetIds = [
      'AST-HIT-330-01',
      'AST-DOZ-D65-03',
      'AST-EVL-120-04',
      'AST-EVL-120-05',
      'AST-DOES-NOT-EXIST',
    ];
    expect(validateAfttWorkspaceState(missingCollateral)).toMatch(/does not reference an existing asset/i);

    const sixthInPackFlag = cloneSeedMutable();
    const sixthAsset = (sixthInPackFlag.assets as Array<Record<string, unknown>>).find(
      (a) => a.id === 'AST-HIT-330-02'
    )!;
    sixthAsset.inCollateralPack = true;
    expect(validateAfttWorkspaceState(sixthInPackFlag)).toMatch(/inCollateralPack=false/i);

    const firstOutFlag = cloneSeedMutable();
    const firstAsset = (firstOutFlag.assets as Array<Record<string, unknown>>).find(
      (a) => a.id === 'AST-HIT-330-01'
    )!;
    firstAsset.inCollateralPack = false;
    expect(validateAfttWorkspaceState(firstOutFlag)).toMatch(/inCollateralPack=true/i);
  });

  it('recursively rejects nested agricultural/export properties and forbidden enum identifiers', () => {
    const nestedAgriSpecs = cloneSeedMutable();
    ((nestedAgriSpecs.assets as Array<Record<string, unknown>>)[0] as Record<string, unknown>).agriSpecs = {
      engineHp: 110,
    };
    expect(validateAfttWorkspaceState(nestedAgriSpecs)).toMatch(/Track 1 scope lock violation/i);

    const deeplyNestedExportPack = cloneSeedMutable();
    ((deeplyNestedExportPack.shipments as Array<Record<string, unknown>>)[0] as Record<string, unknown>).nestedAudit = {
      metadata: {
        kind: 'ExportTradeFinancePack',
      },
    };
    expect(validateAfttWorkspaceState(deeplyNestedExportPack)).toMatch(/Track 1 scope lock violation/i);

    const deeplyNestedPlan = cloneSeedMutable();
    ((deeplyNestedPlan.loanFacilities as Array<Record<string, unknown>>)[0] as Record<string, unknown>).metadata = {
      repayment: {
        model: 'AgriSeasonalRepaymentPlan',
      },
    };
    expect(validateAfttWorkspaceState(deeplyNestedPlan)).toMatch(/Track 1 scope lock violation/i);

    const deeplyNestedExportLot = cloneSeedMutable();
    ((deeplyNestedExportLot.publicLeads as Array<Record<string, unknown>>)[0] as Record<string, unknown>).nested = {
      tags: ['EXPORT_BUYER_RFQ'],
    };
    expect(validateAfttWorkspaceState(deeplyNestedExportLot)).toMatch(/Track 1 scope lock violation/i);

    const nestedAgriClass = cloneSeedMutable();
    ((nestedAgriClass.assets as Array<Record<string, unknown>>)[1] as Record<string, unknown>).assetClass =
      'COMBINE_HARVESTER';
    expect(validateAfttWorkspaceState(nestedAgriClass)).toMatch(/Track 1 scope lock violation/i);

    const nestedTractor = cloneSeedMutable();
    ((nestedTractor.assets as Array<Record<string, unknown>>)[1] as Record<string, unknown>).assetClass = 'TRACTOR';
    expect(validateAfttWorkspaceState(nestedTractor)).toMatch(/Track 1 scope lock violation/i);

    const nestedImplement = cloneSeedMutable();
    ((nestedImplement.assets as Array<Record<string, unknown>>)[1] as Record<string, unknown>).assetClass =
      'AGRI_IMPLEMENT';
    expect(validateAfttWorkspaceState(nestedImplement)).toMatch(/Track 1 scope lock violation/i);

    const nestedAgriLotObj = cloneSeedMutable();
    ((nestedAgriLotObj.contracts as Array<Record<string, unknown>>)[0] as Record<string, unknown>).extra = {
      lot: { type: 'AgriExportLot' },
    };
    expect(validateAfttWorkspaceState(nestedAgriLotObj)).toMatch(/Track 1 scope lock violation/i);
  });

  it('rejects invalid domain enum values across core records', () => {
    const badPortal = cloneSeedMutable();
    badPortal.activePortal = 'export-portal';
    expect(validateAfttWorkspaceState(badPortal)).toMatch(/Invalid enum value/i);

    const badAssetClass = cloneSeedMutable();
    ((badAssetClass.assets as Array<Record<string, unknown>>)[0] as Record<string, unknown>).assetClass =
      'SUBMARINE_TUG';
    expect(validateAfttWorkspaceState(badAssetClass)).toMatch(/Invalid enum value/i);

    const badLoanModel = cloneSeedMutable();
    ((badLoanModel.loanFacilities as Array<Record<string, unknown>>)[0] as Record<string, unknown>).lendingModel =
      'UNLICENSED_SHADOW_BANK';
    expect(validateAfttWorkspaceState(badLoanModel)).toMatch(/Invalid enum value/i);

    const badTaxMode = cloneSeedMutable();
    ((badTaxMode.ledgerSummaries as Array<Record<string, unknown>>)[0] as Record<string, unknown>).taxMode =
      'LIVE_FISCAL';
    expect(validateAfttWorkspaceState(badTaxMode)).toMatch(/NON_FISCAL_DRAFT_ONLY/i);
  });

  it('rejects missing, malformed, or unexpected collections and recovers storage cleanly', () => {
    const missingContracts = cloneSeedMutable();
    delete missingContracts.contracts;
    expect(validateAfttWorkspaceState(missingContracts)).toMatch(/Missing required top-level property/i);

    const nullLoans = cloneSeedMutable();
    nullLoans.loanFacilities = null;
    expect(validateAfttWorkspaceState(nullLoans)).toMatch(/must be an array/i);

    const objectPersonas = cloneSeedMutable();
    objectPersonas.personas = { bad: true };
    expect(validateAfttWorkspaceState(objectPersonas)).toMatch(/must be an array/i);

    const malformedAssetItem = cloneSeedMutable();
    (malformedAssetItem.assets as unknown[])[2] = null;
    expect(validateAfttWorkspaceState(malformedAssetItem)).toMatch(/must be a plain object/i);

    const extraTopLevel = cloneSeedMutable();
    extraTopLevel.unexpectedShadowCache = [];
    expect(validateAfttWorkspaceState(extraTopLevel)).toMatch(/Unexpected top-level property/i);

    // Persistence load recovers cleanly from malformed storage and saveState blocks corruption
    const storage = createStubStorage();
    storage.setItem(AFTT_STORAGE_KEY, JSON.stringify(nullLoans));
    const persistence = createLocalStoragePersistence(storage);
    const recovered = persistence.loadState();
    expect(recovered.recoveredFromInvalidState).toBe(true);
    expect(recovered.source).toBe('seed');
    expect(() => persistence.saveState(nullLoans as never)).toThrow(/Refusing to persist invalid/i);
  });
});

describe('AFTT-OS WP-02.1B explicit demo storage durability & disclosure', () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  afterEach(() => {
    if (originalDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalDescriptor);
    }
  });

  function PersistenceTestHarness() {
    const auth = useAuthPersona();
    return (
      <div>
        <AfttPersistenceBanner />
        <div data-testid="active-persona">{auth.activePersona.id}</div>
        <div data-testid="active-locale">{auth.activeLocale}</div>
        <div data-testid="persistence-mode">{auth.persistenceStatus.mode}</div>
        <div data-testid="persistence-feedback">{auth.lastFeedback ?? ''}</div>
        <button
          type="button"
          onClick={() => {
            auth.switchPersona('PERSONA-02-IMP');
            auth.setActiveLocale('am');
          }}
        >
          Mutate Demo
        </button>
      </div>
    );
  }

  it('detects available browser localStorage and supports reload and reset in persistent mode', () => {
    const detected = detectBrowserLocalStorage();
    expect(detected.available).toBe(true);
    expect(detected.reason).toBe('NONE');

    const firstPersistence = createLocalStoragePersistence();
    expect(firstPersistence.getStatus()).toMatchObject({
      mode: 'LOCAL_STORAGE_PERSISTENT',
      isPersistent: true,
      reason: 'NONE',
      disclosureText: null,
    });

    const firstRender = render(
      <AfttProviders persistence={firstPersistence} adapter={mockSyntheticAdapter}>
        <PersistenceTestHarness />
      </AfttProviders>
    );

    expect(screen.getByTestId('persistence-mode').textContent).toBe('LOCAL_STORAGE_PERSISTENT');
    expect(screen.getByRole('status').textContent).toContain('localStorage demo persistence active');
    expect(screen.queryByRole('alert')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Mutate Demo' }));
    expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-02-IMP');
    expect(screen.getByTestId('active-locale').textContent).toBe('am');
    expect(screen.queryByText(EPHEMERAL_STORAGE_DISCLOSURE)).toBeNull();

    // Simulated reload reads persistent state back from localStorage
    firstRender.unmount();
    const reloadPersistence = createLocalStoragePersistence();
    render(
      <AfttProviders persistence={reloadPersistence} adapter={mockSyntheticAdapter}>
        <PersistenceTestHarness />
      </AfttProviders>
    );
    expect(screen.getByTestId('persistence-mode').textContent).toBe('LOCAL_STORAGE_PERSISTENT');
    expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-02-IMP');
    expect(screen.getByTestId('active-locale').textContent).toBe('am');

    // Reset works cleanly in persistent mode and persists the reset baseline
    fireEvent.click(screen.getByRole('button', { name: /Reset Demo Storage/i }));
    expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-01-CEO');
    expect(screen.getByTestId('active-locale').textContent).toBe('en');
    expect(screen.getByTestId('persistence-feedback').textContent).toContain('localStorage');
  });

  it('explicitly detects unavailable localStorage, discloses temporary mode in UI, allows edits, and resets without claiming durability', () => {
    try {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('Storage disabled in sandboxed iframe', 'SecurityError');
        },
      });

      const detected = detectBrowserLocalStorage();
      expect(detected.available).toBe(false);
      expect(detected.reason).toBe('STORAGE_UNAVAILABLE');

      const persistence = createLocalStoragePersistence();
      expect(persistence.getStatus()).toMatchObject({
        mode: 'EPHEMERAL_MEMORY_FALLBACK',
        isPersistent: false,
        reason: 'STORAGE_UNAVAILABLE',
        disclosureText: EPHEMERAL_STORAGE_DISCLOSURE,
      });

      const firstRender = render(
        <AfttProviders persistence={persistence} adapter={mockSyntheticAdapter}>
          <PersistenceTestHarness />
        </AfttProviders>
      );

      const alertBanner = screen.getByRole('alert');
      expect(alertBanner.textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);
      expect(screen.getByTestId('persistence-mode').textContent).toBe('EPHEMERAL_MEMORY_FALLBACK');

      // User can still interact with synthetic demo data in ephemeral mode
      fireEvent.click(screen.getByRole('button', { name: 'Mutate Demo' }));
      expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-02-IMP');
      expect(screen.getByTestId('active-locale').textContent).toBe('am');
      // Feedback/UI never claims memory-only changes are durably saved
      expect(screen.getByTestId('persistence-feedback').textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);

      // Reset works cleanly in ephemeral memory mode while preserving the disclosure banner
      fireEvent.click(screen.getByRole('button', { name: /Reset In-Memory Demo/i }));
      expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-01-CEO');
      expect(screen.getByTestId('active-locale').textContent).toBe('en');
      expect(screen.getByRole('alert').textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);
      expect(screen.getByTestId('persistence-feedback').textContent).toContain('memory only');
      expect(screen.getByTestId('persistence-feedback').textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);

      // Re-mounting simulates page reload when localStorage is unavailable -> changes never survived
      firstRender.unmount();
      render(
        <AfttProviders persistence={createLocalStoragePersistence()} adapter={mockSyntheticAdapter}>
          <PersistenceTestHarness />
        </AfttProviders>
      );
      expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-01-CEO');
      expect(screen.getByRole('alert').textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(globalThis, 'localStorage', originalDescriptor);
      }
    }
  });

  it('downgrades cleanly to ephemeral fallback on storage read failures with visible disclosure', () => {
    const readFailStorage: StorageLike = {
      getItem: () => {
        throw new Error('Synthetic disk I/O read failure');
      },
      setItem: () => {},
      removeItem: () => {},
    };

    const persistence = createLocalStoragePersistence(readFailStorage);
    const loaded = persistence.loadState();
    expect(loaded.status).toMatchObject({
      mode: 'EPHEMERAL_MEMORY_FALLBACK',
      isPersistent: false,
      reason: 'STORAGE_READ_FAILED',
      disclosureText: EPHEMERAL_STORAGE_DISCLOSURE,
    });
    expect(loaded.warning).toContain(EPHEMERAL_STORAGE_DISCLOSURE);

    render(
      <AfttProviders persistence={createLocalStoragePersistence(readFailStorage)} adapter={mockSyntheticAdapter}>
        <PersistenceTestHarness />
      </AfttProviders>
    );
    expect(screen.getByRole('alert').textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);
    fireEvent.click(screen.getByRole('button', { name: 'Mutate Demo' }));
    expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-02-IMP');
  });

  it('downgrades live on storage write failure (e.g. QuotaExceededError) and discloses temporary state without crashing edits', () => {
    const map = new Map<string, string>();
    let failWrites = false;
    const quotaStorage: StorageLike = {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => {
        if (failWrites) {
          throw new DOMException('QuotaExceededError', 'QuotaExceededError');
        }
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    };

    const persistence = createLocalStoragePersistence(quotaStorage);
    render(
      <AfttProviders persistence={persistence} adapter={mockSyntheticAdapter}>
        <PersistenceTestHarness />
      </AfttProviders>
    );

    // Initially persistent
    expect(screen.getByTestId('persistence-mode').textContent).toBe('LOCAL_STORAGE_PERSISTENT');
    expect(screen.queryByRole('alert')).toBeNull();

    // Trigger write failure mid-session during user mutation
    failWrites = true;
    fireEvent.click(screen.getByRole('button', { name: 'Mutate Demo' }));

    expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-02-IMP');
    expect(screen.getByTestId('active-locale').textContent).toBe('am');
    expect(screen.getByTestId('persistence-mode').textContent).toBe('EPHEMERAL_MEMORY_FALLBACK');
    expect(screen.getByRole('alert').textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);
    expect(screen.getByRole('alert').getAttribute('data-persistence-reason')).toBe('STORAGE_WRITE_FAILED');
    expect(screen.getByTestId('persistence-feedback').textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);

    // Reset still functions even when storage writes remain failing
    fireEvent.click(screen.getByRole('button', { name: /Reset In-Memory Demo/i }));
    expect(screen.getByTestId('active-persona').textContent).toBe('PERSONA-01-CEO');
    expect(screen.getByRole('alert').textContent).toContain(EPHEMERAL_STORAGE_DISCLOSURE);
  });
});
