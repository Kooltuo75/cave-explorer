import { Router } from 'express';
import {
  getAllCaves,
  getCaveById,
  findCavesNearby,
  createCave,
  getFeatures
} from '../controllers/caveController';

const router = Router();

router.get('/', getAllCaves);
router.get('/nearby', findCavesNearby);
router.get('/features', getFeatures);
router.get('/:id', getCaveById);
router.post('/', createCave);

export default router;
