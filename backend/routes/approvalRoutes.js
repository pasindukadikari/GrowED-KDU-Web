import express from 'express';
import ApprovalController from '../controllers/approvalController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes (if needed)
// router.get('/stats', ApprovalController.getApprovalStats);

// Protected routes - require authentication
router.use(authMiddleware);

// Get pending approvals
router.get('/pending', ApprovalController.getPendingApprovals);

// Get all approvals with filtering
router.get('/', ApprovalController.getAllApprovals);

// Get approval statistics
router.get('/stats', ApprovalController.getApprovalStats);

// Create approval request
router.post('/request', ApprovalController.createApprovalRequest);

// Process approval (approve/reject)
router.put('/:id/process', ApprovalController.processApproval);

// Get approval history
router.get('/:id/history', ApprovalController.getApprovalHistory);

// Get user approval status
router.get('/status/:type/:userId', ApprovalController.getUserApprovalStatus);

export default router;
