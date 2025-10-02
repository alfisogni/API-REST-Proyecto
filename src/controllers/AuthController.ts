import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { ApiResponse } from '../types';

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, full_name } = req.body;

      const result = await AuthService.register({ email, password, full_name });

      const response: ApiResponse = {
        success: true,
        message: 'Usuario registrado exitosamente',
        data: {
          user: {
            id: result.user.id,
            email: result.user.email,
            full_name: result.user.full_name,
            is_active: result.user.is_active,
            created_at: result.user.created_at
          },
          accessToken: result.accessToken,
          refreshToken: result.refreshToken
        }
      };

      res.status(201).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error en el registro'
      };
      res.status(400).json(response);
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const ip = req.ip;
      const deviceInfo = req.get('User-Agent');

      const result = await AuthService.login({ email, password }, ip, deviceInfo);

      const response: ApiResponse = {
        success: true,
        message: 'Login exitoso',
        data: {
          user: {
            id: result.user.id,
            email: result.user.email,
            full_name: result.user.full_name,
            is_active: result.user.is_active,
            created_at: result.user.created_at
          },
          accessToken: result.accessToken,
          refreshToken: result.refreshToken
        }
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error en el login'
      };
      res.status(401).json(response);
    }
  }

  static async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        const response: ApiResponse = {
          success: false,
          message: 'Refresh token requerido'
        };
        res.status(400).json(response);
        return;
      }

      const result = await AuthService.refreshToken(refreshToken);

      const response: ApiResponse = {
        success: true,
        message: 'Tokens renovados exitosamente',
        data: result
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al renovar tokens'
      };
      res.status(401).json(response);
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        await AuthService.logout(refreshToken);
      }

      const response: ApiResponse = {
        success: true,
        message: 'Logout exitoso'
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error en el logout'
      };
      res.status(400).json(response);
    }
  }

  static async logoutAll(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'Usuario no autenticado'
        };
        res.status(401).json(response);
        return;
      }

      await AuthService.logoutAll(userId);

      const response: ApiResponse = {
        success: true,
        message: 'Logout de todos los dispositivos exitoso'
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error en el logout'
      };
      res.status(400).json(response);
    }
  }

  static async me(req: Request, res: Response): Promise<void> {
    try {
      const response: ApiResponse = {
        success: true,
        message: 'Información del usuario',
        data: {
          user: req.user
        }
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al obtener información del usuario'
      };
      res.status(400).json(response);
    }
  }
}