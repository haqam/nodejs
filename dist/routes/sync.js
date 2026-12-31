import { Router } from 'express';
import { saveItem } from '../db/mysqlStore.js';
import { fetchHadith, fetchQuranVerseIndopak } from '../services/externalApis.js';
export function createSyncRouter() {
    const router = Router();
    router.post('/sync/quran', async (req, res) => {
        try {
            const surah = Number(req.body?.surah);
            const ayah = Number(req.body?.ayah);
            const topic = String(req.body?.topic ?? 'Guidance').trim() || 'Guidance';
            const theme = String(req.body?.theme ?? 'emerald');
            const reciterId = String(req.body?.reciterId ?? 'ar.alafasy');
            if (!Number.isInteger(surah) || surah < 1 || surah > 114 || !Number.isInteger(ayah) || ayah < 1) {
                return res.status(400).json({ error: 'Valid surah (1-114) and ayah (>=1) numbers are required.' });
            }
            const live = await fetchQuranVerseIndopak(surah, ayah, reciterId);
            const record = {
                ...live,
                type: 'quran',
                topic,
                tags: [live.surahName.toLowerCase(), topic.toLowerCase(), 'indopak'],
                contextNote: `Fetched live in Indo-Pak Nastaleeq script from Quran.com v4 (${live.reference}).`,
                theme,
                featured: false,
            };
            return res.json({ item: await saveItem(record), source: 'live-api' });
        }
        catch (err) {
            return res.status(502).json({ error: err.message });
        }
    });
    router.post('/sync/hadith', async (req, res) => {
        try {
            const collection = String(req.body?.collection ?? 'nawawi');
            const number = Number(req.body?.number);
            const topic = String(req.body?.topic ?? 'Character').trim() || 'Character';
            const theme = String(req.body?.theme ?? 'teal');
            if (!Number.isInteger(number) || number < 1) {
                return res.status(400).json({ error: 'Valid hadith number (>=1) is required.' });
            }
            const live = await fetchHadith(collection, number);
            const record = {
                ...live,
                type: 'hadith',
                translationSource: live.hadithCollection,
                topic,
                tags: [collection, topic.toLowerCase(), 'hadith'],
                contextNote: `Authentic narration fetched from ${live.hadithCollection}.`,
                theme,
                featured: false,
            };
            return res.json({ item: await saveItem(record), source: 'live-api' });
        }
        catch (err) {
            return res.status(502).json({ error: err.message });
        }
    });
    return router;
}
//# sourceMappingURL=sync.js.map