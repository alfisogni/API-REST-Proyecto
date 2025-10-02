import { UserModel } from '../models/User';
import { RoleModel } from '../models/Role';
import { RefreshTokenModel } from '../models/RefreshToken';
import { hashPassword, comparePassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { LoginRequest, RegisterRequest, User, JWTPayload } from '../types';

export class AuthService {
  static async register(userData: RegisterRequest): Promise<{ user: User, accessToken: string, refreshToken: string }> {
    // Verificar si el usuario ya existe
    const existingUser = await UserModel.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('El usuario ya existe');
    }

    // Hash de la contraseña
    const password_hash = await hashPassword(userData.password);

    // Crear usuario
    const user = await UserModel.create({
      email: userData.email,
      password_hash,
      full_name: userData.full_name
    });

    // Asignar rol de usuario por defecto
    const userRole = await RoleModel.findByName('user');
    if (userRole) {
      await UserModel.assignRole(user.id, userRole.id);
    }

    // Obtener roles del usuario
    const roles = await UserModel.getUserRoles(user.id);

    // Generar tokens
    const tokenPayload: JWTPayload = {
      userId: user.id,
      email: user.email,
      roles
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshTokenValue = generateRefreshToken(tokenPayload);

    // Guardar refresh token
    await RefreshTokenModel.create({
      user_id: user.id,
      token: refreshTokenValue,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 días
    });

    return { user, accessToken, refreshToken: refreshTokenValue };
  }

  static async login(loginData: LoginRequest, ip?: string, deviceInfo?: string): Promise<{ user: User, accessToken: string, refreshToken: string }> {
    // Buscar usuario
    const user = await UserModel.findByEmail(loginData.email);
    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    // Verificar contraseña
    const isValidPassword = await comparePassword(loginData.password, user.password_hash);
    if (!isValidPassword) {
      throw new Error('Credenciales inválidas');
    }

    // Obtener roles del usuario
    const roles = await UserModel.getUserRoles(user.id);

    // Generar tokens
    const tokenPayload: JWTPayload = {
      userId: user.id,
      email: user.email,
      roles
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshTokenValue = generateRefreshToken(tokenPayload);

    // Guardar refresh token
    await RefreshTokenModel.create({
      user_id: user.id,
      token: refreshTokenValue,
      device_info: deviceInfo,
      ip,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 días
    });

    return { user, accessToken, refreshToken: refreshTokenValue };
  }

  static async refreshToken(refreshToken: string): Promise<{ accessToken: string, refreshToken: string }> {
    // Verificar refresh token en BD
    const tokenRecord = await RefreshTokenModel.findByToken(refreshToken);
    if (!tokenRecord) {
      throw new Error('Refresh token inválido');
    }

    // Verificar si el token no ha expirado
    if (new Date() > tokenRecord.expires_at) {
      await RefreshTokenModel.revokeToken(refreshToken);
      throw new Error('Refresh token expirado');
    }

    try {
      // Verificar el token JWT
      const decoded = verifyRefreshToken(refreshToken);

      // Obtener roles actualizados del usuario
      const roles = await UserModel.getUserRoles(decoded.userId);

      // Generar nuevos tokens
      const tokenPayload: JWTPayload = {
        userId: decoded.userId,
        email: decoded.email,
        roles
      };

      const newAccessToken = generateAccessToken(tokenPayload);
      const newRefreshToken = generateRefreshToken(tokenPayload);

      // Revocar el token anterior
      await RefreshTokenModel.revokeToken(refreshToken);

      // Crear nuevo refresh token
      await RefreshTokenModel.create({
        user_id: decoded.userId,
        token: newRefreshToken,
        device_info: tokenRecord.device_info,
        ip: tokenRecord.ip,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 días
      });

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      await RefreshTokenModel.revokeToken(refreshToken);
      throw new Error('Refresh token inválido');
    }
  }

  static async logout(refreshToken: string): Promise<void> {
    await RefreshTokenModel.revokeToken(refreshToken);
  }

  static async logoutAll(userId: string): Promise<void> {
    await RefreshTokenModel.revokeAllUserTokens(userId);
  }
}