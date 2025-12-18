import { getDb } from './database.js';

class StudyMaterial {
  // Get all study materials with optional filters
  static async getAll(filters = {}) {
    const db = getDb();
    let query = `
      SELECT sm.*, l.name as lecturer_name, l.email as lecturer_email 
      FROM study_materials sm 
      LEFT JOIN lecturers l ON sm.lecturer_id = l.id 
      WHERE 1=1
    `;
    const params = [];

    if (filters.lecturer_id) {
      query += ' AND sm.lecturer_id = ?';
      params.push(filters.lecturer_id);
    }

    if (filters.material_type) {
      query += ' AND sm.material_type = ?';
      params.push(filters.material_type);
    }

    if (filters.is_active !== undefined) {
      query += ' AND sm.is_active = ?';
      params.push(filters.is_active ? 1 : 0);
    }

    query += ' ORDER BY sm.created_at DESC';

    const [materials] = await db.execute(query, params);
    return materials;
  }

  // Get study material by ID
  static async getById(id) {
    const db = getDb();
    const [materials] = await db.execute(`
      SELECT sm.*, l.name as lecturer_name, l.email as lecturer_email 
      FROM study_materials sm 
      LEFT JOIN lecturers l ON sm.lecturer_id = l.id 
      WHERE sm.id = ?
    `, [id]);

    if (materials.length === 0) {
      return null;
    }

    const material = materials[0];
    // Increment download count
    await db.execute(
      'UPDATE study_materials SET download_count = download_count + 1 WHERE id = ?',
      [id]
    );

    return material;
  }

  // Create new study material
  static async create(materialData) {
    const db = getDb();
    const {
      lecturer_id,
      title,
      description,
      material_type,
      resource_url,
      file_size = null,
      is_downloadable = true,
      is_active = true,
      notify = true
    } = materialData;

    const [result] = await db.execute(`
      INSERT INTO study_materials 
      (lecturer_id, title, description, material_type, resource_url, file_size, is_downloadable, is_active, notify)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      lecturer_id,
      title,
      description || null,
      material_type,
      resource_url,
      file_size,
      is_downloadable ? 1 : 0,
      is_active ? 1 : 0,
      notify ? 1 : 0
    ]);

    return {
      id: result.insertId,
      lecturer_id,
      title,
      description,
      material_type,
      resource_url,
      file_size,
      is_downloadable,
      is_active,
      notify,
      download_count: 0
    };
  }

  // Update study material
  static async update(id, materialData) {
    const db = getDb();
    const {
      title,
      description,
      material_type,
      resource_url,
      file_size = null,
      is_downloadable,
      is_active
    } = materialData;

    const [result] = await db.execute(`
      UPDATE study_materials 
      SET title = ?, description = ?, material_type = ?, resource_url = ?, 
          file_size = ?, is_downloadable = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title,
      description || null,
      material_type,
      resource_url,
      file_size,
      is_downloadable !== undefined ? (is_downloadable ? 1 : 0) : 1,
      is_active !== undefined ? (is_active ? 1 : 0) : 1,
      id
    ]);

    if (result.affectedRows === 0) {
      return null;
    }

    return await this.getById(id);
  }

  // Delete study material
  static async delete(id) {
    const db = getDb();
    const [result] = await db.execute('DELETE FROM study_materials WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Get materials by lecturer
  static async getByLecturerId(lecturerId) {
    return await this.getAll({ lecturer_id: lecturerId });
  }
}

export default StudyMaterial;
