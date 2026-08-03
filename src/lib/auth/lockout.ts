/**
 * Brute-force blokirovka mantig'i — toza (pure) funksiyalar.
 *
 * DB'dan ajratilgan, shuning uchun oson unit-test qilinadi.
 * `options.ts` (NextAuth authorize) shu yerdagi funksiyalarni ishlatadi.
 */

/** 5 marta noto'g'ri urinishdan so'ng blok */
export const MAX_FAILED_ATTEMPTS = 5;
/** Blok davomiyligi (daqiqa) */
export const LOCK_DURATION_MINUTES = 15;

/**
 * Akkaunt hozir bloklanganmi.
 */
export function isLocked(
  lockedUntil: Date | null | undefined,
  now: Date = new Date(),
): boolean {
  return !!lockedUntil && lockedUntil.getTime() > now.getTime();
}

/**
 * Blok tugashiga qancha daqiqa qolganini qaytaradi (yuqoriga yaxlitlangan).
 */
export function minutesUntilUnlock(
  lockedUntil: Date,
  now: Date = new Date(),
): number {
  return Math.max(0, Math.ceil((lockedUntil.getTime() - now.getTime()) / 60000));
}

export interface FailedLoginState {
  /** Yangilangan muvaffaqiyatsiz urinishlar soni */
  failedAttempts: number;
  /** Blok tugash vaqti (yoki null — bloklanmagan) */
  lockedUntil: Date | null;
  /** Shu urinishda blok qo'yildimi */
  shouldLock: boolean;
}

/**
 * Muvaffaqiyatsiz login urinishidan keyingi yangi holatni hisoblaydi.
 *
 * @param currentFailedAttempts - DB'dagi joriy hisoblagich
 * @param opts.maxAttempts - blokgacha ruxsat etilgan urinishlar (default 5)
 * @param opts.lockDurationMinutes - blok davomiyligi (default 15)
 * @param opts.now - hozirgi vaqt (test uchun in'ektsiya qilinadi)
 */
export function nextFailedLoginState(
  currentFailedAttempts: number,
  opts: {
    maxAttempts?: number;
    lockDurationMinutes?: number;
    now?: Date;
  } = {},
): FailedLoginState {
  const maxAttempts = opts.maxAttempts ?? MAX_FAILED_ATTEMPTS;
  const lockDurationMinutes = opts.lockDurationMinutes ?? LOCK_DURATION_MINUTES;
  const now = opts.now ?? new Date();

  const failedAttempts = currentFailedAttempts + 1;
  const shouldLock = failedAttempts >= maxAttempts;
  const lockedUntil = shouldLock
    ? new Date(now.getTime() + lockDurationMinutes * 60 * 1000)
    : null;

  return { failedAttempts, lockedUntil, shouldLock };
}
