import { Router } from 'express';
import { body, param } from 'express-validator';
import { UserController } from '../controllers/UserController';
import { authenticateToken } from '../middleware/auth';
import { requireAdmin } from '../middleware/authorization';
import { handleValidationErrors } from '../middleware/validation';

const router = Router();

// Todas las rutas de usuarios requieren autenticación
router.use(authenticateToken);

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateUserRequest:
 *       type: object
 *       required:
 *         - email
 *         - password_hash
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         password_hash:
 *           type: string
 *         full_name:
 *           type: string
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Obtener todos los usuarios (solo admin)
 *     tags: [Users]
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
 *         description: Lista de usuarios
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get('/', requireAdmin, UserController.getAllUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Obtener usuario por ID (solo admin)
 *     tags: [Users]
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
 *         description: Usuario encontrado
 *       404:
 *         description: Usuario no encontrado
 */
router.get('/:id',
  [
    param('id').isUUID().withMessage('ID de usuario inválido'),
    handleValidationErrors
  ],
  requireAdmin,
  UserController.getUserById
);

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Crear nuevo usuario (solo admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *       400:
 *         description: Error de validación
 */
router.post('/',
  [
    body('email').isEmail().withMessage('Email inválido'),
    body('password_hash').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('full_name').optional().isString().withMessage('El nombre debe ser una cadena de texto'),
    handleValidationErrors
  ],
  requireAdmin,
  UserController.createUser
);

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Actualizar usuario (solo admin)
 *     tags: [Users]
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
 *         description: Usuario actualizado
 *       404:
 *         description: Usuario no encontrado
 */
router.put('/:id',
  [
    param('id').isUUID().withMessage('ID de usuario inválido'),
    body('email').optional().isEmail().withMessage('Email inválido'),
    body('password_hash').optional().isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('full_name').optional().isString().withMessage('El nombre debe ser una cadena de texto'),
    body('is_active').optional().isBoolean().withMessage('is_active debe ser un booleano'),
    handleValidationErrors
  ],
  requireAdmin,
  UserController.updateUser
);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Eliminar usuario (solo admin)
 *     tags: [Users]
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
 *         description: Usuario eliminado
 *       404:
 *         description: Usuario no encontrado
 */
router.delete('/:id',
  [
    param('id').isUUID().withMessage('ID de usuario inválido'),
    handleValidationErrors
  ],
  requireAdmin,
  UserController.deleteUser
);

/**
 * @swagger
 * /api/users/{id}/roles:
 *   get:
 *     summary: Obtener roles del usuario (solo admin)
 *     tags: [Users]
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
 *         description: Roles del usuario
 */
router.get('/:id/roles',
  [
    param('id').isUUID().withMessage('ID de usuario inválido'),
    handleValidationErrors
  ],
  requireAdmin,
  UserController.getUserRoles
);

/**
 * @swagger
 * /api/users/{id}/roles:
 *   post:
 *     summary: Asignar rol al usuario (solo admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roleName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Rol asignado exitosamente
 */
router.post('/:id/roles',
  [
    param('id').isUUID().withMessage('ID de usuario inválido'),
    body('roleName').notEmpty().withMessage('Nombre del rol es requerido'),
    handleValidationErrors
  ],
  requireAdmin,
  UserController.assignRole
);

/**
 * @swagger
 * /api/users/{id}/roles:
 *   delete:
 *     summary: Remover rol del usuario (solo admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roleName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Rol removido exitosamente
 */
router.delete('/:id/roles',
  [
    param('id').isUUID().withMessage('ID de usuario inválido'),
    body('roleName').notEmpty().withMessage('Nombre del rol es requerido'),
    handleValidationErrors
  ],
  requireAdmin,
  UserController.removeRole
);

export default router;