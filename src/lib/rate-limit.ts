/**
 * Oddiy in-memory rate limiter (fixed-window).
 *
 * Tashqi bog'liqliksiz (Redis/Upstash shart emas) — bitta Node instansiyasi
 * doirasida ishlaydi. Serverless muhitda (bir nechta instansiya) bu faqat
 * "best-effort" himoya; jiddiy production yuklama uchun markazlashgan store
 * (masalan, Upstash Redis) tavsiya etiladi. Baseline sifatida bot-spam va
 * oddiy floodni to'sish uchun yetarli.
 *
 * Xotira sizib ketmasligi uchun eskirgan yozuvlar davriy tozalanadi.
 */

interface Bucket {
  /** Joriy oynadagi so'rovlar soni */
  count: number;
  /** Oyna tugash vaqti (epoch ms) */
  resetAt: number;
}

const store = new Map<string, Bucket>();

// Eskirgan bucket'larni har 5 daqiqada tozalaymiz (unbounded o'sishni oldini olish).
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = 0;

function cleanup(now: number): void {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) store.delete(key);
  }
}

export interface RateLimitOptions {
  /** Oynada ruxsat etilgan maksimal so'rovlar soni */
  limit: number;
  /** Oyna davomiyligi (ms) */
  windowMs: number;
}

export interface RateLimitResult {
  /** So'rovga ruxsat berildimi */
  success: boolean;
  /** Ruxsat etilgan limit */
  limit: number;
  /** Joriy oynada qolgan so'rovlar */
  remaining: number;
  /** Oyna tugaydigan vaqt (epoch ms) */
  resetAt: number;
  /** Qayta urinishgacha soniya (bloklanganda) */
  retryAfterSec: number;
}

/**
 * `key` (odatda IP) uchun rate limitni tekshiradi va hisoblagichni oshiradi.
 */
export function rateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();
  cleanup(now);

  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return {
      success: true,
      limit,
      remaining: limit - 1,
      resetAt,
      retryAfterSec: 0,
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, limit - existing.count);
  const success = existing.count <= limit;

  return {
    success,
    limit,
    remaining,
    resetAt: existing.resetAt,
    retryAfterSec: success ? 0 : Math.ceil((existing.resetAt - now) / 1000),
  };
}

/**
 * So'rovdan client IP'sini ajratib oladi.
 * Reverse-proxy (Vercel/Nginx) `x-forwarded-for` header'ini qo'yadi.
 */
export function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    // "client, proxy1, proxy2" — birinchisi real client
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}
