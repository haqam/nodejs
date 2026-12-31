import { Router } from 'express';
import { RECITERS } from '../config.js';
import { pool } from '../db/connection.js';
import { getItem, listItems } from '../db/mysqlStore.js';
import { TOPICS } from '../db/seedManifest.js';
export function createFeedRouter() {
    const router = Router();
    router.get('/health', async (_req, res) => {
        try {
            await pool.query('SELECT 1');
            res.json({
                ok: true,
                storage: 'mysql',
                script: 'indopak',
                timestamp: new Date().toISOString(),
            });
        }
        catch (err) {
            console.error('[DB] Health check failed:', err);
            res.status(503).json({ ok: false, storage: 'mysql' });
        }
    });
    router.get('/topics', async (_req, res) => {
        try {
            const counts = {};
            for (const item of await listItems())
                counts[item.topic] = (counts[item.topic] ?? 0) + 1;
            res.json({
                topics: TOPICS.map((t) => ({ ...t, count: counts[t.id] ?? 0 })),
                reciters: RECITERS,
            });
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    router.get('/feed', async (req, res) => {
        try {
            const type = String(req.query['type'] ?? 'all').toLowerCase();
            const topic = String(req.query['topic'] ?? '').trim().toLowerCase();
            const q = String(req.query['q'] ?? '').trim().toLowerCase();
            const shuffle = String(req.query['shuffle'] ?? 'false') === 'true';
            const limit = Math.min(Math.max(Number(req.query['limit'] ?? 20), 1), 100);
            const offset = Math.max(Number(req.query['offset'] ?? 0), 0);
            let filtered = await listItems();
            if (type === 'quran' || type === 'hadith')
                filtered = filtered.filter((item) => item.type === type);
            if (topic && topic !== 'all')
                filtered = filtered.filter((item) => item.topic.toLowerCase() === topic);
            if (q) {
                filtered = filtered.filter((item) => item.translation.toLowerCase().includes(q) ||
                    item.reference.toLowerCase().includes(q) ||
                    item.topic.toLowerCase().includes(q) ||
                    item.tags.some((tag) => tag.toLowerCase().includes(q)) ||
                    (item.contextNote ?? '').toLowerCase().includes(q) ||
                    (item.surahName ?? '').toLowerCase().includes(q) ||
                    (item.hadithCollection ?? '').toLowerCase().includes(q) ||
                    item.textIndopak.toLowerCase().includes(q));
            }
            if (shuffle)
                filtered = seededShuffle(filtered);
            const total = filtered.length;
            const items = filtered.slice(offset, offset + limit);
            res.json({ items, total, offset, limit, hasMore: offset + items.length < total, storage: 'mysql' });
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    router.get('/feed/:itemKey', async (req, res) => {
        try {
            const item = await getItem(String(req.params['itemKey']));
            if (!item)
                return res.status(404).json({ error: 'Item not found' });
            return res.json({ item });
        }
        catch (err) {
            return res.status(500).json({ error: err.message });
        }
    });
    return router;
}
function seededShuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}
//# sourceMappingURL=feed.js.map