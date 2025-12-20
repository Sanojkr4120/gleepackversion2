import express from 'express';
import {
  getDailyUsedItems,
  createDailyUsedItem,
  updateDailyUsedItem,
  deleteDailyUsedItem,
} from '../controllers/dailyUsedItemController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.route('/')
  .get(getDailyUsedItems)
  .post(protect, adminOnly, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), createDailyUsedItem);

router.route('/:id')
  .put(protect, adminOnly, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), updateDailyUsedItem)
  .delete(protect, adminOnly, deleteDailyUsedItem);

export default router;
