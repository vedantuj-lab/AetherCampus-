import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { db, UserRole } from '../config/database.ts';
import { AppError } from './errorHandler.ts';

// Runtime-safe secret resolution: reads process.env.JWT_SECRET or falls back to
// an in-memory ephemeral 256-bit key (never hardcoded).
const EPHEMERAL_JWT_SECRET = crypto.randomBytes(32).toString('hex');

export function getJwtSecret(): string {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : EPHEMERAL_JWT_SECRET;
}

export interface JwtPayload {
  sub: number;
  email: string;
  name: string;
  role: UserRole;
  jti: string;
  exp?: number;
  iat?: number;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export function signAuthToken(user: { id: number; email: string; name: string; role: UserRole }) {
  const jti = crypto.randomUUID();
  const payload: Omit<JwtPayload, 'exp' | 'iat'> = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    jti,
  };
  const token = jwt.sign(payload, getJwtSecret(), { expiresIn: '12h' });
  return { token, jti, expiresIn: '12h' };
}

export async function authenticateJWT(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Provide Authorization: Bearer <token>.', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication token is empty.', 401);
    }

    const decoded = jwt.verify(token, getJwtSecret()) as unknown as JwtPayload;
    if (!decoded || !decoded.sub || !decoded.jti) {
      throw new AppError('Invalid token payload.', 401);
    }

    const revoked = await db.isTokenRevoked(decoded.jti);
    if (revoked) {
      throw new AppError('Token has been revoked. Please log in again.', 401);
    }

    req.user = decoded;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError('Invalid or expired authentication token.', 401));
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError('Authentication required.', 401));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}.`,
          403
        )
      );
      return;
    }
    next();
  };
}
