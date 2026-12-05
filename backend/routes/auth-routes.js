import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authMiddleware } from '../middleware/auth-middleware.js';
import {
  register,
  login,
  me,
  changePassword,
  forgotPassword,
  resetPassword,
  sendVerification,
  verifyEmail,
} from '../controllers/auth-controller.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 60 });
const strictLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { message: 'Too many attempts. Please try again later.' } });
const resendLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 6, message: { message: 'Too many requests. Please wait a while before resending.' } });

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', authMiddleware, me);
router.put('/change-password', authMiddleware, strictLimiter, changePassword);
router.post('/forgot-password', strictLimiter, forgotPassword);
router.post('/reset-password', strictLimiter, resetPassword);
router.post('/send-verification', authMiddleware, resendLimiter, sendVerification);
router.post('/verify-email', strictLimiter, verifyEmail);
export default router;
