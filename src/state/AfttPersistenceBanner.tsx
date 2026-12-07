import { useAuthPersona } from './AuthPersonaContext';

/**
 * Explicit Track 1 storage durability status banner.
 * Clearly distinguishes persistent browser localStorage mode from ephemeral memory fallback,
 * visibly disclosing when changes will not survive reload.
 */
export function AfttPersistenceBanner() {
  const { persistenceStatus, dataMode, resetDemoData } = useAuthPersona();

  if (!persistenceStatus.isPersistent) {
    return (
      <div
        role="alert"
        data-testid="aftt-persistence-banner"
        data-persistence-mode={persistenceStatus.mode}
        data-persistence-reason={persistenceStatus.reason}
        className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-400 bg-amber-950/90 px-3 py-1.5 text-xs font-semibold text-amber-100"
      >
        <span>
          DATA_MODE={dataMode} · {persistenceStatus.disclosureText}
        </span>
        <button
          type="button"
          onClick={resetDemoData}
          className="rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-50 hover:bg-amber-400/30"
        >
          Reset In-Memory Demo
        </button>
      </div>
    );
  }

  return (
    <div
      role="status"
      data-testid="aftt-persistence-banner"
      data-persistence-mode={persistenceStatus.mode}
      data-persistence-reason={persistenceStatus.reason}
      className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-emerald-700/40 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
    >
      <span>
        DATA_MODE={dataMode} · Browser localStorage demo persistence active (local device only; not production
        storage).
      </span>
      <button
        type="button"
        onClick={resetDemoData}
        className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-white/20"
      >
        Reset Demo Storage
      </button>
    </div>
  );
}
