import { pool } from './connection.js';
import { DEFAULT_PREFERENCES, } from './storeTypes.js';
function fromJson(value) {
    return typeof value === 'string' ? JSON.parse(value) : value;
}
function toItem(row) {
    return {
        ...fromJson(row.payload),
        likesCount: row.likes_count,
        bookmarksCount: row.bookmarks_count,
        sharesCount: row.shares_count,
        createdAt: new Date(row.created_at).toISOString(),
    };
}
export async function listItems() {
    const [rows] = await pool.query('SELECT payload, likes_count, bookmarks_count, shares_count, created_at FROM feed_items ORDER BY featured DESC, created_at ASC');
    return rows.map(toItem);
}
export async function getItem(itemKey) {
    const [rows] = await pool.execute('SELECT payload, likes_count, bookmarks_count, shares_count, created_at FROM feed_items WHERE item_key = ?', [itemKey]);
    return rows[0] ? toItem(rows[0]) : undefined;
}
export async function saveItem(item) {
    await pool.execute(`INSERT INTO feed_items (item_key, payload, featured, likes_count, bookmarks_count, shares_count)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE payload = JSON_MERGE_PATCH(payload, VALUES(payload)), featured = VALUES(featured)`, [item.itemKey, JSON.stringify(item), Boolean(item.featured), item.likesCount ?? 0, item.bookmarksCount ?? 0, item.sharesCount ?? 0]);
    const saved = await getItem(item.itemKey);
    if (!saved)
        throw new Error('Saved item could not be read back.');
    return saved;
}
export async function seedItems(items, onlyIfEmpty) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [rows] = await connection.query('SELECT COUNT(*) AS count FROM feed_items');
        if (onlyIfEmpty && Number(rows[0]['count']) > 0) {
            await connection.commit();
            return 0;
        }
        let inserted = 0;
        for (const item of items) {
            try {
                await connection.execute(`INSERT INTO feed_items (item_key, payload, featured, likes_count, bookmarks_count, shares_count)
           VALUES (?, ?, ?, ?, ?, ?)`, [item.itemKey, JSON.stringify(item), Boolean(item.featured), item.likesCount ?? 0, item.bookmarksCount ?? 0, item.sharesCount ?? 0]);
                inserted++;
            }
            catch (error) {
                if (!(error instanceof Error && 'code' in error && error.code === 'ER_DUP_ENTRY'))
                    throw error;
            }
        }
        await connection.commit();
        return inserted;
    }
    catch (error) {
        await connection.rollback();
        throw error;
    }
    finally {
        connection.release();
    }
}
function newUser(clientId) {
    return {
        clientId,
        likedKeys: [],
        bookmarkedKeys: [],
        notes: [],
        preferences: { ...DEFAULT_PREFERENCES },
    };
}
export async function withUser(clientId, action) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        await connection.execute('INSERT INTO user_states (client_id, state) VALUES (?, ?) ON DUPLICATE KEY UPDATE client_id = VALUES(client_id)', [clientId, JSON.stringify(newUser(clientId))]);
        const [rows] = await connection.execute('SELECT state FROM user_states WHERE client_id = ? FOR UPDATE', [clientId]);
        if (!rows[0])
            throw new Error('User state could not be loaded.');
        const user = fromJson(rows[0].state);
        const result = await action(user, connection);
        await connection.execute('UPDATE user_states SET state = ? WHERE client_id = ?', [JSON.stringify(user), clientId]);
        await connection.commit();
        return result;
    }
    catch (error) {
        await connection.rollback();
        throw error;
    }
    finally {
        connection.release();
    }
}
export async function changeReaction(clientId, itemKey, kind) {
    const key = kind === 'like' ? 'likedKeys' : 'bookmarkedKeys';
    const column = kind === 'like' ? 'likes_count' : 'bookmarks_count';
    return withUser(clientId, async (user, connection) => {
        const index = user[key].indexOf(itemKey);
        const active = index === -1;
        if (active)
            user[key].push(itemKey);
        else
            user[key].splice(index, 1);
        await connection.execute(`UPDATE feed_items SET ${column} = GREATEST(CAST(${column} AS SIGNED) + ?, 0) WHERE item_key = ?`, [active ? 1 : -1, itemKey]);
        const [rows] = await connection.execute(`SELECT ${column} AS count FROM feed_items WHERE item_key = ?`, [itemKey]);
        return { active, count: Number(rows[0]?.['count'] ?? 0), keys: user[key] };
    });
}
export async function incrementShare(itemKey) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        await connection.execute('UPDATE feed_items SET shares_count = shares_count + 1 WHERE item_key = ?', [itemKey]);
        const [rows] = await connection.execute('SELECT shares_count FROM feed_items WHERE item_key = ?', [itemKey]);
        await connection.commit();
        return Number(rows[0]?.['shares_count'] ?? 0);
    }
    catch (error) {
        await connection.rollback();
        throw error;
    }
    finally {
        connection.release();
    }
}
//# sourceMappingURL=mysqlStore.js.map