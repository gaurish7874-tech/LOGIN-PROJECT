import express from 'express';
import {
  register,
  login,
  resendLoginOtp,
  verifyLoginOtp,
  getMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/resend-otp', resendLoginOtp);
router.post('/verify-otp', verifyLoginOtp);
router.get('/me', protect, getMe);

export default router;
