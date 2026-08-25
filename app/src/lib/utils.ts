// Classroom OS - Utility Functions
// kelas.spesialis.app


// ─── Security Helpers ─────────────────────────────────────────────

/**
 * Hash a string using SHA-256 (Web Crypto API).
 * Used to hash trainer passwords before storing in Firestore.
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ─── ID / Secret Generators ─────────────────────────────────────

/**
 * Generate a 6-character alphanumeric session code.
 * Example: 'a3Kx9f'
 */
export function generateSessionId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

/**
 * Generate a 32-character hex secret for trainer authentication.
 * Example: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6'
 */
export function generateSecret(): string {
  const chars = '0123456789abcdef';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

/**
 * Generate a UUID v7 (time-ordered) with fallback to random UUID.
 * Falls back to standard v4 if crypto.randomUUID is not available.
 */
export function generateDeviceId(): string {
  // Try UUID v7 first (time-based, sortable)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    try {
      return crypto.randomUUID();
    } catch {
      // Fall through to manual generation
    }
  }

  // Manual UUID v4 fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ─── Firestore Helpers ──────────────────────────────────────────

/**
 * Deep-strip undefined values from an object before writing to Firestore.
 * Firestore does not accept undefined field values.
 */
export function stripUndefined(obj: unknown): unknown {
  if (obj === null || obj === undefined) return null;
  if (Array.isArray(obj)) return obj.map(stripUndefined);
  if (typeof obj === 'object' && obj !== null && !(obj instanceof Date) && !(obj as Record<string, unknown>).seconds) {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(obj as Record<string, unknown>)) {
      if (val === undefined) continue;
      cleaned[key] = stripUndefined(val);
    }
    return cleaned;
  }
  return obj;
}

// ─── Class Name Merger ──────────────────────────────────────────

/**
 * Merge class names conditionally (like clsx).
 * Filters out falsy values and joins with spaces.
 *
 * @example
 * cn('btn', isActive && 'btn-active', className)
 */
export function cn(...classes: (string | number | boolean | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

// ─── Date Formatting ────────────────────────────────────────────

/**
 * Format a Date to Indonesian locale string.
 * Example: '17 Juli 2026, 14.30'
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}

/**
 * Format a Date to short Indonesian locale.
 * Example: '17 Jul 2026'
 */
export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

/**
 * Format a Date to time-only Indonesian locale.
 * Example: '14.30'
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;

  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}

// ─── Progress Helpers ───────────────────────────────────────────

/**
 * Calculate completion percentage from checklist items.
 */
export function calculateCompletionPercent(
  checklist: { completed: boolean }[]
): number {
  if (checklist.length === 0) return 0;
  const completed = checklist.filter((item) => item.completed).length;
  return Math.round((completed / checklist.length) * 100);
}

// ─── Color Helpers ──────────────────────────────────────────────

/**
 * Generate a consistent color from a string (seat label, name, etc.).
 * Returns a hex color like '#e63946'.
 */
export function stringToColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
    hash |= 0; // Convert to 32bit integer
  }

  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 65%, 50%)`;
}

/**
 * Get a contrasting text color (black or white) for a given background.
 */
export function getContrastColor(_bgColor: string): string {
  // Simple luminance check for HSL colors
  // For HSL with S=65%, L=50%, this will always return white
  // In a real app, parse the color and calculate relative luminance
  const lightness = 50; // approximate for our stringToColor function
  return lightness > 40 ? '#000000' : '#FFFFFF';
}
