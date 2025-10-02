import pool from '../config/database';
import { Post } from '../types';

export class PostModel {
  static async findById(id: string): Promise<Post | null> {
    const query = 'SELECT * FROM posts WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findBySlug(slug: string): Promise<Post | null> {
    const query = 'SELECT * FROM posts WHERE slug = $1';
    const result = await pool.query(query, [slug]);
    return result.rows[0] || null;
  }

  static async create(postData: Partial<Post>): Promise<Post> {
    const query = `
      INSERT INTO posts (author_id, title, slug, content, status, metadata)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      postData.author_id,
      postData.title,
      postData.slug,
      postData.content,
      postData.status || 'draft',
      postData.metadata ? JSON.stringify(postData.metadata) : null
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(id: string, postData: Partial<Post>): Promise<Post | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(postData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        if (key === 'metadata') {
          fields.push(`${key} = $${paramCount}`);
          values.push(JSON.stringify(value));
        } else {
          fields.push(`${key} = $${paramCount}`);
          values.push(value);
        }
        paramCount++;
      }
    });

    if (fields.length === 0) return null;

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE posts 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM posts WHERE id = $1';
    const result = await pool.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }

  static async findAll(
    offset: number = 0, 
    limit: number = 10, 
    authorId?: string,
    status?: string,
    search?: string
  ): Promise<{ posts: Post[], total: number }> {
    let whereConditions = [];
    let values = [];
    let paramCount = 1;

    if (authorId) {
      whereConditions.push(`author_id = $${paramCount}`);
      values.push(authorId);
      paramCount++;
    }

    if (status) {
      whereConditions.push(`status = $${paramCount}`);
      values.push(status);
      paramCount++;
    }

    if (search) {
      whereConditions.push(`(title ILIKE $${paramCount} OR content ILIKE $${paramCount})`);
      values.push(`%${search}%`);
      paramCount++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countQuery = `SELECT COUNT(*) FROM posts ${whereClause}`;
    const postsQuery = `
      SELECT p.*, u.full_name as author_name 
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      ${whereClause}
      ORDER BY p.created_at DESC 
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;

    values.push(limit, offset);

    const [countResult, postsResult] = await Promise.all([
      pool.query(countQuery, values.slice(0, -2)),
      pool.query(postsQuery, values)
    ]);

    return {
      posts: postsResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }
}