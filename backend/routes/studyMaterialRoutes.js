import express from 'express';
import StudyMaterialController from '../controllers/StudyMaterialController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes - GET only
router.get('/', StudyMaterialController.getAllStudyMaterials);
router.get('/:id', StudyMaterialController.getStudyMaterialById);

// Protected routes - require authentication
router.get('/my/materials', authMiddleware, StudyMaterialController.getMyStudyMaterials);
router.post('/', authMiddleware, StudyMaterialController.createStudyMaterial);
router.put('/:id', authMiddleware, StudyMaterialController.updateStudyMaterial);
router.delete('/:id', authMiddleware, StudyMaterialController.deleteStudyMaterial);

export default router;
