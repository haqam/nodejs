import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { once } from 'node:events';
import test from 'node:test';
import express from 'express';

const database = process.env.TEST_MYSQL_DATABASE;

test('MySQL schema, feed, sync, and user state', { skip: !database && 'Set TEST_MYSQL_DATABASE to a dedicated database ending in _test' }, async () => {
  assert.match(database, /_test$/, 'Integration tests require a dedicated database ending in _test');
  process.env.MYSQL_HOST = process.env.TEST_MYSQL_HOST ?? '127.0.0.1';
  process.env.MYSQL_PORT = process.env.TEST_MYSQL_PORT ?? '3306';
  process.env.MYSQL_USER = process.env.TEST_MYSQL_USER ?? 'root';
  process.env.MYSQL_PASSWORD = process.env.TEST_MYSQL_PASSWORD ?? '';
  process.env.MYSQL_DATABASE = database;
  process.env.MYSQL_SSL = process.env.TEST_MYSQL_SSL ?? 'false';
  if (process.env.TEST_MYSQL_SSL_CA) process.env.MYSQL_SSL_CA = process.env.TEST_MYSQL_SSL_CA;
  else delete process.env.MYSQL_SSL_CA;

  const upstream = http.createServer((req, res) => {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(req.url.startsWith('/verses/')
      ? { verse: { id: 1, text_indopak: 'بِسْمِ اللَّهِ', translations: [{ text: 'Test verse' }] } }
      : { data: { number: 1, text: 'Test translation', surah: { englishName: 'Test' } } }));
  }).listen(0, '127.0.0.1');
  await once(upstream, 'listening');
  const upstreamUrl = `http://127.0.0.1:${upstream.address().port}`;
  process.env.QURAN_API_BASE = upstreamUrl;
  process.env.ALQURAN_API_BASE = upstreamUrl;

  const { pool, connectDatabase } = await import('../dist/db/connection.js');
  const { seedItems } = await import('../dist/db/mysqlStore.js');
  const { loadVerifiedSeed } = await import('../dist/db/storeTypes.js');
  const { createFeedRouter } = await import('../dist/routes/feed.js');
  const { createLibraryRouter } = await import('../dist/routes/library.js');
  const { createSyncRouter } = await import('../dist/routes/sync.js');
  let server;
  try {
    await connectDatabase();
    const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
    for (const statement of schema.split(';').map((part) => part.trim()).filter(Boolean)) {
      await pool.query(statement);
    }
    const seed = await loadVerifiedSeed();
    const before = await seedItems(seed, false);
    assert.ok(before >= 0);
    assert.equal(await seedItems(seed, false), 0);

    const app = express();
    app.use(express.json());
    app.use('/api', createFeedRouter(), createLibraryRouter(), createSyncRouter());
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const clientId = randomUUID();
    const request = async (path, method = 'GET', body) => {
      const response = await fetch(`${base}${path}`, {
        method,
        headers: { 'content-type': 'application/json', 'x-client-id': clientId },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      const data = await response.json();
      assert.equal(response.status, 200, JSON.stringify(data));
      return data;
    };
    assert.equal((await request('/health')).storage, 'mysql');
    const feed = await request('/feed?type=quran&limit=5');
    assert.equal(feed.storage, 'mysql');
    assert.ok(feed.items.length > 0);
    assert.ok(feed.items.every((item) => item.type === 'quran'));
    assert.ok((await request('/topics')).topics.length > 0);

    const itemKey = feed.items[0].itemKey;
    const originalLikes = feed.items[0].likesCount;
    await Promise.all(Array.from({ length: 10 }, () => request('/library/like', 'POST', { itemKey })));
    assert.equal((await request(`/feed/${encodeURIComponent(itemKey)}`)).item.likesCount, originalLikes);
    assert.deepEqual((await request('/library')).likedKeys, []);
    assert.equal((await request('/library/bookmark', 'POST', { itemKey })).bookmarked, true);
    await request('/library/note', 'PUT', { itemKey, text: 'سلام' });
    await request('/library/preferences', 'PUT', { arabicSize: 45 });
    const library = await request('/library');
    assert.deepEqual(library.bookmarkedKeys, [itemKey]);
    assert.equal(library.notes[0].text, 'سلام');
    assert.equal(library.preferences.arabicSize, 45);
    assert.equal((await request('/library/share', 'POST', { itemKey })).sharesCount, feed.items[0].sharesCount + 1);

    const syncBody = { surah: 111, ayah: 9876, topic: 'Guidance' };
    const synced = await request('/sync/quran', 'POST', syncBody);
    assert.equal(synced.item.textIndopak, 'بِسْمِ اللَّهِ');
    await request('/library/like', 'POST', { itemKey: synced.item.itemKey });
    assert.equal((await request('/sync/quran', 'POST', syncBody)).item.likesCount, synced.item.likesCount + 1);
    assert.equal((await request(`/feed/${encodeURIComponent(synced.item.itemKey)}`)).item.likesCount, synced.item.likesCount + 1);
  } finally {
    if (server) await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
    await new Promise((resolve, reject) => upstream.close((err) => err ? reject(err) : resolve()));
    await pool.end();
  }
});
