import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Please provide your phone number'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    accountType: {
      type: String,
      enum: ['retail', 'wholesale'],
      default: 'retail',
    },
    businessName: {
      type: String,
      trim: true,
      default: '',
    },
    savedAddress: {
      street: { type: String, default: '' },
      city: { type: String, default: 'Dungarpur' },
      pincode: { type: String, default: '314001' },
    },
  },
  {
    timestamps: true,
  }
);

// Method to verify password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Format output
userSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret.password;
  },
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
