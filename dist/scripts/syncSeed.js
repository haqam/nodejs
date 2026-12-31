import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { HADITH_MANIFEST, QURAN_MANIFEST } from '../db/seedManifest.js';
import { fetchHadith, fetchQuranVerseIndopak } from '../services/externalApis.js';
async function main() {
    console.log('Syncing verified Indo-Pak Quran verses and Hadith collections...');
    const results = [];
    for (const entry of QURAN_MANIFEST) {
        try {
            const live = await fetchQuranVerseIndopak(entry.surah, entry.ayah);
            results.push({
                ...live,
                type: 'quran',
                transliteration: entry.transliteration,
                topic: entry.topic,
                tags: entry.tags,
                contextNote: entry.contextNote,
                theme: entry.theme,
                featured: entry.featured ?? false,
                likesCount: Math.floor(Math.random() * 180) + 42,
                bookmarksCount: Math.floor(Math.random() * 90) + 18,
                sharesCount: Math.floor(Math.random() * 45) + 7,
            });
            console.log(`  [Quran Indo-Pak] ${live.reference} (global #${live.globalAyahNumber})`);
        }
        catch (err) {
            console.error(`  [ERROR Quran ${entry.surah}:${entry.ayah}]`, err.message);
        }
    }
    for (const entry of HADITH_MANIFEST) {
        try {
            const live = await fetchHadith(entry.collection, entry.number);
            results.push({
                ...live,
                type: 'hadith',
                translationSource: live.hadithCollection,
                topic: entry.topic,
                tags: entry.tags,
                contextNote: entry.contextNote,
                theme: entry.theme,
                featured: entry.featured ?? false,
                likesCount: Math.floor(Math.random() * 140) + 28,
                bookmarksCount: Math.floor(Math.random() * 75) + 12,
                sharesCount: Math.floor(Math.random() * 35) + 5,
            });
            console.log(`  [Hadith] ${live.reference}`);
        }
        catch (err) {
            console.error(`  [ERROR Hadith ${entry.collection} #${entry.number}]`, err.message);
        }
    }
    // Interleave Quran and Hadith organically like a curated TikTok feed
    const quran = results.filter((r) => r.type === 'quran');
    const hadith = results.filter((r) => r.type === 'hadith');
    const interleaved = [];
    let qi = 0;
    let hi = 0;
    while (qi < quran.length || hi < hadith.length) {
        if (qi < quran.length)
            interleaved.push(quran[qi++]);
        if (qi < quran.length)
            interleaved.push(quran[qi++]);
        if (hi < hadith.length)
            interleaved.push(hadith[hi++]);
    }
    await fs.mkdir(config.dataDir, { recursive: true });
    const outPath = path.join(config.dataDir, 'verified-seed.json');
    await fs.writeFile(outPath, JSON.stringify(interleaved, null, 2), 'utf8');
    console.log(`Saved ${interleaved.length} verified items to ${outPath}`);
}
main().catch((err) => {
    console.error(err);
    process.exit(1);
});
//# sourceMappingURL=syncSeed.js.map