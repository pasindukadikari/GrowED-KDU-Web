import express from 'express';
import authController from '../controllers/authController.js';

const router = express.Router();

// Email validation endpoint
router.get('/validate-email/:email', authController.validateEmail);

// Real-time email check endpoint
router.post('/check-email', authController.checkEmail);

// Registration endpoint with duplicate prevention
router.post('/register', authController.register);

// Login endpoint with role detection
router.post('/login', authController.login);

export default router;