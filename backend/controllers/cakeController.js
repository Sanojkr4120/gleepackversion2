import Cake from '../models/Cake.js';
import asyncHandler from 'express-async-handler';

// @desc    Fetch all cakes
// @route   GET /api/cakes
// @access  Public
const getCakes = asyncHandler(async (req, res) => {
  const cakes = await Cake.find({});
  res.json(cakes);
});

// @desc    Create a cake
// @route   POST /api/cakes
// @access  Private/Admin
const createCake = asyncHandler(async (req, res) => {
  const { name, price, description, category, weight, imageUrl, videoUrl } = req.body;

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

  const cake = new Cake({
    name,
    price,
    description,
    image,
    video,
    category,
    weight,
  });

  const createdCake = await cake.save();
  res.status(201).json(createdCake);
});

// @desc    Update a cake
// @route   PUT /api/cakes/:id
// @access  Private/Admin
const updateCake = asyncHandler(async (req, res) => {
  const { name, price, description, category, weight, isActive, imageUrl, videoUrl } = req.body;

  const cake = await Cake.findById(req.params.id);

  if (cake) {
    cake.name = name || cake.name;
    cake.price = price || cake.price;
    cake.description = description || cake.description;
    cake.category = category || cake.category;
    cake.weight = weight || cake.weight;

    if (req.files && req.files.image) {
      cake.image = req.files.image[0].path;
    } else if (imageUrl) {
      cake.image = imageUrl;
    }

    if (req.files && req.files.video) {
      cake.video = req.files.video[0].path;
    } else if (videoUrl) {
      cake.video = videoUrl;
    }

    if (isActive !== undefined) {
      cake.isActive = isActive;
    }

    const updatedCake = await cake.save();
    res.json(updatedCake);
  } else {
    res.status(404);
    throw new Error('Cake not found');
  }
});

// @desc    Delete a cake
// @route   DELETE /api/cakes/:id
// @access  Private/Admin
const deleteCake = asyncHandler(async (req, res) => {
  const cake = await Cake.findById(req.params.id);

  if (cake) {
    await cake.deleteOne();
    res.json({ message: 'Cake removed' });
  } else {
    res.status(404);
    throw new Error('Cake not found');
  }
});

export { getCakes, createCake, updateCake, deleteCake };
