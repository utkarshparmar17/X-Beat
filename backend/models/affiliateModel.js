import mongoose from 'mongoose';

const affiliateSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    website: {
      type: String,
      default: "",
    },
    socialMedia: {
      type: String,
      default: "",
    },
    referralCode: {
      type: String,
      unique: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    commissionRate: {
      type: Number,
      default: 10, // 10%
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    totalReferrals: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Generate unique referral code before saving
affiliateSchema.pre('save', function(next) {
  if (!this.referralCode) {
    this.referralCode = this.name.toLowerCase().replace(/\s+/g, '-') + '-' + Math.random().toString(36).substr(2, 9);
  }
  next();
});

const Affiliate = mongoose.model('Affiliate', affiliateSchema);

export default Affiliate;