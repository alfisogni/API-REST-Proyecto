import { PostModel } from '../models/Post';
import { createSlug } from '../utils/helpers';
import { Post, PaginationParams } from '../types';

export class PostService {
  static async getAllPosts(
    pagination: PaginationParams,
    filters: {
      authorId?: string;
      status?: string;
      search?: string;
    } = {}
  ): Promise<{ posts: Post[], total: number, totalPages: number }> {
    const { posts, total } = await PostModel.findAll(
      pagination.offset,
      pagination.limit,
      filters.authorId,
      filters.status,
      filters.search
    );
    const totalPages = Math.ceil(total / pagination.limit);

    return { posts, total, totalPages };
  }

  static async getPostById(id: string): Promise<Post | null> {
    return await PostModel.findById(id);
  }

  static async getPostBySlug(slug: string): Promise<Post | null> {
    return await PostModel.findBySlug(slug);
  }

  static async createPost(postData: Partial<Post>): Promise<Post> {
    // Generar slug si no existe
    if (!postData.slug && postData.title) {
      let baseSlug = createSlug(postData.title);
      let slug = baseSlug;
      let counter = 1;

      // Verificar que el slug sea único
      while (await PostModel.findBySlug(slug)) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      postData.slug = slug;
    }

    return await PostModel.create(postData);
  }

  static async updatePost(id: string, postData: Partial<Post>): Promise<Post | null> {
    // Si se actualiza el título, actualizar también el slug
    if (postData.title) {
      const existingPost = await PostModel.findById(id);
      if (existingPost && existingPost.title !== postData.title) {
        let baseSlug = createSlug(postData.title);
        let slug = baseSlug;
        let counter = 1;

        // Verificar que el slug sea único (excepto el post actual)
        let existingSlugPost = await PostModel.findBySlug(slug);
        while (existingSlugPost && existingSlugPost.id !== id) {
          slug = `${baseSlug}-${counter}`;
          counter++;
          existingSlugPost = await PostModel.findBySlug(slug);
        }

        postData.slug = slug;
      }
    }

    return await PostModel.update(id, postData);
  }

  static async deletePost(id: string): Promise<boolean> {
    return await PostModel.delete(id);
  }

  static async getPostsByAuthor(
    authorId: string,
    pagination: PaginationParams
  ): Promise<{ posts: Post[], total: number, totalPages: number }> {
    const { posts, total } = await PostModel.findAll(
      pagination.offset,
      pagination.limit,
      authorId
    );
    const totalPages = Math.ceil(total / pagination.limit);

    return { posts, total, totalPages };
  }
}