import fs from 'node:fs';
import path from 'node:path';
import { renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { createLocalStoragePersistence, mockSyntheticAdapter, type StorageLike } from '../../src/adapters';
import {
  AFTT_CLIENT_CONTROL_NOTICE,
  AFTT_PERSONA_SWITCHER_NOTICE,
  AFTT_TRACK1_DATA_MODE,
  assertTrack1PortalBoundary,
} from '../../src/security/runtimeBoundary';
import { AfttProviders, useAuthPersona } from '../../src/state';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');

const TRACK1_SCAN_DIRS = [
  'src/types',
  'src/domain',
  'src/adapters',
  'src/security',
  'src/state',
  'src/portals',
  'src/features',
];

const TRACK1_SINGLE_FILES = ['src/data/anhamaSyntheticSeed.ts'];

const FORBIDDEN_IMPORT_FRAGMENTS = [
  '@supabase',
  'lib/supabase',
  'services/supabase',
  'productionApiClient',
  'realtimeSyncClient',
  'telebirrGatewayService',
  'arifpayGatewayService',
  'smsNotificationService',
  'PrmsContext',
  'OAuthConsentPage',
  '/server',
  'services/mcp',
  '/backend',
  'node:sqlite',
  "'express'",
  '"express"',
];

const FORBIDDEN_RUNTIME_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'browser fetch() call', regex: /\bfetch\s*\(/ },
  { label: 'WebSocket connection', regex: /\bnew\s+WebSocket\s*\(/ },
  { label: 'EventSource connection', regex: /\bnew\s+EventSource\s*\(/ },
  { label: 'XMLHttpRequest', regex: /\bnew\s+XMLHttpRequest\s*\(/ },
  { label: 'navigator.sendBeacon', regex: /\bsendBeacon\s*\(/ },
  { label: 'IndexedDB access', regex: /\bindexedDB\b/ },
  { label: 'ArifPay gateway host', regex: /arifpay\.org/i },
  { label: 'Legacy hardcoded Supabase project ref', regex: /vzjojdnttsfdwynumxtv/ },
];

function collectTrack1SourceFiles(): string[] {
  const files: string[] = [];

  for (const relFile of TRACK1_SINGLE_FILES) {
    const abs = path.join(REPO_ROOT, relFile);
    if (fs.existsSync(abs)) files.push(abs);
  }

  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx)$/.test(entry.name)) {
        files.push(full);
      }
    }
  };

  for (const relDir of TRACK1_SCAN_DIRS) {
    walk(path.join(REPO_ROOT, relDir));
  }
  return files;
}

function extractImportSpecifiers(source: string): string[] {
  const specifiers: string[] = [];
  const sideEffectImportRe = /^\s*import\s+['"]([^'"]+)['"]/gm;
  const fromImportRe = /^\s*(?:import|export)\b[^;'"]*\bfrom\s+['"]([^'"]+)['"]/gm;
  const dynamicImportRe = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/gm;
  for (const re of [sideEffectImportRe, fromImportRe, dynamicImportRe]) {
    let match: RegExpExecArray | null = re.exec(source);
    while (match) {
      specifiers.push(match[1]);
      match = re.exec(source);
    }
  }
  return specifiers;
}

function createMemoryStorage(): StorageLike {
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

describe('AFTT-OS WP-02.1C Track 1 vs. Track 2 & legacy quarantine enforcement', () => {
  it('blocks imports from quarantined Express, SQLite, MCP, Supabase, gateway, and legacy UI modules across Track 1 files', () => {
    const files = collectTrack1SourceFiles();
    expect(files.length).toBeGreaterThan(15);

    const violations: string[] = [];
    for (const file of files) {
      const rel = path.relative(REPO_ROOT, file).replace(/\\/g, '/');
      const content = fs.readFileSync(file, 'utf8');
      const specifiers = extractImportSpecifiers(content);

      for (const spec of specifiers) {
        const normalizedSpec = spec.replace(/\\/g, '/');
        for (const forbidden of FORBIDDEN_IMPORT_FRAGMENTS) {
          if (normalizedSpec.includes(forbidden)) {
            violations.push(`${rel} imports forbidden module "${spec}" (matched "${forbidden}")`);
          }
        }
      }

      for (const rule of FORBIDDEN_RUNTIME_PATTERNS) {
        if (rule.regex.test(content)) {
          violations.push(`${rel} matches forbidden runtime pattern: ${rule.label}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('preserves quarantined legacy regression infrastructure on disk without premature deletion', () => {
    const preservedLegacyFiles = [
      'server.ts',
      'server/officeStore.ts',
      'services/mcp/src/index.ts',
      'supabase/config.toml',
      'src/App.tsx',
      'src/context/PrmsContext.tsx',
      'src/lib/supabase.ts',
      'src/services/productionApiClient.ts',
      'backend/manage.py',
    ];
    for (const rel of preservedLegacyFiles) {
      expect(fs.existsSync(path.join(REPO_ROOT, rel)), `Expected quarantined legacy file to remain: ${rel}`).toBe(
        true
      );
    }
  });

  it('enforces runtime Track 1 boundary fail-closed and exposes client-side control disclaimer despite leftover training/prod env flags', () => {
    const verified = assertTrack1PortalBoundary(mockSyntheticAdapter);
    expect(verified).toMatchObject({
      adapterKind: 'MOCK_SYNTHETIC',
      dataMode: AFTT_TRACK1_DATA_MODE,
      personaSwitcherNotice: AFTT_PERSONA_SWITCHER_NOTICE,
      clientControlNotice: AFTT_CLIENT_CONTROL_NOTICE,
      networkIntegrationsDisabled: true,
    });

    expect(() =>
      assertTrack1PortalBoundary({
        ...mockSyntheticAdapter,
        adapterKind: 'PRODUCTION_REST_API' as never,
      })
    ).toThrow(/Track 1 quarantine violation/i);

    expect(() =>
      assertTrack1PortalBoundary({
        ...mockSyntheticAdapter,
        dataMode: 'PRODUCTION' as never,
      })
    ).toThrow(/Track 1 quarantine violation/i);

    // Even if residual legacy env keys exist in localStorage, Track 1 AfttProviders ignores them cleanly
    window.localStorage.setItem('adprms_env_vite_app_mode', 'production');
    window.localStorage.setItem('adprms_env_vite_enable_training_supabase_sync', 'true');
    window.localStorage.setItem('adprms_env_vite_api_base_url', 'https://api.example.invalid');

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AfttProviders, {
        persistence: createLocalStoragePersistence(createMemoryStorage()),
        adapter: mockSyntheticAdapter,
        children,
      });

    const { result } = renderHook(() => useAuthPersona(), { wrapper });
    expect(result.current.dataMode).toBe('SYNTHETIC_DEMO');
    expect(result.current.personaSwitcherBanner).toBe('DEMO ROLE SWITCHER — NOT AUTHENTICATION');
    expect(result.current.clientControlNotice).toContain(
      'CLIENT-SIDE RBAC AND MAKER-CHECKER ARE DEMONSTRATION CONTROLS ONLY'
    );

    expect(() =>
      renderHook(() => useAuthPersona(), {
        wrapper: ({ children }: { children: ReactNode }) =>
          createElement(AfttProviders, {
            persistence: createLocalStoragePersistence(createMemoryStorage()),
            adapter: { ...mockSyntheticAdapter, adapterKind: 'PRODUCTION_REST_API' as never },
            children,
          }),
      })
    ).toThrow(/Track 1 quarantine violation/i);
  });

  it('documents Track 1 vs. Track 2 boundary and client-side control limitations in docs/TRACK1_TRACK2_RUNTIME_BOUNDARY.md', () => {
    const docPath = path.join(REPO_ROOT, 'docs/TRACK1_TRACK2_RUNTIME_BOUNDARY.md');
    expect(fs.existsSync(docPath)).toBe(true);
    const md = fs.readFileSync(docPath, 'utf8');
    expect(md).toContain('DATA_MODE=SYNTHETIC_DEMO');
    expect(md).toContain('MOCK_SYNTHETIC');
    expect(md).toContain('Django 5.1');
    expect(md).toContain('PostgreSQL 16');
    expect(md).toContain('DRAFT ADR-001 Option 1');
    expect(md).toContain('Client-side RBAC and Maker-Checker are demonstration controls, not production security enforcement.');
  });
});
