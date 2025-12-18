import { initDb, getDb, isUsingMockDatabase } from './database.js';

class Resource {
  static async getAll(filters = {}) {
    try {
      const db = getDb();
      let query = `
        SELECT 
          r.id,
          r.title,
          r.description,
          r.category,
          r.resource_type,
          r.content_url,
          r.file_path,
          r.tags,
          r.is_public,
          r.created_by,
          r.created_at,
          r.updated_at,
          r.content,
          r.display_order,
          r.icon_color,
          r.is_active,
          r.assigned_student_id,
          au.username as created_by_username,
          au.first_name as created_by_first_name,
          au.last_name as created_by_last_name
        FROM counseling_resources r
        LEFT JOIN admin_users au ON r.created_by = au.id
        WHERE 1=1
      `;
      const params = [];

      // Add filters
      if (filters.category) {
        query += ` AND r.category = ?`;
        params.push(filters.category);
      }
      if (filters.resource_type) {
        query += ` AND r.resource_type = ?`;
        params.push(filters.resource_type);
      }
      if (filters.is_public !== undefined) {
        query += ` AND r.is_public = ?`;
        params.push(filters.is_public ? 1 : 0);
      }
      if (filters.is_active !== undefined) {
        query += ` AND r.is_active = ?`;
        params.push(filters.is_active ? 1 : 0);
      }

      query += ` ORDER BY r.display_order ASC, r.created_at DESC`;

      const [resources] = await db.query(query, params);
      return resources;
    } catch (error) {
      console.error('Error fetching resources:', error);
      throw error;
    }
  }

  static async getById(id) {
    try {
      const db = getDb();
      const [resources] = await db.query(`
        SELECT 
          r.id,
          r.title,
          r.description,
          r.category,
          r.resource_type,
          r.content_url,
          r.file_path,
          r.tags,
          r.is_public,
          r.created_by,
          r.created_at,
          r.updated_at,
          r.content,
          r.display_order,
          r.icon_color,
          r.is_active,
          r.assigned_student_id,
          au.username as created_by_username,
          au.first_name as created_by_first_name,
          au.last_name as created_by_last_name
        FROM counseling_resources r
        LEFT JOIN admin_users au ON r.created_by = au.id
        WHERE r.id = ?
      `, [id]);

      return resources[0] || null;
    } catch (error) {
      console.error('Error fetching resource by ID:', error);
      throw error;
    }
  }

  static async create(resourceData) {
    try {
      const db = getDb();
      const {
        title,
        description,
        category,
        resource_type,
        content_url,
        file_path,
        tags,
        is_public = true,
        created_by,
        content,
        display_order,
        icon_color,
        is_active = true,
        assigned_student_id
      } = resourceData;

      // Get the next display order if not provided
      let finalDisplayOrder = display_order;
      if (finalDisplayOrder === null || finalDisplayOrder === undefined) {
        const [maxOrder] = await db.query(
          'SELECT COALESCE(MAX(display_order), 0) as max_order FROM counseling_resources'
        );
        finalDisplayOrder = (maxOrder[0]?.max_order || 0) + 1;
      }

      // Handle assigned_student_id - set to null if is_public is true
      const finalAssignedStudentId = is_public ? null : assigned_student_id;

      const [result] = await db.execute(`
        INSERT INTO counseling_resources 
        (title, description, category, resource_type, content_url, file_path, tags, is_public, created_by, content, display_order, icon_color, is_active, assigned_student_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        title,
        description || null,
        category || null,
        resource_type,
        content_url || null,
        file_path || null,
        tags || null,
        is_public ? 1 : 0,
        created_by || null,
        content || null,
        finalDisplayOrder,
        icon_color || '#6366f1',
        is_active !== undefined ? (is_active ? 1 : 0) : 1,
        finalAssignedStudentId
      ]);
      
      return await this.getById(result.insertId);
    } catch (error) {
      console.error('Create resource error:', error);
      throw error;
    }
  }

  static async update(id, resourceData) {
    try {
      const db = getDb();
      const {
        title,
        description,
        category,
        resource_type,
        content_url,
        file_path,
        tags,
        is_public,
        content,
        display_order,
        icon_color,
        is_active
      } = resourceData;

      const [result] = await db.query(`
        UPDATE counseling_resources SET
          title = ?, description = ?, category = ?, resource_type = ?,
          content_url = ?, file_path = ?, tags = ?, is_public = ?,
          content = ?, display_order = ?, icon_color = ?, is_active = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [
        title,
        description,
        category,
        resource_type,
        content_url,
        file_path,
        tags,
        is_public ? 1 : 0,
        content,
        display_order,
        icon_color,
        is_active ? 1 : 0,
        id
      ]);

      if (result.affectedRows === 0) {
        throw new Error('Resource not found');
      }

      return await this.getById(id);
    } catch (error) {
      console.error('Error updating resource:', error);
      throw error;
    }
  }

  static async delete(id) {
    try {
      const db = getDb();
      const [result] = await db.query('DELETE FROM counseling_resources WHERE id = ?', [id]);
      
      if (result.affectedRows === 0) {
        throw new Error('Resource not found');
      }

      return true;
    } catch (error) {
      console.error('Error deleting resource:', error);
      throw error;
    }
  }

  static async getCategories() {
    try {
      const db = getDb();
      const [categories] = await db.query(`
        SELECT DISTINCT category 
        FROM counseling_resources 
        WHERE category IS NOT NULL AND category != ''
        ORDER BY category
      `);
      
      return categories.map(c => c.category);
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }

  static async getResourceTypes() {
    return ['ARTICLE', 'VIDEO', 'PDF', 'LINK', 'DOCUMENT'];
  }
}

export default Resource;
