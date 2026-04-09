import { NextResponse } from 'next/server';
import { verifyAccessToken, type JwtPayload } from './jwt';

export type Role = 'SALESPERSON' | 'MANAGER' | 'ADMIN';

function errorResponse(status: number, code: string, message: string): NextResponse {
  return NextResponse.json(
    {
      success: false,
      data: null,
      error: { code, message },
    },
    { status }
  );
}

/**
 * Extract and verify the Bearer token from the Authorization header.
 * Throws a NextResponse with 401 if missing or invalid.
 */
export async function getAuthUser(request: Request): Promise<JwtPayload> {
  const authorization = request.headers.get('Authorization');

  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw errorResponse(401, 'UNAUTHORIZED', '인증이 필요합니다.');
  }

  const token = authorization.slice(7);

  try {
    return verifyAccessToken(token);
  } catch {
    throw errorResponse(401, 'UNAUTHORIZED', '유효하지 않거나 만료된 토큰입니다.');
  }
}

/**
 * Returns a function that checks whether the user has one of the required roles.
 * Throws a NextResponse with 403 if the user's role is not included.
 */
export function requireRole(...roles: Role[]): (user: JwtPayload) => void {
  return (user: JwtPayload): void => {
    if (!roles.includes(user.role)) {
      throw errorResponse(403, 'ACCESS_DENIED', '접근 권한이 없습니다.');
    }
  };
}
