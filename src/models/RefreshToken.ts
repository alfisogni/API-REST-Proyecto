import pool from '../config/database';
import { RefreshToken } from '../types';

export class RefreshTokenModel {
  static async create(tokenData: Partial<RefreshToken>): Promise<RefreshToken> {
    const query = `
      INSERT INTO refresh_tokens (user_id, token, device_info, ip, expires_at)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [
      tokenData.user_id,
      tokenData.token,
      tokenData.device_info,
      tokenData.ip,
      tokenData.expires_at
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByToken(token: string): Promise<RefreshToken | null> {
    const query = 'SELECT * FROM refresh_tokens WHERE token = $1 AND is_revoked = false';
    const result = await pool.query(query, [token]);
    return result.rows[0] || null;
  }

  static async revokeToken(token: string): Promise<boolean> {
    const query = 'UPDATE refresh_tokens SET is_revoked = true WHERE token = $1';
    const result = await pool.query(query, [token]);
    return (result.rowCount || 0) > 0;
  }

  static async revokeAllUserTokens(userId: string): Promise<boolean> {
    const query = 'UPDATE refresh_tokens SET is_revoked = true WHERE user_id = $1';
    const result = await pool.query(query, [userId]);
    return (result.rowCount || 0) > 0;
  }

  static async deleteExpiredTokens(): Promise<number> {
    const query = 'DELETE FROM refresh_tokens WHERE expires_at < NOW()';
    const result = await pool.query(query);
    return result.rowCount || 0;
  }
}