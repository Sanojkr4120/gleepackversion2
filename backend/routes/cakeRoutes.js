import express from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';
import {
  getCakes,
  createCake,
  updateCake,
  deleteCake
} from '../controllers/cakeController.js';

const router = express.Router();

router.route('/')
  .get(getCakes)
  .post(protect, adminOnly, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), createCake);

router.route('/:id')
  .put(protect, adminOnly, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), updateCake)
  .delete(protect, adminOnly, deleteCake);

export default router;
