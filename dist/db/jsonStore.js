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
const STORE_FILE = path.join(config.dataDir, 'store.local.json');
const VERIFIED_SEED_FILE = path.join(config.dataDir, 'verified-seed.json');
let dbCache = null;
async function ensureDir() {
    await fs.mkdir(config.dataDir, { recursive: true });
}
export async function loadVerifiedSeed() {
    try {
        const raw = await fs.readFile(VERIFIED_SEED_FILE, 'utf8');
        return JSON.parse(raw);
    }
    catch {
        return [];
    }
}
export async function loadJsonDb(fallbackItems) {
    if (dbCache)
        return dbCache;
    await ensureDir();
    try {
        const raw = await fs.readFile(STORE_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
            dbCache = parsed;
            return dbCache;
        }
    }
    catch {
        // File does not exist yet; initialize from seed.
    }
    const now = new Date().toISOString();
    dbCache = {
        items: fallbackItems.map((item) => ({
            ...item,
            likesCount: item.likesCount ?? 0,
            bookmarksCount: item.bookmarksCount ?? 0,
            sharesCount: item.sharesCount ?? 0,
            createdAt: now,
        })),
        users: {},
    };
    await saveJsonDb();
    return dbCache;
}
export async function saveJsonDb() {
    if (!dbCache)
        return;
    await ensureDir();
    await fs.writeFile(STORE_FILE, JSON.stringify(dbCache, null, 2), 'utf8');
}
export function getOrCreateUserInMemory(db, clientId) {
    if (!db.users[clientId]) {
        db.users[clientId] = {
            clientId,
            likedKeys: [],
            bookmarkedKeys: [],
            notes: [],
            preferences: { ...DEFAULT_PREFERENCES },
        };
    }
    return db.users[clientId];
}
//# sourceMappingURL=jsonStore.js.map