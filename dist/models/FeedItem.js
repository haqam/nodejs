import mongoose, { Schema } from 'mongoose';
const feedItemSchema = new Schema({
    itemKey: { type: String, required: true, unique: true, index: true },
    type: { type: String, enum: ['quran', 'hadith'], required: true, index: true },
    textIndopak: { type: String, required: true },
    textUthmani: { type: String, default: '' },
    transliteration: { type: String, default: '' },
    translation: { type: String, required: true },
    translationSource: { type: String, default: 'Saheeh International' },
    reference: { type: String, required: true },
    surahNumber: { type: Number },
    ayahNumber: { type: Number },
    globalAyahNumber: { type: Number },
    surahName: { type: String },
    surahArabicName: { type: String },
    hadithCollection: { type: String },
    hadithNumber: { type: String },
    narrator: { type: String },
    grade: { type: String },
    audioUrl: { type: String, default: '' },
    topic: { type: String, required: true, index: true },
    tags: { type: [String], default: [], index: true },
    contextNote: { type: String, default: '' },
    theme: {
        type: String,
        enum: ['emerald', 'midnight', 'amber', 'sapphire', 'plum', 'cedar', 'teal'],
        default: 'emerald',
    },
    likesCount: { type: Number, default: 0 },
    bookmarksCount: { type: Number, default: 0 },
    sharesCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
}, { timestamps: true });
feedItemSchema.index({ type: 1, topic: 1 });
feedItemSchema.index({ translation: 'text', reference: 'text', topic: 'text', tags: 'text' });
export const FeedItemModel = mongoose.models['FeedItem'] || mongoose.model('FeedItem', feedItemSchema);
//# sourceMappingURL=FeedItem.js.map