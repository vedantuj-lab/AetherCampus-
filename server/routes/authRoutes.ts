import { Router } from 'express';
import { body } from 'express-validator';
import { getMe, login, logout, register } from '../controllers/authController.ts';
import { authenticateJWT } from '../middleware/auth.ts';
import { handleValidationErrors } from '../middleware/errorHandler.ts';
import { authRateLimiter } from '../middleware/rateLimiter.ts';

const router = Router();

router.use(authRateLimiter);

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isString()
      .isLength({ min: 8, max: 128 })
      .withMessage('Password must be at least 8 characters'),
    body('role')
      .optional()
      .isIn(['admin', 'faculty', 'registrar'])
      .withMessage('Role must be admin, faculty, or registrar'),
    handleValidationErrors,
  ],
  register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isString().notEmpty().withMessage('Password is required'),
    handleValidationErrors,
  ],
  login
);

router.post('/logout', authenticateJWT, logout);
router.get('/me', authenticateJWT, getMe);

export default router;
