import type { AfttDomainAdapter } from '../adapters/types';

export const AFTT_TRACK1_DATA_MODE = 'SYNTHETIC_DEMO' as const;
export const AFTT_TRACK1_ADAPTER_KIND = 'MOCK_SYNTHETIC' as const;
export const AFTT_PERSONA_SWITCHER_NOTICE = 'DEMO ROLE SWITCHER — NOT AUTHENTICATION' as const;
export const AFTT_CLIENT_CONTROL_NOTICE =
  'CLIENT-SIDE RBAC AND MAKER-CHECKER ARE DEMONSTRATION CONTROLS ONLY — NOT PRODUCTION SECURITY ENFORCEMENT.' as const;

/**
 * Legacy AD-PRMS modules and dormant Track 2 directories quarantined from
 * AFTT-OS Track 1 stores, adapters, security helpers, and portal shells.
 */
export const QUARANTINED_LEGACY_ENTRYPOINTS = [
  'server.ts',
  'server/officeStore.ts',
  'server/mcpRoutes.ts',
  'services/mcp/src/index.ts',
  'src/lib/supabase.ts',
  'src/services/productionApiClient.ts',
  'src/services/realtimeSyncClient.ts',
  'src/services/supabaseAuthService.ts',
  'src/services/supabaseDiagnosticsService.ts',
  'src/services/supabaseWorkspaceService.ts',
  'src/services/telebirrGatewayService.ts',
  'src/services/arifpayGatewayService.ts',
  'src/context/PrmsContext.tsx',
  'src/pages/OAuthConsentPage.tsx',
  'backend/',
] as const;

export interface Track1BoundaryVerification {
  readonly adapterKind: typeof AFTT_TRACK1_ADAPTER_KIND;
  readonly dataMode: typeof AFTT_TRACK1_DATA_MODE;
  readonly personaSwitcherNotice: typeof AFTT_PERSONA_SWITCHER_NOTICE;
  readonly clientControlNotice: typeof AFTT_CLIENT_CONTROL_NOTICE;
  readonly networkIntegrationsDisabled: true;
}

/**
 * Runtime fail-closed guard called at Track 1 provider initialization to ensure
 * AFTT-OS Track 1 state never boots against a live/production adapter or mode.
 */
export function assertTrack1PortalBoundary(adapter: AfttDomainAdapter): Track1BoundaryVerification {
  if (!adapter || adapter.adapterKind !== AFTT_TRACK1_ADAPTER_KIND) {
    throw new Error(
      `Track 1 quarantine violation: expected adapterKind="${AFTT_TRACK1_ADAPTER_KIND}", got "${String(
        (adapter as { adapterKind?: unknown } | undefined)?.adapterKind
      )}".`
    );
  }
  if (adapter.dataMode !== AFTT_TRACK1_DATA_MODE) {
    throw new Error(
      `Track 1 quarantine violation: expected dataMode="${AFTT_TRACK1_DATA_MODE}", got "${String(
        (adapter as { dataMode?: unknown } | undefined)?.dataMode
      )}".`
    );
  }
  return {
    adapterKind: AFTT_TRACK1_ADAPTER_KIND,
    dataMode: AFTT_TRACK1_DATA_MODE,
    personaSwitcherNotice: AFTT_PERSONA_SWITCHER_NOTICE,
    clientControlNotice: AFTT_CLIENT_CONTROL_NOTICE,
    networkIntegrationsDisabled: true,
  };
}
