import { createContext, useContext } from 'react';
import type { AfttPersistenceStatus } from '../adapters';
import type { AfttAction, RbacDecision } from '../security/afttRbac';
import type { AfttPersonaProfile, DataMode, PortalSurface } from '../types';

export interface AuthPersonaContextValue {
  readonly dataMode: DataMode;
  readonly personaSwitcherBanner: 'DEMO ROLE SWITCHER — NOT AUTHENTICATION';
  readonly clientControlNotice: 'CLIENT-SIDE RBAC AND MAKER-CHECKER ARE DEMONSTRATION CONTROLS ONLY — NOT PRODUCTION SECURITY ENFORCEMENT.';
  readonly personas: readonly AfttPersonaProfile[];
  readonly activePersona: AfttPersonaProfile;
  readonly activePortal: PortalSurface;
  readonly activeLocale: 'en' | 'am' | 'om';
  readonly revision: number;
  readonly lastUpdatedIso: string;
  readonly persistenceSource: 'storage' | 'seed';
  readonly recoveredFromInvalidState: boolean;
  readonly persistenceStatus: AfttPersistenceStatus;
  readonly temporaryStorageDisclosure: string | null;
  readonly lastFeedback: string | null;
  readonly switchPersona: (personaId: string) => void;
  readonly setActivePortal: (portal: PortalSurface) => void;
  readonly setActiveLocale: (locale: 'en' | 'am' | 'om') => void;
  readonly resetDemoData: () => void;
  readonly canAccessSurface: (surface: PortalSurface) => boolean;
  readonly authorizeAction: (action: AfttAction) => RbacDecision;
}

export const AuthPersonaContext = createContext<AuthPersonaContextValue | null>(null);

export function useAuthPersona(): AuthPersonaContextValue {
  const ctx = useContext(AuthPersonaContext);
  if (!ctx) {
    throw new Error('useAuthPersona must be used within AfttProviders.');
  }
  return ctx;
}
