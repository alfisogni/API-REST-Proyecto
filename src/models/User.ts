import pool from '../config/database';
import { User, UserRole } from '../types';

export class UserModel {
  static async findById(id: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1 AND is_active = true';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email_lower = $1 AND is_active = true';
    const result = await pool.query(query, [email.toLowerCase()]);
    return result.rows[0] || null;
  }

  static async create(userData: Partial<User>): Promise<User> {
    const query = `
      INSERT INTO users (email, password_hash, full_name)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const values = [userData.email, userData.password_hash, userData.full_name];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(id: string, userData: Partial<User>): Promise<User | null> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(userData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) return null;

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE users 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const query = 'UPDATE users SET is_active = false WHERE id = $1';
    const result = await pool.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }

  static async findAll(offset: number = 0, limit: number = 10): Promise<{ users: User[], total: number }> {
    const countQuery = 'SELECT COUNT(*) FROM users WHERE is_active = true';
    const usersQuery = `
      SELECT * FROM users 
      WHERE is_active = true 
      ORDER BY created_at DESC 
      LIMIT $1 OFFSET $2
    `;

    const [countResult, usersResult] = await Promise.all([
      pool.query(countQuery),
      pool.query(usersQuery, [limit, offset])
    ]);

    return {
      users: usersResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  static async getUserRoles(userId: string): Promise<string[]> {
    const query = `
      SELECT r.name 
      FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = $1
    `;
    const result = await pool.query(query, [userId]);
    return result.rows.map((row: any) => row.name);
  }

  static async assignRole(userId: string, roleId: number): Promise<UserRole> {
    const query = `
      INSERT INTO user_roles (user_id, role_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, role_id) DO NOTHING
      RETURNING *
    `;
    const result = await pool.query(query, [userId, roleId]);
    return result.rows[0];
  }

  static async removeRole(userId: string, roleId: number): Promise<boolean> {
    const query = 'DELETE FROM user_roles WHERE user_id = $1 AND role_id = $2';
    const result = await pool.query(query, [userId, roleId]);
    return (result.rowCount || 0) > 0;
  }
}