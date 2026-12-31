import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { pool } from './connection.js';
import type { FeedItemSeed } from './seedManifest.js';
import {
  DEFAULT_PREFERENCES,
  type StoredFeedItem,
  type StoredUserState,
} from './storeTypes.js';

interface FeedRow extends RowDataPacket {
  payload: string | FeedItemSeed;
  likes_count: number;
  bookmarks_count: number;
  shares_count: number;
  created_at: Date;
}

interface UserRow extends RowDataPacket {
  state: string | StoredUserState;
}

function fromJson<T>(value: string | T): T {
  return typeof value === 'string' ? JSON.parse(value) as T : value;
}

function toItem(row: FeedRow): StoredFeedItem {
  return {
    ...fromJson(row.payload),
    likesCount: row.likes_count,
    bookmarksCount: row.bookmarks_count,
    sharesCount: row.shares_count,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listItems(): Promise<StoredFeedItem[]> {
  const [rows] = await pool.query<FeedRow[]>(
    'SELECT payload, likes_count, bookmarks_count, shares_count, created_at FROM feed_items ORDER BY featured DESC, created_at ASC'
  );
  return rows.map(toItem);
}

export async function getItem(itemKey: string): Promise<StoredFeedItem | undefined> {
  const [rows] = await pool.execute<FeedRow[]>(
    'SELECT payload, likes_count, bookmarks_count, shares_count, created_at FROM feed_items WHERE item_key = ?',
    [itemKey]
  );
  return rows[0] ? toItem(rows[0]) : undefined;
}

export async function saveItem(item: FeedItemSeed): Promise<StoredFeedItem> {
  await pool.execute(
    `INSERT INTO feed_items (item_key, payload, featured, likes_count, bookmarks_count, shares_count)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE payload = JSON_MERGE_PATCH(payload, VALUES(payload)), featured = VALUES(featured)`,
    [item.itemKey, JSON.stringify(item), Boolean(item.featured), item.likesCount ?? 0, item.bookmarksCount ?? 0, item.sharesCount ?? 0]
  );
  const saved = await getItem(item.itemKey);
  if (!saved) throw new Error('Saved item could not be read back.');
  return saved;
}

export async function seedItems(items: FeedItemSeed[], onlyIfEmpty: boolean): Promise<number> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query<RowDataPacket[]>('SELECT COUNT(*) AS count FROM feed_items');
    if (onlyIfEmpty && Number(rows[0]['count']) > 0) {
      await connection.commit();
      return 0;
    }
    let inserted = 0;
    for (const item of items) {
      try {
        await connection.execute(
          `INSERT INTO feed_items (item_key, payload, featured, likes_count, bookmarks_count, shares_count)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [item.itemKey, JSON.stringify(item), Boolean(item.featured), item.likesCount ?? 0, item.bookmarksCount ?? 0, item.sharesCount ?? 0]
        );
        inserted++;
      } catch (error) {
        if (!(error instanceof Error && 'code' in error && error.code === 'ER_DUP_ENTRY')) throw error;
      }
    }
    await connection.commit();
    return inserted;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function newUser(clientId: string): StoredUserState {
  return {
    clientId,
    likedKeys: [],
    bookmarkedKeys: [],
    notes: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

export async function withUser<T>(
  clientId: string,
  action: (user: StoredUserState, connection: PoolConnection) => Promise<T>
): Promise<T> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      'INSERT INTO user_states (client_id, state) VALUES (?, ?) ON DUPLICATE KEY UPDATE client_id = VALUES(client_id)',
      [clientId, JSON.stringify(newUser(clientId))]
    );
    const [rows] = await connection.execute<UserRow[]>(
      'SELECT state FROM user_states WHERE client_id = ? FOR UPDATE',
      [clientId]
    );
    if (!rows[0]) throw new Error('User state could not be loaded.');
    const user = fromJson(rows[0].state);
    const result = await action(user, connection);
    await connection.execute('UPDATE user_states SET state = ? WHERE client_id = ?', [JSON.stringify(user), clientId]);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function changeReaction(clientId: string, itemKey: string, kind: 'like' | 'bookmark') {
  const key = kind === 'like' ? 'likedKeys' : 'bookmarkedKeys';
  const column = kind === 'like' ? 'likes_count' : 'bookmarks_count';
  return withUser(clientId, async (user, connection) => {
    const index = user[key].indexOf(itemKey);
    const active = index === -1;
    if (active) user[key].push(itemKey);
    else user[key].splice(index, 1);
    await connection.execute(
      `UPDATE feed_items SET ${column} = GREATEST(CAST(${column} AS SIGNED) + ?, 0) WHERE item_key = ?`,
      [active ? 1 : -1, itemKey]
    );
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT ${column} AS count FROM feed_items WHERE item_key = ?`, [itemKey]
    );
    return { active, count: Number(rows[0]?.['count'] ?? 0), keys: user[key] };
  });
}

export async function incrementShare(itemKey: string): Promise<number> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute('UPDATE feed_items SET shares_count = shares_count + 1 WHERE item_key = ?', [itemKey]);
    const [rows] = await connection.execute<RowDataPacket[]>(
      'SELECT shares_count FROM feed_items WHERE item_key = ?', [itemKey]
    );
    await connection.commit();
    return Number(rows[0]?.['shares_count'] ?? 0);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
