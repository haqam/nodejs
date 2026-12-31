import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();
export const config = {
    port: Number(process.env['PORT'] ?? 4000),
    corsOrigin: process.env['CORS_ORIGIN'] ?? 'http://localhost:4200',
    mysqlHost: process.env['MYSQL_HOST'] ?? '127.0.0.1',
    mysqlPort: Number(process.env['MYSQL_PORT'] ?? 3306),
    mysqlUser: process.env['MYSQL_USER'],
    mysqlPassword: process.env['MYSQL_PASSWORD'],
    mysqlDatabase: process.env['MYSQL_DATABASE'],
    mysqlSsl: process.env['MYSQL_SSL'] ?? 'false',
    mysqlSslCa: process.env['MYSQL_SSL_CA'],
    quranApiBase: process.env['QURAN_API_BASE'] ?? 'https://api.quran.com/api/v4',
    alquranApiBase: process.env['ALQURAN_API_BASE'] ?? 'https://api.alquran.cloud/v1',
    alquranAudioCdn: process.env['ALQURAN_AUDIO_CDN'] ?? 'https://cdn.islamic.network/quran/audio/128',
    hadithApiBase: process.env['HADITH_API_BASE'] ?? 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1',
    dataDir: path.resolve(__dirname, '../data'),
};
export const RECITERS = [
    { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy', style: 'Murattal', quranComId: 7 },
    { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary', style: 'Murattal', quranComId: 6 },
    { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit Abdus Samad', style: 'Murattal', quranComId: 2 },
    { id: 'ar.minshawi', name: 'Mohamed Siddiq Al-Minshawi', style: 'Murattal', quranComId: 9 },
];
//# sourceMappingURL=config.js.map