import express from 'express';
import { googleLogin, logout, notifications, posts, profile, refreshToken, resendOTP, verifyOTP } from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/google-login', googleLogin);
router.post('/verify-otp', verifyOTP);
router.post('/refresh-token', refreshToken);
router.post('/resend-otp', resendOTP);
router.post('/logout', logout);

router.get('/profile', authMiddleware, profile);
router.get('/posts', authMiddleware, posts);
router.get('/notifications', authMiddleware, notifications);

export default router;