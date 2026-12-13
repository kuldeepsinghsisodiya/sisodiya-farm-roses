import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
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
    location: {
      type: String,
      trim: true,
      default: 'Dungarpur',
    },
    eventType: {
      type: String,
      enum: ['Wedding / Event', 'Temple / Daily', 'Florist Bulk', 'Other'],
      default: 'Wedding / Event',
    },
    estimatedQty: {
      type: String,
      trim: true,
      default: '',
    },
    eventDate: {
      type: String,
      trim: true,
      default: '',
    },
    quotedAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ['New Inquiry', 'Rate Quoted', 'Advance Paid', 'Delivered', 'Lost'],
      default: 'New Inquiry',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

leadSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;
  },
});

export const Lead = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
export default Lead;
