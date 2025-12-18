import Resource from '../models/Resource.js';
import { getDb } from '../models/database.js';
import { notifyResourceAdded } from '../utils/notificationService.js';
import path from 'path';
import { promises as fs } from 'fs';

class ResourceController {
  // Get all resources with optional filters
  static async getAllResources(req, res) {
    try {
      console.log('📚 Fetching all resources');
      const filters = {
        category: req.query.category,
        resource_type: req.query.resource_type,
        is_public: req.query.is_public !== undefined ? req.query.is_public === 'true' : undefined,
        is_active: req.query.is_active !== undefined ? req.query.is_active === 'true' : true
      };

      const resources = await Resource.getAll(filters);
      console.log(`✅ Found ${resources.length} resources`);
      
      res.json(resources);
    } catch (error) {
      console.error('❌ Error fetching resources:', error);
      res.status(500).json({ 
        error: 'Failed to fetch resources',
        message: error.message 
      });
    }
  }

  // Get a single resource by ID
  static async getResourceById(req, res) {
    try {
      const { id } = req.params;
      console.log(`📚 Fetching resource with ID: ${id}`);
      
      const resource = await Resource.getById(id);
      
      if (!resource) {
        console.log(`❌ Resource not found: ${id}`);
        return res.status(404).json({ error: 'Resource not found' });
      }

      console.log(`✅ Found resource: ${resource.title}`);
      res.json(resource);
    } catch (error) {
      console.error('❌ Error fetching resource:', error);
      res.status(500).json({ 
        error: 'Failed to fetch resource',
        message: error.message 
      });
    }
  }

  // Create a new resource
  static async createResource(req, res) {
    try {
      const {
        title,
        description,
        category = 'General',
        resource_type = 'DOCUMENT',
        tags,
        is_public = true,
        content,
        assigned_student_id = null
      } = req.body;

      // Get user ID from authenticated request
      const created_by = req.user ? req.user.id : 1;

      // Validate required fields
      if (!title || !content) {
        return res.status(400).json({ error: 'Title and content are required' });
      }

      // Validate resource type
      const validTypes = ['ARTICLE', 'VIDEO', 'PDF', 'LINK', 'DOCUMENT'];
      if (!validTypes.includes(resource_type)) {
        return res.status(400).json({ error: 'Invalid resource type' });
      }

      // For private resources, assigned_student_id is required
      if (!is_public && !assigned_student_id) {
        return res.status(400).json({ error: 'Student ID is required for private resources' });
      }

      // If assigned_student_id is provided and it's a string (like KDU23456), 
      // look up the user's numeric ID
      let finalAssignedStudentId = assigned_student_id;
      if (assigned_student_id && typeof assigned_student_id === 'string' && isNaN(assigned_student_id)) {
        const db = getDb();
        const [students] = await db.execute('SELECT id FROM users WHERE student_id = ?', [assigned_student_id]);
        if (students.length === 0) {
          return res.status(400).json({ error: 'Student not found with the provided ID' });
        }
        finalAssignedStudentId = students[0].id;
      }

      const resourceData = {
        title,
        description,
        category,
        resource_type,
        tags,
        is_public,
        content,
        created_by,
        assigned_student_id: is_public ? null : finalAssignedStudentId
      };

      const result = await Resource.create(resourceData);
      
      // Create notifications for the new resource
      await notifyResourceAdded(result, created_by);
      
      console.log(`✅ Resource "${title}" created successfully with notifications`);
      res.status(201).json(result);
    } catch (error) {
      console.error('Create resource error:', error);
      res.status(500).json({ error: 'Failed to create resource', details: error.message });
    }
  }

  // Update a resource
  static async updateResource(req, res) {
    try {
      const { id } = req.params;
      console.log(`📝 Updating resource with ID: ${id}`);
      
      // Check if resource exists
      const existingResource = await Resource.getById(id);
      if (!existingResource) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      const resourceData = {
        title: req.body.title,
        description: req.body.description,
        category: req.body.category,
        resource_type: req.body.resource_type,
        content_url: req.body.content_url,
        file_path: req.body.file_path,
        tags: req.body.tags,
        is_public: req.body.is_public,
        content: req.body.content,
        display_order: req.body.display_order,
        icon_color: req.body.icon_color,
        is_active: req.body.is_active
      };

      // Remove undefined fields
      Object.keys(resourceData).forEach(key => {
        if (resourceData[key] === undefined) {
          delete resourceData[key];
        }
      });

      // Validate resource_type if provided
      if (resourceData.resource_type && !['ARTICLE', 'VIDEO', 'PDF', 'LINK', 'DOCUMENT'].includes(resourceData.resource_type)) {
        return res.status(400).json({ error: 'Valid resource_type is required (ARTICLE, VIDEO, PDF, LINK, DOCUMENT)' });
      }

      const updatedResource = await Resource.update(id, resourceData);
      console.log(`✅ Updated resource: ${updatedResource.title}`);
      
      res.json({
        message: 'Resource updated successfully',
        resource: updatedResource
      });
    } catch (error) {
      console.error('❌ Error updating resource:', error);
      res.status(500).json({ 
        error: 'Failed to update resource',
        message: error.message 
      });
    }
  }

  // Delete a resource
  static async deleteResource(req, res) {
    try {
      const { id } = req.params;
      console.log(`🗑️ Deleting resource with ID: ${id}`);
      
      // Check if resource exists
      const existingResource = await Resource.getById(id);
      if (!existingResource) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      await Resource.delete(id);
      console.log(`✅ Deleted resource: ${existingResource.title}`);
      
      res.json({
        message: 'Resource deleted successfully'
      });
    } catch (error) {
      console.error('❌ Error deleting resource:', error);
      res.status(500).json({ 
        error: 'Failed to delete resource',
        message: error.message 
      });
    }
  }

  // Get resource categories
  static async getCategories(req, res) {
    try {
      console.log('📂 Fetching resource categories');
      const categories = await Resource.getCategories();
      console.log(`✅ Found ${categories.length} categories`);
      
      res.json(categories);
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      res.status(500).json({ 
        error: 'Failed to fetch categories',
        message: error.message 
      });
    }
  }

  // Get resource types
  static async getResourceTypes(req, res) {
    try {
      console.log('📋 Fetching resource types');
      const types = await Resource.getResourceTypes();
      console.log(`✅ Found ${types.length} resource types`);
      
      res.json(types);
    } catch (error) {
      console.error('❌ Error fetching resource types:', error);
      res.status(500).json({ 
        error: 'Failed to fetch resource types',
        message: error.message 
      });
    }
  }

  // Handle file upload (placeholder for future implementation)
  static async uploadFile(req, res) {
    try {
      console.log('📁 Handling file upload');
      
      // This is a placeholder for file upload functionality
      // In a real implementation, you would:
      // 1. Handle multipart/form-data
      // 2. Save the file to a designated directory
      // 3. Return the file path
      
      res.status(501).json({
        error: 'File upload not implemented yet',
        message: 'This endpoint will handle file uploads in the future'
      });
    } catch (error) {
      console.error('❌ Error uploading file:', error);
      res.status(500).json({ 
        error: 'Failed to upload file',
        message: error.message 
      });
    }
  }
}

export { ResourceController };
