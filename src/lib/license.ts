// Deterministic, offline-verifiable license key engine for FeePing Pro (₹499 Lifetime)
// Format: FP-PRO-XXXX-YYYY (Base32 crockford-like alphabet without ambiguous 0/O/1/I)

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const SECRET_SALT = 0x5f3759df;

function fnv1aHash(str: string, seed = 0x811c9dc5): number {
  let hash = seed >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function encode4(num: number): string {
  let n = num >>> 0;
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    out = ALPHABET[n % ALPHABET.length] + out;
    n = Math.floor(n / ALPHABET.length);
  }
  return out;
}

function computeCheckBlock(payload4: string): string {
  const h1 = fnv1aHash(`FEEPING:${payload4}`, SECRET_SALT);
  const h2 = fnv1aHash(`${payload4}:PRO499`, h1 ^ 0x9e3779b9);
  return encode4(h1 ^ h2);
}

export function generateProKey(customerSeed: string): string {
  const cleanSeed = customerSeed.trim().toUpperCase() || `FOUNDER-${Date.now()}`;
  const payloadHash = fnv1aHash(cleanSeed, 0x13579bdf);
  const payload4 = encode4(payloadHash);
  const check4 = computeCheckBlock(payload4);
  return `FP-PRO-${payload4}-${check4}`;
}

export function verifyProKey(rawKey: string): boolean {
  const normalized = rawKey.trim().toUpperCase();
  const match = /^FP-PRO-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})$/.exec(
    normalized
  );
  if (!match) return false;
  const payload4 = match[1];
  const check4 = match[2];
  return computeCheckBlock(payload4) === check4;
}
