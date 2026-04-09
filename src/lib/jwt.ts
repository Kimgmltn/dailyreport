import jwt from 'jsonwebtoken';

export interface JwtPayload {
  salespersonId: number;
  role: 'SALESPERSON' | 'MANAGER' | 'ADMIN';
}

const getAccessSecret = (): string => {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error('JWT_ACCESS_SECRET is not defined');
  return secret;
};

const getRefreshSecret = (): string => {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new Error('JWT_REFRESH_SECRET is not defined');
  return secret;
};

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, getAccessSecret(), { expiresIn: '1h' });
}

export function signRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, getRefreshSecret(), { expiresIn: '7d' });
}

export function verifyAccessToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, getAccessSecret());
  return decoded as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, getRefreshSecret());
  return decoded as JwtPayload;
}
