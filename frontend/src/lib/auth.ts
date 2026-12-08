import jwt from 'jsonwebtoken';
import type { NextRequest } from 'next/server';

export interface AdminTokenPayload {
  id: string;
  email: string;
  name: string;
  role: string;
}

function readCookieFromHeader(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const prefix = `${name}=`;
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return undefined;
}

/**
 * Verifies the admin JWT from the HttpOnly `admin_token` cookie.
 * Accepts either a NextRequest or a standard Web Request so every
 * protected API route handler can enforce defense-in-depth auth.
 */
export function verifyToken(request: Request | NextRequest): AdminTokenPayload | null {
  const token =
    'cookies' in request && typeof request.cookies?.get === 'function'
      ? request.cookies.get('admin_token')?.value
      : readCookieFromHeader(request.headers.get('cookie'), 'admin_token');

  if (!token) {
    return null;
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable is not set');
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    }) as AdminTokenPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Returns a 401 JSON response for unauthenticated requests.
 */
export function unauthorizedResponse(message = 'Unauthorized') {
  return Response.json({ success: false, error: message }, { status: 401 });
}
