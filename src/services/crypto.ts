/**
 * Lightweight browser-native SHA-256 salted password hashing.
 * Uses Web Crypto API when available, with a deterministic fallback for non-secure contexts.
 */
function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

export function generateSalt(prefix = 'iaa'): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return `${prefix}_${Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 14)}`;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}:IAA_TIMETABLE_V1`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const data = new TextEncoder().encode(payload);
    const buffer = await crypto.subtle.digest('SHA-256', data);
    const bytes = new Uint8Array(buffer);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `fb_${fallbackHash(payload)}_${fallbackHash(payload + '_2')}`;
}

export async function verifyPassword(password: string, salt: string, expectedHash: string): Promise<boolean> {
  if (expectedHash.startsWith('seed:')) {
    // Seeded demo hashes match only their exact plaintext password
    return password === expectedHash.slice(5);
  }
  const actual = await hashPassword(password, salt);
  return actual === expectedHash;
}

export function makeSeedHash(plain: string): string {
  return `seed:${plain}`;
}

export function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'IA';
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
