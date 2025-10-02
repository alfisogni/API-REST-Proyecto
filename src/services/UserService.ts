import { UserModel } from '../models/User';
import { RoleModel } from '../models/Role';
import { hashPassword } from '../utils/password';
import { User, PaginationParams } from '../types';

export class UserService {
  static async getAllUsers(pagination: PaginationParams): Promise<{ users: User[], total: number, totalPages: number }> {
    const { users, total } = await UserModel.findAll(pagination.offset, pagination.limit);
    const totalPages = Math.ceil(total / pagination.limit);

    return { users, total, totalPages };
  }

  static async getUserById(id: string): Promise<User | null> {
    return await UserModel.findById(id);
  }

  static async getUserByEmail(email: string): Promise<User | null> {
    return await UserModel.findByEmail(email);
  }

  static async createUser(userData: Partial<User>): Promise<User> {
    if (userData.password_hash) {
      userData.password_hash = await hashPassword(userData.password_hash);
    }
    return await UserModel.create(userData);
  }

  static async updateUser(id: string, userData: Partial<User>): Promise<User | null> {
    if (userData.password_hash) {
      userData.password_hash = await hashPassword(userData.password_hash);
    }
    return await UserModel.update(id, userData);
  }

  static async deleteUser(id: string): Promise<boolean> {
    return await UserModel.delete(id);
  }

  static async getUserRoles(userId: string): Promise<string[]> {
    return await UserModel.getUserRoles(userId);
  }

  static async assignUserRole(userId: string, roleName: string): Promise<void> {
    const role = await RoleModel.findByName(roleName);
    if (!role) {
      throw new Error('Rol no encontrado');
    }

    await UserModel.assignRole(userId, role.id);
  }

  static async removeUserRole(userId: string, roleName: string): Promise<void> {
    const role = await RoleModel.findByName(roleName);
    if (!role) {
      throw new Error('Rol no encontrado');
    }

    await UserModel.removeRole(userId, role.id);
  }
}