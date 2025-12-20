import asyncHandler from 'express-async-handler';
import DailyUsedItem from '../models/DailyUsedItem.js';

// @desc    Get all daily used items
// @route   GET /api/daily-used
// @access  Public
const getDailyUsedItems = asyncHandler(async (req, res) => {
  const items = await DailyUsedItem.find({});
  res.json(items);
});

// @desc    Create a daily used item
// @route   POST /api/daily-used
// @access  Private/Admin
const createDailyUsedItem = asyncHandler(async (req, res) => {
  const { name, price, description, category, imageUrl, videoUrl } = req.body;
  
  let image = imageUrl;
  if (req.files && req.files.image) {
    image = req.files.image[0].path;
  }

  let video = videoUrl;
  if (req.files && req.files.video) {
    video = req.files.video[0].path;
  }

  if (!name || !price || !description || !image) {
    res.status(400);
    throw new Error('Please provide all fields including an image (file or URL)');
  }

  const item = await DailyUsedItem.create({
    name,
    price,
    description,
    image,
    video,
    category
  });

  res.status(201).json(item);
});

// @desc    Update a daily used item
// @route   PUT /api/daily-used/:id
// @access  Private/Admin
const updateDailyUsedItem = asyncHandler(async (req, res) => {
  const { name, price, description, category, isAvailable, imageUrl, videoUrl } = req.body;
  const item = await DailyUsedItem.findById(req.params.id);

  if (item) {
    item.name = name || item.name;
    item.price = price || item.price;
    item.description = description || item.description;
    item.category = category || item.category;
    if (isAvailable !== undefined) item.isAvailable = isAvailable;
    
    if (req.files && req.files.image) {
      item.image = req.files.image[0].path;
    } else if (imageUrl) {
      item.image = imageUrl;
    }

    if (req.files && req.files.video) {
      item.video = req.files.video[0].path;
    } else if (videoUrl) {
      item.video = videoUrl;
    }

    const updatedItem = await item.save();
    res.json(updatedItem);
  } else {
    res.status(404);
    throw new Error('Item not found');
  }
});

// @desc    Delete a daily used item
// @route   DELETE /api/daily-used/:id
// @access  Private/Admin
const deleteDailyUsedItem = asyncHandler(async (req, res) => {
  const item = await DailyUsedItem.findById(req.params.id);

  if (item) {
    await item.deleteOne();
    res.json({ message: 'Item removed' });
  } else {
    res.status(404);
    throw new Error('Item not found');
  }
});

export { getDailyUsedItems, createDailyUsedItem, updateDailyUsedItem, deleteDailyUsedItem };
