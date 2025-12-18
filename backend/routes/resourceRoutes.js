import express from 'express';
import { ResourceController } from '../controllers/resourceController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes - no authentication required
router.get('/', ResourceController.getAllResources);
router.get('/categories', ResourceController.getCategories);
router.get('/types', ResourceController.getResourceTypes);
router.get('/:id', ResourceController.getResourceById);

// Protected routes - authentication required
router.post('/upload', authMiddleware, ResourceController.uploadFile);
router.post('/', authMiddleware, ResourceController.createResource);
router.put('/:id', authMiddleware, ResourceController.updateResource);
router.delete('/:id', authMiddleware, ResourceController.deleteResource);

export default router;
