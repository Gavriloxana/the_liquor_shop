const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
    },
    countInStock: {
      type: Number,
      min: 0,
    },
    alcoholPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    category: {
      type: String,
      enum: ['beer', 'wine', 'whisky', 'vodka', 'rum', 'man', 'other'],
      default: 'other',
    },
    imageUrl: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Product', productSchema);


