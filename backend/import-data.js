import pool from './db/index.js';
import { PROPERTIES } from '../src/assets/products.js';

const importProperties = async () => {
    try {
        console.log('📦 Начинаем импорт объектов недвижимости...');
        console.log(`📊 Всего объектов: ${PROPERTIES.length}`);
        
        let imported = 0;
        let skipped = 0;
        
        for (const prop of PROPERTIES) {
            // Проверяем, существует ли уже объект
            const check = await pool.query('SELECT id FROM properties WHERE id = $1', [prop.id]);
            
            if (check.rows.length === 0) {
                await pool.query(
                    `INSERT INTO properties (
                        id, name, type, price, images, city, address, 
                        area, floor, total_floors, rental_type, rooms, 
                        description, features, deal_type
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
                    [
                        prop.id, 
                        prop.name, 
                        prop.type, 
                        prop.price, 
                        prop.images || [],
                        prop.city, 
                        prop.address, 
                        prop.area ? String(prop.area) : null,
                        prop.floor || null, 
                        prop.totalFloors || null,
                        prop.rentalType, 
                        prop.rooms || null, 
                        prop.description || '', 
                        prop.features || [],
                        prop.dealType || 'rent'
                    ]
                );
                imported++;
                console.log(`✅ Импортирован: ${prop.name} (${prop.city})`);
            } else {
                skipped++;
                console.log(`⏭️ Пропущен (уже существует): ${prop.name}`);
            }
        }
        
        console.log('\n📊 ИТОГИ:');
        console.log(`✅ Импортировано: ${imported}`);
        console.log(`⏭️ Пропущено: ${skipped}`);
        console.log(`📦 Всего объектов в БД: ${PROPERTIES.length}`);
        console.log('\n✨ Импорт завершен успешно!');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Ошибка импорта:', error);
        process.exit(1);
    }
};

importProperties();