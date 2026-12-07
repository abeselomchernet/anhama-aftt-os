import DOMPurify from 'dompurify';

/**
 * Shared HTML & plain-text sanitization helpers backed by DOMPurify.
 */
export function sanitizeHtml(rawHtml: string): string {
  return DOMPurify.sanitize(String(rawHtml ?? ''), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
  });
}

export function sanitizePlainText(raw: string): string {
  return DOMPurify.sanitize(String(raw ?? ''), {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
}

/**
 * Neutralizes spreadsheet formula/DDE injection payloads (`=`, `+`, `-`, `@`, `\t`, `\r`)
 * even when preceded by ASCII whitespace, per Blueprint v3.3 Gate 6 & OWASP CSV Injection guidance.
 */
const FORMULA_TRIGGER_RE = /^[\t\r ]*[=+\-@\t\r]/;

export function neutralizeCsvFormulaCell(raw: string): string {
  const str = String(raw ?? '');
  if (!str) {
    return '';
  }
  // Signed pure numeric literals like "-1250.50" remain safe, whereas expressions like
  // "-2+3", "-SUM(A1)", "+1+cmd", "=CMD(...)", "@SUM(...)", "\t=..." are neutralized.
  const trimmed = str.trim();
  if (/^-[0-9]+(\.[0-9]+)?$/.test(trimmed) && str === trimmed) {
    return str;
  }
  if (FORMULA_TRIGGER_RE.test(str) || str.startsWith('\t') || str.startsWith('\r')) {
    return `'${str}`;
  }
  return str;
}

export function escapeCsvCell(raw: string): string {
  const safeValue = neutralizeCsvFormulaCell(raw);
  if (/[",\r\n]/.test(safeValue)) {
    return `"${safeValue.replace(/"/g, '""')}"`;
  }
  return safeValue;
}
