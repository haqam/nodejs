import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
export const DEFAULT_PREFERENCES = {
    arabicFont: 'noorehuda',
    arabicSize: 32,
    showTranslation: true,
    showTransliteration: false,
    autoPlayAudio: false,
    reciterId: 'ar.alafasy',
};
export async function loadVerifiedSeed() {
    const raw = await fs.readFile(path.join(config.dataDir, 'verified-seed.json'), 'utf8');
    const seed = JSON.parse(raw);
    if (!Array.isArray(seed) || seed.length === 0) {
        throw new Error('The verified seed file must contain at least one feed item.');
    }
    return seed;
}
//# sourceMappingURL=storeTypes.js.map