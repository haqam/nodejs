import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { connectDatabase } from './db/connection.js';
import { seedItems } from './db/mysqlStore.js';
import { loadVerifiedSeed } from './db/storeTypes.js';
import { createFeedRouter } from './routes/feed.js';
import { createLibraryRouter } from './routes/library.js';
import { createSyncRouter } from './routes/sync.js';
async function bootstrap() {
    const seed = await loadVerifiedSeed();
    await connectDatabase();
    const inserted = await seedItems(seed, true);
    if (inserted)
        console.log(`[DB] Auto-seeded ${inserted} items into MySQL.`);
    const app = express();
    app.use(cors({
        origin: [config.corsOrigin, 'http://localhost:4200', 'http://127.0.0.1:4200'],
        credentials: true,
    }));
    app.use(express.json({ limit: '1mb' }));
    app.use('/api', createFeedRouter());
    app.use('/api', createLibraryRouter());
    app.use('/api', createSyncRouter());
    app.get('/', (_req, res) => {
        res.json({
            name: 'Meezaan API',
            script: 'Indo-Pak Arabic Script',
            storage: 'mysql',
            endpoints: ['/api/health', '/api/feed', '/api/topics', '/api/library', '/api/sync/quran', '/api/sync/hadith'],
        });
    });
    app.listen(config.port, () => {
        console.log(`[Server] Meezaan API running on http://localhost:${config.port} (storage: mysql)`);
    });
}
bootstrap().catch((err) => {
    console.error('[Fatal]', err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map