import bcrypt from 'bcryptjs';

/**
 * Parolni xesh qiladi.
 * bcrypt — secure, rainbow table'larga qarshi turadi.
 *
 * salt rounds = 12 (2024+ tavsiya etilgan minimum).
 */
export async function hashPassword(plainText: string): Promise<string> {
  if (plainText.length < 8) {
    throw new Error('Parol kamida 8 belgi bo\u2018lishi kerak');
  }
  return bcrypt.hash(plainText, 12);
}

/**
 * Parolni tekshiradi (timing-safe).
 */
export async function verifyPassword(
  plainText: string,
  hash: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(plainText, hash);
  } catch {
    return false;
  }
}

/**
 * Parol kuchini tekshiradi.
 * 0-4 darajali skor va xabar qaytaradi.
 */
export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  message: string;
  issues: string[];
}

export function checkPasswordStrength(password: string): PasswordStrength {
  const issues: string[] = [];
  let score = 0;

  if (password.length < 8) {
    issues.push('Kamida 8 belgi bo\u2018lishi kerak');
  } else {
    score++;
  }

  if (!/[a-z]/.test(password)) {
    issues.push('Kichik harf bo\u2018lishi kerak');
  }
  if (!/[A-Z]/.test(password)) {
    issues.push('Katta harf bo\u2018lishi kerak');
  }
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;

  if (!/[0-9]/.test(password)) {
    issues.push('Raqam bo\u2018lishi kerak');
  } else {
    score++;
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/]/.test(password)) {
    issues.push('Maxsus belgi bo\u2018lishi kerak (!@#$% va h.k.)');
  } else {
    score++;
  }

  const finalScore = Math.min(score, 4) as 0 | 1 | 2 | 3 | 4;
  const messages = [
    'Juda zaif',
    'Zaif',
    'O\u2018rtacha',
    'Kuchli',
    'Juda kuchli',
  ];

  return {
    score: finalScore,
    message: messages[finalScore],
    issues,
  };
}
