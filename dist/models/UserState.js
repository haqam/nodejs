import mongoose, { Schema } from 'mongoose';
const userNoteSchema = new Schema({
    itemKey: { type: String, required: true },
    text: { type: String, required: true },
    updatedAt: { type: Date, default: Date.now },
}, { _id: false });
const userStateSchema = new Schema({
    clientId: { type: String, required: true, unique: true, index: true },
    likedKeys: { type: [String], default: [] },
    bookmarkedKeys: { type: [String], default: [] },
    notes: { type: [userNoteSchema], default: [] },
    preferences: {
        arabicFont: { type: String, enum: ['noorehuda', 'alqalam', 'scheherazade'], default: 'noorehuda' },
        arabicSize: { type: Number, default: 32, min: 22, max: 52 },
        showTranslation: { type: Boolean, default: true },
        showTransliteration: { type: Boolean, default: false },
        autoPlayAudio: { type: Boolean, default: false },
        reciterId: { type: String, default: 'ar.alafasy' },
    },
}, { timestamps: true });
export const UserStateModel = mongoose.models['UserState'] || mongoose.model('UserState', userStateSchema);
//# sourceMappingURL=UserState.js.map