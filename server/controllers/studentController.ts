import { Request, Response, NextFunction } from 'express';
import { db, StudentStatus } from '../config/database.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';

function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export async function listStudents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const {
      search,
      department,
      status,
      year,
      includeDeleted,
      sortBy,
      sortOrder,
      page,
      limit,
    } = req.query as Record<string, string | undefined>;

    const result = await db.listStudents({
      search,
      department,
      status,
      year: year ? Number(year) : undefined,
      includeDeleted: includeDeleted === 'true',
      sortBy: sortBy as 'full_name' | 'gpa' | 'attendance' | 'year' | 'created_at' | 'student_id' | undefined,
      sortOrder: sortOrder?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC',
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    });

    res.json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getStudent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = String(req.params.id);
    const includeDeleted = req.query.includeDeleted === 'true';
    const result = await db.getStudentById(id, includeDeleted);

    if (!result) {
      throw new AppError(`Student '${id}' not found.`, 404);
    }

    res.json({
      success: true,
      data: {
        ...result.student,
        achievements: result.achievements,
        recentActivities: result.activities,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createStudent(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const actorEmail = req.user?.email || 'system@newpart.edu';
    const created = await db.createStudent(req.body, actorEmail);

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: created,
    });
  } catch (err) {
    if (err instanceof Error && err.message.includes('already exists')) {
      next(new AppError(err.message, 409));
      return;
    }
    next(err);
  }
}

export async function updateStudent(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const actorEmail = req.user?.email || 'system@newpart.edu';
    const allowedFields = [
      'full_name',
      'email',
      'phone',
      'department',
      'course',
      'year',
      'attendance',
      'gpa',
      'status',
      'profile_image',
    ] as const;

    const updates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updated = await db.updateStudent(
      id,
      updates as Partial<{
        full_name: string;
        email: string;
        phone: string;
        department: string;
        course: string;
        year: number;
        attendance: number;
        gpa: number;
        status: StudentStatus;
        profile_image: string | null;
      }>,
      actorEmail
    );

    if (!updated) {
      throw new AppError(`Student '${id}' not found.`, 404);
    }

    res.json({
      success: true,
      message: 'Student updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteStudent(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const hard = req.query.hard === 'true';
    const actorEmail = req.user?.email || 'system@newpart.edu';

    const deleted = await db.softDeleteStudent(id, actorEmail, hard);
    if (!deleted) {
      throw new AppError(`Student '${id}' not found.`, 404);
    }

    res.json({
      success: true,
      message: hard
        ? `Student ${deleted.student_id} permanently deleted.`
        : `Student ${deleted.student_id} soft-deleted (recoverable via /restore).`,
      data: { student_id: deleted.student_id, softDeleted: !hard },
    });
  } catch (err) {
    next(err);
  }
}

export async function restoreStudent(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const actorEmail = req.user?.email || 'system@newpart.edu';

    const restored = await db.restoreStudent(id, actorEmail);
    if (!restored) {
      throw new AppError(`Student '${id}' not found.`, 404);
    }

    res.json({
      success: true,
      message: `Student ${restored.student_id} restored successfully.`,
      data: restored,
    });
  } catch (err) {
    next(err);
  }
}

export async function exportStudents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const format = String(req.query.format || 'csv').toLowerCase();
    const { department, status } = req.query as Record<string, string | undefined>;
    const result = await db.listStudents({
      department,
      status,
      page: 1,
      limit: 100,
      sortBy: 'student_id',
      sortOrder: 'ASC',
    });

    if (format === 'json') {
      res.setHeader('Content-Disposition', 'attachment; filename="newpart-students.json"');
      res.json({
        success: true,
        exportedAt: new Date().toISOString(),
        count: result.data.length,
        data: result.data,
      });
      return;
    }

    const headers = [
      'student_id',
      'full_name',
      'email',
      'phone',
      'department',
      'course',
      'year',
      'attendance',
      'gpa',
      'status',
    ];

    const lines = [
      headers.join(','),
      ...result.data.map((row) =>
        headers.map((h) => sanitizeCsvCell(row[h as keyof typeof row])).join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="newpart-students.csv"');
    res.send(lines.join('\n'));
  } catch (err) {
    next(err);
  }
}
