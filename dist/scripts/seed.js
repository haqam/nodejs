import { connectDatabase, pool } from '../db/connection.js';
import { seedItems } from '../db/mysqlStore.js';
import { loadVerifiedSeed } from '../db/storeTypes.js';
async function run() {
    try {
        await connectDatabase();
        const inserted = await seedItems(await loadVerifiedSeed(), false);
        console.log(`Inserted ${inserted} missing seed items into MySQL.`);
    }
    finally {
        await pool.end();
    }
}
run().catch((err) => {
    console.error(err);
    process.exitCode = 1;
});
//# sourceMappingURL=seed.js.map