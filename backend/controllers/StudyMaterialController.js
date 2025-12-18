import StudyMaterial from '../models/StudyMaterial.js';
import { createNotification, USER_TYPES, NOTIFICATION_STATUS } from '../utils/notificationService.js';

class StudyMaterialController {
  // Get all study materials
  static async getAllStudyMaterials(req, res) {
    try {
      console.log('📚 Fetching all study materials');
      const filters = {
        lecturer_id: req.query.lecturer_id,
        material_type: req.query.material_type,
        is_active: req.query.is_active !== undefined ? req.query.is_active === 'true' : undefined
      };

      const materials = await StudyMaterial.getAll(filters);
      console.log(`✅ Found ${materials.length} study materials`);
      res.json(materials);
    } catch (error) {
      console.error('Get study materials error:', error);
      res.status(500).json({ error: 'Failed to fetch study materials' });
    }
  }

  // Get study material by ID
  static async getStudyMaterialById(req, res) {
    try {
      const { id } = req.params;
      console.log(`📖 Fetching study material: ${id}`);

      const material = await StudyMaterial.getById(id);
      if (!material) {
        return res.status(404).json({ error: 'Study material not found' });
      }

      console.log(`✅ Found study material: ${material.title}`);
      res.json(material);
    } catch (error) {
      console.error('Get study material error:', error);
      res.status(500).json({ error: 'Failed to fetch study material' });
    }
  }

  // Create new study material
  static async createStudyMaterial(req, res) {
    try {
      console.log('📝 Creating new study material');
      const {
        title,
        description,
        material_type,
        resource_url,
        file_size = null,
        is_downloadable = true,
        is_active = true
      } = req.body;

      // Validation
      if (!title || !material_type || !resource_url) {
        return res.status(400).json({ 
          error: 'Title, material type, and resource URL are required' 
        });
      }

      const validTypes = ['PDF', 'DOC', 'PPT', 'VIDEO', 'LINK', 'TEXT'];
      if (!validTypes.includes(material_type)) {
        return res.status(400).json({ error: 'Invalid material type' });
      }

      const materialData = {
        lecturer_id: req.user.id, // Use authenticated user's ID
        title,
        description,
        material_type,
        resource_url,
        file_size,
        is_downloadable,
        is_active
      };

      const result = await StudyMaterial.create(materialData);
      console.log(`✅ Study material created: ${result.title}`);

      // Create notification for lecturer about successful resource addition
      try {
        const title = '📚 New Resource Added Successfully';
        const message = `Your study material "${result.title}" has been successfully added to the system. Students can now access this ${result.material_type} resource.`;
        
        await createNotification(
          req.user.id,
          USER_TYPES.LECTURER,
          title,
          message,
          'SYSTEM',
          result.id
        );
        
        console.log(`✅ Notification created for lecturer ${req.user.id} about new resource "${result.title}"`);
      } catch (notificationError) {
        console.error('❌ Error creating lecturer notification:', notificationError);
        // Don't fail the request if notification fails
      }

      res.status(201).json(result);
    } catch (error) {
      console.error('Create study material error:', error);
      res.status(500).json({ 
        error: 'Failed to create study material', 
        details: error.message 
      });
    }
  }

  // Update study material
  static async updateStudyMaterial(req, res) {
    try {
      const { id } = req.params;
      console.log(`📝 Updating study material: ${id}`);

      // Check if material exists and belongs to the lecturer
      const existingMaterial = await StudyMaterial.getById(id);
      if (!existingMaterial) {
        return res.status(404).json({ error: 'Study material not found' });
      }

      if (existingMaterial.lecturer_id !== req.user.id) {
        return res.status(403).json({ 
          error: 'You can only update your own study materials' 
        });
      }

      const {
        title,
        description,
        material_type,
        resource_url,
        file_size = null,
        is_downloadable,
        is_active
      } = req.body;

      // Validation
      if (!title || !material_type || !resource_url) {
        return res.status(400).json({ 
          error: 'Title, material type, and resource URL are required' 
        });
      }

      const validTypes = ['PDF', 'DOC', 'PPT', 'VIDEO', 'LINK', 'TEXT'];
      if (!validTypes.includes(material_type)) {
        return res.status(400).json({ error: 'Invalid material type' });
      }

      const materialData = {
        title,
        description,
        material_type,
        resource_url,
        file_size,
        is_downloadable,
        is_active
      };

      const result = await StudyMaterial.update(id, materialData);
      if (!result) {
        return res.status(404).json({ error: 'Study material not found' });
      }

      console.log(`✅ Study material updated: ${result.title}`);
      res.json(result);
    } catch (error) {
      console.error('Update study material error:', error);
      res.status(500).json({ 
        error: 'Failed to update study material', 
        details: error.message 
      });
    }
  }

  // Delete study material
  static async deleteStudyMaterial(req, res) {
    try {
      const { id } = req.params;
      console.log(`🗑️ Deleting study material: ${id}`);

      // Check if material exists and belongs to the lecturer
      const existingMaterial = await StudyMaterial.getById(id);
      if (!existingMaterial) {
        return res.status(404).json({ error: 'Study material not found' });
      }

      if (existingMaterial.lecturer_id !== req.user.id) {
        return res.status(403).json({ 
          error: 'You can only delete your own study materials' 
        });
      }

      const deleted = await StudyMaterial.delete(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Study material not found' });
      }

      console.log(`✅ Study material deleted: ${existingMaterial.title}`);
      res.json({ message: 'Study material deleted successfully' });
    } catch (error) {
      console.error('Delete study material error:', error);
      res.status(500).json({ 
        error: 'Failed to delete study material', 
        details: error.message 
      });
    }
  }

  // Get study materials for the authenticated lecturer
  static async getMyStudyMaterials(req, res) {
    try {
      console.log(`📚 Fetching study materials for lecturer: ${req.user.id}`);
      const materials = await StudyMaterial.getByLecturerId(req.user.id);
      console.log(`✅ Found ${materials.length} study materials for lecturer`);
      res.json(materials);
    } catch (error) {
      console.error('Get my study materials error:', error);
      res.status(500).json({ error: 'Failed to fetch your study materials' });
    }
  }
}

export default StudyMaterialController;
