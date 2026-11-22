import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: ['bouquets', 'luxury', 'petals', 'wholesale', 'general'],
      default: 'bouquets',
    },
    price: {
      type: Number,
      required: [true, 'Retail price is required'],
      min: 0,
    },
    wholesalePrice: {
      type: Number,
      required: [true, 'Wholesale price is required'],
      min: 0,
    },
    minWholesaleQty: {
      type: Number,
      default: 100,
      min: 1,
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      default: 500, // Daily harvest capacity reference (500–1000 stems)
      min: 0,
    },
    unit: {
      type: String,
      default: 'stems', // 'stems' | 'kg' | 'crate' | 'bunch'
    },
    image: {
      type: String,
      required: [true, 'Product image URL is required'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
    },
    // Helpful extra fields for Sisodiya Farm Roses
    tagline: {
      type: String,
      default: '',
    },
    badge: {
      type: String,
      default: 'Farm Fresh',
    },
    stemsCount: {
      type: Number,
      default: 20,
    },
    stemLengths: {
      type: [String],
      default: ['50cm', '60cm Royal', '70cm Estate'],
    },
    harvestTime: {
      type: String,
      default: '5:00 AM Dawn Harvest',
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

// Virtual for ID mapping
productSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;
  },
});

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;
