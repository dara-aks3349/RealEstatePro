import pkg from 'pg';
const { Pool } = pkg;

// Прямое подключение без использования .env
const pool = new Pool({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'root',  // ← ВАШ ПАРОЛЬ (тот, что работает в psql)
    database: 'realestate_db',
});

// Импортируем данные
import { PROPERTIES } from '../src/assets/products.js';

const importProperties = async () => {
    try {
        console.log('📦 Начинаем импорт...');
        console.log(`📊 Всего объектов: ${PROPERTIES.length}`);
        
        // Проверка подключения
        const test = await pool.query('SELECT NOW()');
        console.log('✅ Подключено к БД, время:', test.rows[0].now);
        
        let imported = 0;
        let skipped = 0;
        
        for (const prop of PROPERTIES) {
            const check = await pool.query('SELECT id FROM properties WHERE id = $1', [prop.id]);
            
            if (check.rows.length === 0) {
                await pool.query(
                    `INSERT INTO properties (
                        id, name, type, price, images, city, address, 
                        area, floor, total_floors, rental_type, rooms, 
                        description, features, deal_type
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
                    [
                        prop.id, prop.name, prop.type, prop.price, prop.images || [],
                        prop.city, prop.address, prop.area ? String(prop.area) : null,
                        prop.floor || null, prop.totalFloors || null,
                        prop.rentalType, prop.rooms || null, 
                        prop.description || '', prop.features || [],
                        prop.dealType || 'rent'
                    ]
                );
                imported++;
                console.log(`✅ Импортирован: ${prop.name}`);
            } else {
                skipped++;
                console.log(`⏭️ Пропущен: ${prop.name}`);
            }
        }
        
        console.log(`\n📊 ИТОГО: импортировано ${imported}, пропущено ${skipped}`);
        console.log('✨ Импорт завершен!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Ошибка:', error.message);
        process.exit(1);
    }
};

importProperties();