import { Request, Response, NextFunction } from 'express';
import { BadgeType, db } from '../config/database.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';

export async function listDepartments(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const departments = await db.listDepartments();
    res.json({ success: true, data: departments });
  } catch (err) {
    next(err);
  }
}

export async function createDepartment(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const created = await db.createDepartment(req.body);
    await db.logActivity(
      null,
      `Department ${created.department_name} created (HOD: ${created.hod_name})`,
      'CREATION',
      req.user?.email || 'system@newpart.edu'
    );
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err instanceof Error && err.message.includes('already exists')) {
      next(new AppError(err.message, 409));
      return;
    }
    next(err);
  }
}

export async function listAchievements(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const badgeType = req.query.badge_type ? String(req.query.badge_type) : undefined;
    const data = await db.listAchievements(badgeType);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createAchievement(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { student_id, achievement_name, badge_type } = req.body as {
      student_id: string;
      achievement_name: string;
      badge_type: BadgeType;
    };
    const actorEmail = req.user?.email || 'system@newpart.edu';
    const created = await db.createAchievement(
      { student_id, achievement_name, badge_type },
      actorEmail
    );
    res.status(201).json({
      success: true,
      message: 'Achievement badge awarded',
      data: created,
    });
  } catch (err) {
    if (err instanceof Error && err.message.includes('not found')) {
      next(new AppError(err.message, 404));
      return;
    }
    next(err);
  }
}

export async function listActivities(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { student_id, action_type, page, limit } = req.query as Record<
      string,
      string | undefined
    >;
    const result = await db.listActivities({
      student_id,
      action_type,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function seedDatabase(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const actorEmail = req.user?.email || 'system@newpart.edu';
    await db.resetSeedData(actorEmail);
    res.json({
      success: true,
      message: 'Demo university ERP dataset seeded successfully.',
    });
  } catch (err) {
    next(err);
  }
}
