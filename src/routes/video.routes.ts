import { Router } from 'express';
import { VideoController } from '../controllers/video.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/videos:
 *   post:
 *     summary: Create a new video
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authenticateToken, VideoController.create);
router.get('/', authenticateToken, VideoController.getAll);
router.get('/:id', authenticateToken, VideoController.getById);
router.put('/:id', authenticateToken, VideoController.update);
router.delete('/:id', authenticateToken, VideoController.delete);

export default router;