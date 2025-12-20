import mongoose from 'mongoose';

const dailyUsedItemSchema = new mongoose.Schema({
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
    default: 'Daily Essentials'
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
});

export default mongoose.model('DailyUsedItem', dailyUsedItemSchema);
