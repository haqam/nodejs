import { Router } from 'express';
import { changeReaction, incrementShare, withUser } from '../db/mysqlStore.js';
import { DEFAULT_PREFERENCES } from '../db/storeTypes.js';
function getClientId(req) {
    const header = req.header('x-client-id')?.trim();
    if (header && header.length >= 4 && header.length <= 128)
        return header;
    return 'default-guest';
}
export function createLibraryRouter() {
    const router = Router();
    router.get('/library', async (req, res) => {
        try {
            const user = await withUser(getClientId(req), async (state) => state);
            return res.json(user);
        }
        catch (err) {
            return res.status(500).json({ error: err.message });
        }
    });
    router.post('/library/like', async (req, res) => {
        try {
            const itemKey = String(req.body?.itemKey ?? '').trim();
            if (!itemKey)
                return res.status(400).json({ error: 'itemKey is required' });
            const result = await changeReaction(getClientId(req), itemKey, 'like');
            return res.json({ itemKey, liked: result.active, likesCount: result.count, likedKeys: result.keys });
        }
        catch (err) {
            return res.status(500).json({ error: err.message });
        }
    });
    router.post('/library/bookmark', async (req, res) => {
        try {
            const itemKey = String(req.body?.itemKey ?? '').trim();
            if (!itemKey)
                return res.status(400).json({ error: 'itemKey is required' });
            const result = await changeReaction(getClientId(req), itemKey, 'bookmark');
            return res.json({ itemKey, bookmarked: result.active, bookmarksCount: result.count, bookmarkedKeys: result.keys });
        }
        catch (err) {
            return res.status(500).json({ error: err.message });
        }
    });
    router.post('/library/share', async (req, res) => {
        try {
            const itemKey = String(req.body?.itemKey ?? '').trim();
            if (!itemKey)
                return res.status(400).json({ error: 'itemKey is required' });
            return res.json({ itemKey, sharesCount: await incrementShare(itemKey) });
        }
        catch (err) {
            return res.status(500).json({ error: err.message });
        }
    });
    router.put('/library/note', async (req, res) => {
        try {
            const itemKey = String(req.body?.itemKey ?? '').trim();
            const text = String(req.body?.text ?? '').trim();
            if (!itemKey)
                return res.status(400).json({ error: 'itemKey is required' });
            const notes = await withUser(getClientId(req), async (user) => {
                user.notes = user.notes.filter((note) => note.itemKey !== itemKey);
                if (text)
                    user.notes.push({ itemKey, text, updatedAt: new Date().toISOString() });
                return user.notes;
            });
            return res.json({ notes });
        }
        catch (err) {
            return res.status(500).json({ error: err.message });
        }
    });
    router.put('/library/preferences', async (req, res) => {
        try {
            const incoming = (req.body ?? {});
            const patch = {};
            if (incoming.arabicFont && ['noorehuda', 'alqalam', 'scheherazade'].includes(incoming.arabicFont)) {
                patch.arabicFont = incoming.arabicFont;
            }
            if (typeof incoming.arabicSize === 'number') {
                patch.arabicSize = Math.min(52, Math.max(22, Math.round(incoming.arabicSize)));
            }
            if (typeof incoming.showTranslation === 'boolean')
                patch.showTranslation = incoming.showTranslation;
            if (typeof incoming.showTransliteration === 'boolean')
                patch.showTransliteration = incoming.showTransliteration;
            if (typeof incoming.autoPlayAudio === 'boolean')
                patch.autoPlayAudio = incoming.autoPlayAudio;
            if (typeof incoming.reciterId === 'string' && incoming.reciterId.trim())
                patch.reciterId = incoming.reciterId.trim();
            const preferences = await withUser(getClientId(req), async (user) => {
                user.preferences = { ...DEFAULT_PREFERENCES, ...user.preferences, ...patch };
                return user.preferences;
            });
            return res.json({ preferences });
        }
        catch (err) {
            return res.status(500).json({ error: err.message });
        }
    });
    return router;
}
//# sourceMappingURL=library.js.map