import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  createStudent,
  deleteStudent,
  exportStudents,
  getStudent,
  listStudents,
  restoreStudent,
  updateStudent,
} from '../controllers/studentController.ts';
import { authenticateJWT, requireRole } from '../middleware/auth.ts';
import { handleValidationErrors } from '../middleware/errorHandler.ts';

const router = Router();

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be >= 1'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
    query('year').optional().isInt({ min: 1, max: 6 }).withMessage('Year must be 1-6'),
    query('sortBy')
      .optional()
      .isIn(['full_name', 'gpa', 'attendance', 'year', 'created_at', 'student_id'])
      .withMessage('Invalid sortBy column'),
    query('sortOrder').optional().isIn(['ASC', 'DESC', 'asc', 'desc']),
    handleValidationErrors,
  ],
  listStudents
);

router.get(
  '/export',
  authenticateJWT,
  requireRole('admin', 'faculty', 'registrar'),
  exportStudents
);

router.get('/:id', getStudent);

router.post(
  '/',
  authenticateJWT,
  requireRole('admin', 'registrar'),
  [
    body('student_id')
      .optional()
      .trim()
      .isLength({ min: 3, max: 32 })
      .withMessage('student_id must be 3-32 chars'),
    body('full_name').trim().isLength({ min: 2, max: 140 }).withMessage('full_name is required'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('phone').trim().isLength({ min: 5, max: 40 }).withMessage('Phone number is required'),
    body('department').trim().notEmpty().withMessage('Department is required'),
    body('course').trim().notEmpty().withMessage('Course is required'),
    body('year').isInt({ min: 1, max: 6 }).withMessage('Year must be between 1 and 6'),
    body('attendance')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Attendance must be 0-100'),
    body('gpa').optional().isFloat({ min: 0, max: 4.0 }).withMessage('GPA must be 0.0-4.0'),
    body('status')
      .optional()
      .isIn(['active', 'probation', 'graduated', 'on_leave'])
      .withMessage('Invalid student status'),
    handleValidationErrors,
  ],
  createStudent
);

router.put(
  '/:id',
  authenticateJWT,
  requireRole('admin', 'registrar', 'faculty'),
  [
    body('full_name').optional().trim().isLength({ min: 2, max: 140 }),
    body('email').optional().trim().isEmail().normalizeEmail(),
    body('phone').optional().trim().isLength({ min: 5, max: 40 }),
    body('year').optional().isInt({ min: 1, max: 6 }),
    body('attendance').optional().isFloat({ min: 0, max: 100 }),
    body('gpa').optional().isFloat({ min: 0, max: 4.0 }),
    body('status').optional().isIn(['active', 'probation', 'graduated', 'on_leave']),
    handleValidationErrors,
  ],
  updateStudent
);

router.delete('/:id', authenticateJWT, requireRole('admin'), deleteStudent);
router.post('/:id/restore', authenticateJWT, requireRole('admin'), restoreStudent);

export default router;
