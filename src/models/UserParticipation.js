// src/models/UserParticipation.js
import mongoose from 'mongoose';

const UserParticipationSchema = new mongoose.Schema({
    userid: { type: String, required: true },
    contestId: { type: Number, required: true },
    contestName: { type: String, required: true },
    platform: { type: String, required: true },
    participatedAt: { type: Date, default: Date.now },
});

// Prevent duplicate participation entries for the same user + contest
UserParticipationSchema.index({ userid: 1, contestId: 1 }, { unique: true });

export default mongoose.models.UserParticipation ||
    mongoose.model('UserParticipation', UserParticipationSchema);
