import { Request, Response } from 'express';
import { PostService } from '../services/PostService';
import { getPagination } from '../utils/helpers';
import { ApiResponse } from '../types';

export class PostController {
  static async getAllPosts(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const status = req.query.status as string;
      const authorId = req.query.authorId as string;

      const pagination = getPagination(page, limit);
      const filters = { search, status, authorId };

      const result = await PostService.getAllPosts(pagination, filters);

      const response: ApiResponse = {
        success: true,
        message: 'Posts obtenidos exitosamente',
        data: result.posts,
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
        message: error.message || 'Error al obtener posts'
      };
      res.status(500).json(response);
    }
  }

  static async getPostById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const post = await PostService.getPostById(id);

      if (!post) {
        const response: ApiResponse = {
          success: false,
          message: 'Post no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Post obtenido exitosamente',
        data: post
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al obtener post'
      };
      res.status(500).json(response);
    }
  }

  static async getPostBySlug(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;
      const post = await PostService.getPostBySlug(slug);

      if (!post) {
        const response: ApiResponse = {
          success: false,
          message: 'Post no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Post obtenido exitosamente',
        data: post
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al obtener post'
      };
      res.status(500).json(response);
    }
  }

  static async createPost(req: Request, res: Response): Promise<void> {
    try {
      const postData = {
        ...req.body,
        author_id: req.user?.userId
      };

      const post = await PostService.createPost(postData);

      const response: ApiResponse = {
        success: true,
        message: 'Post creado exitosamente',
        data: post
      };

      res.status(201).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al crear post'
      };
      res.status(400).json(response);
    }
  }

  static async updatePost(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const postData = req.body;

      // Verificar que el usuario es el autor o admin
      const existingPost = await PostService.getPostById(id);
      if (!existingPost) {
        const response: ApiResponse = {
          success: false,
          message: 'Post no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const isAuthor = existingPost.author_id === req.user?.userId;
      const isAdmin = req.user?.roles.includes('admin');

      if (!isAuthor && !isAdmin) {
        const response: ApiResponse = {
          success: false,
          message: 'No tienes permisos para editar este post'
        };
        res.status(403).json(response);
        return;
      }

      const post = await PostService.updatePost(id, postData);

      const response: ApiResponse = {
        success: true,
        message: 'Post actualizado exitosamente',
        data: post
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al actualizar post'
      };
      res.status(400).json(response);
    }
  }

  static async deletePost(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Verificar que el usuario es el autor o admin
      const existingPost = await PostService.getPostById(id);
      if (!existingPost) {
        const response: ApiResponse = {
          success: false,
          message: 'Post no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const isAuthor = existingPost.author_id === req.user?.userId;
      const isAdmin = req.user?.roles.includes('admin');

      if (!isAuthor && !isAdmin) {
        const response: ApiResponse = {
          success: false,
          message: 'No tienes permisos para eliminar este post'
        };
        res.status(403).json(response);
        return;
      }

      const deleted = await PostService.deletePost(id);

      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: 'Post no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Post eliminado exitosamente'
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Error al eliminar post'
      };
      res.status(500).json(response);
    }
  }

  static async getMyPosts(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const pagination = getPagination(page, limit);

      const userId = req.user?.userId;
      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'Usuario no autenticado'
        };
        res.status(401).json(response);
        return;
      }

      const result = await PostService.getPostsByAuthor(userId, pagination);

      const response: ApiResponse = {
        success: true,
        message: 'Posts del usuario obtenidos exitosamente',
        data: result.posts,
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
        message: error.message || 'Error al obtener posts del usuario'
      };
      res.status(500).json(response);
    }
  }
}