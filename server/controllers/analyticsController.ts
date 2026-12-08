import { Request, Response, NextFunction } from 'express';
import { db } from '../config/database.ts';

export async function getDashboardAnalytics(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await db.getDashboardAnalytics();
    res.json({
      success: true,
      generatedAt: new Date().toISOString(),
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function getRankings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const department = req.query.department ? String(req.query.department) : undefined;
    const limit = req.query.limit ? Math.min(25, Math.max(1, Number(req.query.limit))) : 5;
    const data = await db.getRankings(department, limit);
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function getInsights(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await db.getInsights();
    res.json({
      success: true,
      generatedAt: new Date().toISOString(),
      data,
    });
  } catch (err) {
    next(err);
  }
}
