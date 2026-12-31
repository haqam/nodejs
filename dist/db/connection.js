import mysql from 'mysql2/promise';
import fs from 'node:fs';
import net from 'node:net';
import { config } from '../config.js';
if (!config.mysqlUser || !config.mysqlDatabase || config.mysqlPassword === undefined) {
    throw new Error('Set MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE before starting the server.');
}
if (!Number.isInteger(config.mysqlPort) || config.mysqlPort < 1 || config.mysqlPort > 65535) {
    throw new Error('MYSQL_PORT must be a valid port number.');
}
if (config.mysqlSsl !== 'true' && config.mysqlSsl !== 'false') {
    throw new Error('MYSQL_SSL must be true or false.');
}
if (config.mysqlSslCa && config.mysqlSsl !== 'true') {
    throw new Error('MYSQL_SSL must be true when MYSQL_SSL_CA is set.');
}
if (config.mysqlSsl === 'true' && net.isIP(config.mysqlHost)) {
    throw new Error('Use a database DNS hostname with MYSQL_SSL=true so its certificate identity can be verified.');
}
export const pool = mysql.createPool({
    host: config.mysqlHost,
    port: config.mysqlPort,
    user: config.mysqlUser,
    password: config.mysqlPassword,
    database: config.mysqlDatabase,
    charset: 'utf8mb4',
    connectionLimit: 10,
    timezone: 'Z',
    ...(config.mysqlSsl === 'true'
        ? { ssl: { verifyIdentity: true, ...(config.mysqlSslCa ? { ca: fs.readFileSync(config.mysqlSslCa, 'utf8') } : {}) } }
        : {}),
});
export async function connectDatabase() {
    await pool.query('SELECT 1');
    console.log('[DB] Connected to MySQL.');
}
//# sourceMappingURL=connection.js.map