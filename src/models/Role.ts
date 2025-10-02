import pool from '../config/database';
import { Role } from '../types';

export class RoleModel {
  static async findAll(): Promise<Role[]> {
    const query = 'SELECT * FROM roles ORDER BY name';
    const result = await pool.query(query);
    return result.rows;
  }

  static async findById(id: number): Promise<Role | null> {
    const query = 'SELECT * FROM roles WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findByName(name: string): Promise<Role | null> {
    const query = 'SELECT * FROM roles WHERE name = $1';
    const result = await pool.query(query, [name]);
    return result.rows[0] || null;
  }

  static async create(roleData: Partial<Role>): Promise<Role> {
    const query = `
      INSERT INTO roles (name, description)
      VALUES ($1, $2)
      RETURNING *
    `;
    const values = [roleData.name, roleData.description];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(id: number, roleData: Partial<Role>): Promise<Role | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(roleData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) return null;

    values.push(id);

    const query = `
      UPDATE roles 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const query = 'DELETE FROM roles WHERE id = $1';
    const result = await pool.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }
}