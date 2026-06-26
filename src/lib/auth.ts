import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'campus_companion_secret_key_123_change_in_prod';

export interface JWTPayload {
  userId: number;
  email: string;
  name: string;
  role: string;
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}

export function getAuthUser(req: NextRequest): JWTPayload | null {
  try {
    // Attempt to get token from headers (for flexibility) or cookies
    const authHeader = req.headers.get('Authorization');
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      const cookieHeader = req.cookies.get('auth_token');
      if (cookieHeader) {
        token = cookieHeader.value;
      }
    }

    if (!token) return null;
    return verifyToken(token);
  } catch (error) {
    return null;
  }
}
