import mongoose from 'mongoose';

const cakeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  video: {
    type: String,
    required: false,
  },
  category: {
    type: String,
    required: true,
    enum: ['Veg', 'Non-Veg', 'Eggless'],
    default: 'Veg'
  },
  weight: {
    type: String, // e.g., '500g', '1kg'
    required: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
});

export default mongoose.model('Cake', cakeSchema);
