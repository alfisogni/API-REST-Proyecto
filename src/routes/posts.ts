import { Router } from 'express';
import { body, param } from 'express-validator';
import { PostController } from '../controllers/PostController';
import { authenticateToken } from '../middleware/auth';
import { requireUser } from '../middleware/authorization';
import { handleValidationErrors } from '../middleware/validation';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Post:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         author_id:
 *           type: string
 *           format: uuid
 *         title:
 *           type: string
 *         slug:
 *           type: string
 *         content:
 *           type: string
 *         status:
 *           type: string
 *           enum: [draft, published, archived]
 *         metadata:
 *           type: object
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *     CreatePostRequest:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         title:
 *           type: string
 *         content:
 *           type: string
 *         status:
 *           type: string
 *           enum: [draft, published, archived]
 *         metadata:
 *           type: object
 */

/**
 * @swagger
 * /api/posts:
 *   get:
 *     summary: Obtener todos los posts
 *     tags: [Posts]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, published, archived]
 *       - in: query
 *         name: authorId
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lista de posts
 */
router.get('/', PostController.getAllPosts);

/**
 * @swagger
 * /api/posts/my:
 *   get:
 *     summary: Obtener mis posts
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Lista de posts del usuario
 *       401:
 *         description: No autorizado
 */
router.get('/my', authenticateToken, PostController.getMyPosts);

/**
 * @swagger
 * /api/posts/slug/{slug}:
 *   get:
 *     summary: Obtener post por slug
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Post encontrado
 *       404:
 *         description: Post no encontrado
 */
router.get('/slug/:slug',
  [
    param('slug').notEmpty().withMessage('Slug es requerido'),
    handleValidationErrors
  ],
  PostController.getPostBySlug
);

/**
 * @swagger
 * /api/posts/{id}:
 *   get:
 *     summary: Obtener post por ID
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Post encontrado
 *       404:
 *         description: Post no encontrado
 */
router.get('/:id',
  [
    param('id').isUUID().withMessage('ID de post inválido'),
    handleValidationErrors
  ],
  PostController.getPostById
);

/**
 * @swagger
 * /api/posts:
 *   post:
 *     summary: Crear nuevo post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePostRequest'
 *     responses:
 *       201:
 *         description: Post creado exitosamente
 *       400:
 *         description: Error de validación
 *       401:
 *         description: No autorizado
 */
router.post('/',
  authenticateToken,
  requireUser,
  [
    body('title').notEmpty().withMessage('El título es requerido'),
    body('content').optional().isString().withMessage('El contenido debe ser una cadena de texto'),
    body('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Estado inválido'),
    body('metadata').optional().isObject().withMessage('Metadata debe ser un objeto'),
    handleValidationErrors
  ],
  PostController.createPost
);

/**
 * @swagger
 * /api/posts/{id}:
 *   put:
 *     summary: Actualizar post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Post actualizado
 *       403:
 *         description: No tienes permisos para editar este post
 *       404:
 *         description: Post no encontrado
 */
router.put('/:id',
  authenticateToken,
  requireUser,
  [
    param('id').isUUID().withMessage('ID de post inválido'),
    body('title').optional().notEmpty().withMessage('El título no puede estar vacío'),
    body('content').optional().isString().withMessage('El contenido debe ser una cadena de texto'),
    body('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Estado inválido'),
    body('metadata').optional().isObject().withMessage('Metadata debe ser un objeto'),
    handleValidationErrors
  ],
  PostController.updatePost
);

/**
 * @swagger
 * /api/posts/{id}:
 *   delete:
 *     summary: Eliminar post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Post eliminado
 *       403:
 *         description: No tienes permisos para eliminar este post
 *       404:
 *         description: Post no encontrado
 */
router.delete('/:id',
  authenticateToken,
  requireUser,
  [
    param('id').isUUID().withMessage('ID de post inválido'),
    handleValidationErrors
  ],
  PostController.deletePost
);

export default router;