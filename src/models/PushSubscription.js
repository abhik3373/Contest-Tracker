import mongoose from 'mongoose';

const PushSubscriptionSchema = new mongoose.Schema({
  userid: { type: String, required: true },
  email: { type: String },
  subscription: {
    endpoint: { type: String, required: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
  },
  createdAt: { type: Date, default: Date.now },
});

PushSubscriptionSchema.index({ userid: 1, 'subscription.endpoint': 1 }, { unique: true });

export default mongoose.models.PushSubscription ||
  mongoose.model('PushSubscription', PushSubscriptionSchema);
