import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import { db, UserRole } from '../config/database.ts';
import { AuthenticatedRequest, signAuthToken } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, password, role } = req.body as {
      name: string;
      email: string;
      password: string;
      role?: UserRole;
    };

    const existing = await db.findUserByEmail(email);
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const adminCount = await db.countAdmins();
    let assignedRole: UserRole = 'faculty';
    if (adminCount === 0) {
      assignedRole = 'admin';
    } else if (role === 'registrar' || role === 'faculty') {
      assignedRole = role;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await db.createUser({
      name,
      email,
      passwordHash,
      role: assignedRole,
    });

    const { token, expiresIn } = signAuthToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    await db.logActivity(
      null,
      `User ${user.email} registered with role ${user.role}`,
      'AUTH',
      user.email
    );

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      expiresIn,
      user,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const user = await db.findUserByEmail(email);

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const { token, expiresIn } = signAuthToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    await db.logActivity(null, `User ${user.email} signed in`, 'AUTH', user.email);

    res.json({
      success: true,
      message: 'Authentication successful',
      token,
      expiresIn,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    const expiresAtMs = (req.user.exp ? req.user.exp * 1000 : Date.now() + 12 * 3600 * 1000);
    await db.revokeToken(req.user.jti, expiresAtMs);
    await db.logActivity(null, `User ${req.user.email} signed out`, 'AUTH', req.user.email);

    res.json({
      success: true,
      message: 'Token revoked and session closed.',
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }
    const profile = await db.findUserById(req.user.sub);
    if (!profile) {
      throw new AppError('User account not found.', 404);
    }
    res.json({
      success: true,
      user: profile,
    });
  } catch (err) {
    next(err);
  }
}
