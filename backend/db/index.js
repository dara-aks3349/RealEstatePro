import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Загружаем .env из корня
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

console.log('🔍 Подключение к БД:');
console.log('   Пользователь:', process.env.DB_USER || 'postgres');
console.log('   База данных:', process.env.DB_NAME || 'realestate_db');
console.log('   Хост:', process.env.DB_HOST || 'localhost');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'realestate_db',
});

// Проверка подключения
pool.connect((err, client, release) => {
    if (err) {
        console.error('❌ Ошибка подключения к PostgreSQL:', err.message);
    } else {
        console.log('✅ Подключено к PostgreSQL!');
        release();
    }
});

export default pool;