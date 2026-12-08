import { Router } from 'express';
import { body } from 'express-validator';
import {
  createAchievement,
  createDepartment,
  listAchievements,
  listActivities,
  listDepartments,
  seedDatabase,
} from '../controllers/erpController.ts';
import { authenticateJWT, requireRole } from '../middleware/auth.ts';
import { handleValidationErrors } from '../middleware/errorHandler.ts';

const router = Router();

router.get('/departments', listDepartments);
router.post(
  '/departments',
  authenticateJWT,
  requireRole('admin'),
  [
    body('department_name').trim().isLength({ min: 2, max: 120 }).withMessage('department_name is required'),
    body('hod_name').trim().isLength({ min: 2, max: 120 }).withMessage('hod_name is required'),
    body('building').optional().trim().isLength({ max: 120 }),
    handleValidationErrors,
  ],
  createDepartment
);

router.get('/achievements', listAchievements);
router.post(
  '/achievements',
  authenticateJWT,
  requireRole('admin', 'faculty'),
  [
    body('student_id').trim().notEmpty().withMessage('student_id is required'),
    body('achievement_name')
      .trim()
      .isLength({ min: 3, max: 180 })
      .withMessage('achievement_name must be 3-180 chars'),
    body('badge_type')
      .isIn([
        'Top Performer',
        'Perfect Attendance',
        'Fast Learner',
        'Innovation Champion',
        'Placement Ready',
        'Coding Expert',
      ])
      .withMessage('Invalid badge_type'),
    handleValidationErrors,
  ],
  createAchievement
);

router.get('/activities', listActivities);
router.post('/seed', authenticateJWT, requireRole('admin'), seedDatabase);

export default router;
