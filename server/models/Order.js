import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: false,
  },
  name: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  price: {
    type: Number,
    required: true,
  },
  unit: {
    type: String,
    default: 'stems',
  },
  stemLength: {
    type: String,
    default: 'Standard',
  },
});

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
      default: () => `SFR-${Math.floor(100000 + Math.random() * 900000)}`,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      default: null,
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      required: [true, 'Delivery address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      default: 'Jaipur',
    },
    pincode: {
      type: String,
      trim: true,
      default: '',
    },
    orderType: {
      type: String,
      required: true,
      enum: ['retail', 'wholesale'],
      default: 'retail',
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Razorpay', 'COD', 'Cash on Farm Delivery / UPI', 'Direct UPI'],
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending Verification', 'Paid', 'COD', 'Rejected (Fake UTR)'],
      default: function () {
        return this.paymentMethod === 'COD' ? 'COD' : 'Pending Verification';
      },
    },
    utrNumber: {
      type: String,
      trim: true,
      default: '',
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      default: '',
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      default: '',
    },
    paymentVerifiedAt: {
      type: Date,
      default: null,
    },
    paymentVerifiedBy: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Dispatched', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    deliveryDate: {
      type: String,
      default: () => new Date(Date.now() + 86400000).toISOString().split('T')[0],
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Format output
orderSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;
  },
});

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export default Order;
