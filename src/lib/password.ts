import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * Password must be:
 * - At least 8 characters
 * - Contain at least one letter
 * - Contain at least one digit
 * - Contain at least one special character
 */
export function validatePasswordPolicy(plain: string): boolean {
  if (plain.length < 8) return false;
  if (!/[a-zA-Z]/.test(plain)) return false;
  if (!/[0-9]/.test(plain)) return false;
  if (!/[^a-zA-Z0-9]/.test(plain)) return false;
  return true;
}
