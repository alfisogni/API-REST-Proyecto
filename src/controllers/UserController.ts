import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { getPagination } from '../utils/helpers';
import { ApiResponse } from '../types';

export class UserController {
  static async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const pagination = getPagination(page, limit);

      const result = await UserService.getAllUsers(pagination);

      const response: ApiResponse = {
        success: true,
        message: 'Usuarios obtenidos exitosamente',
        data: result.users,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: result.total,
          totalPages: result.totalPages
        }
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al obtener usuarios'
      };
      res.status(500).json(response);
    }
  }

  static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await UserService.getUserById(id);

      if (!user) {
        const response: ApiResponse = {
          success: false,
          message: 'Usuario no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Usuario obtenido exitosamente',
        data: user
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al obtener usuario'
      };
      res.status(500).json(response);
    }
  }

  static async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;
      const user = await UserService.createUser(userData);

      const response: ApiResponse = {
        success: true,
        message: 'Usuario creado exitosamente',
        data: user
      };

      res.status(201).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al crear usuario'
      };
      res.status(400).json(response);
    }
  }

  static async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userData = req.body;

      const user = await UserService.updateUser(id, userData);

      if (!user) {
        const response: ApiResponse = {
          success: false,
          message: 'Usuario no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Usuario actualizado exitosamente',
        data: user
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al actualizar usuario'
      };
      res.status(400).json(response);
    }
  }

  static async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await UserService.deleteUser(id);

      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: 'Usuario no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Usuario eliminado exitosamente'
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al eliminar usuario'
      };
      res.status(500).json(response);
    }
  }

  static async getUserRoles(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const roles = await UserService.getUserRoles(id);

      const response: ApiResponse = {
        success: true,
        message: 'Roles del usuario obtenidos exitosamente',
        data: roles
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al obtener roles del usuario'
      };
      res.status(500).json(response);
    }
  }

  static async assignRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { roleName } = req.body;

      await UserService.assignUserRole(id, roleName);

      const response: ApiResponse = {
        success: true,
        message: 'Rol asignado exitosamente'
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al asignar rol'
      };
      res.status(400).json(response);
    }
  }

  static async removeRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { roleName } = req.body;

      await UserService.removeUserRole(id, roleName);

      const response: ApiResponse = {
        success: true,
        message: 'Rol removido exitosamente'
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al remover rol'
      };
      res.status(400).json(response);
    }
  }
}