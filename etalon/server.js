import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db/index.js';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// ========== НАСТРОЙКА ЗАГРУЗКИ ФАЙЛОВ ==========
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../public/images');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Только изображения (jpeg, png, gif, webp)'), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// ========== MIDDLEWARE ДЛЯ ПРОВЕРКИ ТОКЕНА ==========
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'my_secret_key_2024_realestate');
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Недействительный токен' });
    }
};

// ========== ТЕСТОВЫЙ МАРШРУТ ==========
app.get('/api/test', (req, res) => {
    res.json({ 
        message: 'Сервер работает! 🚀',
        timestamp: new Date().toISOString()
    });
});

// ========== ЗАГРУЗКА ИЗОБРАЖЕНИЙ ==========
app.post('/api/upload', authenticateToken, upload.array('images', 10), async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'Файлы не выбраны' });
        }
        
        const filePaths = req.files.map(file => `/images/${file.filename}`);
        console.log('✅ Загружено файлов:', filePaths.length);
        res.json({ 
            success: true, 
            images: filePaths,
            message: `Загружено ${filePaths.length} файлов`
        });
    } catch (error) {
        console.error('❌ Ошибка загрузки:', error);
        res.status(500).json({ error: error.message });
    }
});

// ========== АВТОРИЗАЦИЯ ==========

// РЕГИСТРАЦИЯ
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        console.log('📝 Регистрация:', { name, email });
        
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );
        
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
        }
        
        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash, role) 
             VALUES ($1, $2, $3, 'user') 
             RETURNING id, name, email, role, created_at`,
            [name, email, password]
        );
        
        const user = result.rows[0];
        
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'my_secret_key_2024_realestate',
            { expiresIn: '30d' }
        );
        
        console.log('✅ Пользователь создан:', user.email);
        res.json({ success: true, user, token });
    } catch (error) {
        console.error('❌ Ошибка регистрации:', error);
        res.status(500).json({ error: error.message });
    }
});

// ВХОД
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('🔑 Вход:', { email });
        
        const result = await pool.query(
            'SELECT id, name, email, password_hash, role FROM users WHERE email = $1',
            [email]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        const user = result.rows[0];
        
        if (user.password_hash !== password) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        delete user.password_hash;
        
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'my_secret_key_2024_realestate',
            { expiresIn: '30d' }
        );
        
        console.log('✅ Вход выполнен:', user.email);
        res.json({ success: true, user, token });
    } catch (error) {
        console.error('❌ Ошибка входа:', error);
        res.status(500).json({ error: error.message });
    }
});

// ПОЛУЧЕНИЕ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ
app.get('/api/auth/me', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
            [req.user.id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== ОБЪЕКТЫ ==========
app.get('/api/properties', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM properties ORDER BY id');
        res.json(result.rows);
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/properties/:id', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM properties WHERE id = $1', [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Объект не найден' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== ИЗБРАННОЕ ==========

app.get('/api/favorites', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT p.* FROM properties p 
             JOIN favorites f ON p.id = f.property_id 
             WHERE f.user_id = $1`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Get favorites error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

app.post('/api/favorites/:propertyId', authenticateToken, async (req, res) => {
    try {
        await pool.query(
            `INSERT INTO favorites (user_id, property_id) 
             VALUES ($1, $2) 
             ON CONFLICT (user_id, property_id) DO NOTHING`,
            [req.user.id, req.params.propertyId]
        );
        res.json({ success: true });
    } catch (error) {
        console.error('Add favorite error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

app.delete('/api/favorites/:propertyId', authenticateToken, async (req, res) => {
    try {
        await pool.query(
            'DELETE FROM favorites WHERE user_id = $1 AND property_id = $2',
            [req.user.id, req.params.propertyId]
        );
        res.json({ success: true });
    } catch (error) {
        console.error('Remove favorite error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// ========== КОРЗИНА ==========

app.get('/api/cart', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT p.*, c.quantity FROM properties p 
             JOIN cart c ON p.id = c.property_id 
             WHERE c.user_id = $1`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

app.post('/api/cart/:propertyId', authenticateToken, async (req, res) => {
    try {
        await pool.query(
            `INSERT INTO cart (user_id, property_id, quantity) 
             VALUES ($1, $2, 1) 
             ON CONFLICT (user_id, property_id) 
             DO UPDATE SET quantity = cart.quantity + 1`,
            [req.user.id, req.params.propertyId]
        );
        res.json({ success: true });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

app.delete('/api/cart/:propertyId', authenticateToken, async (req, res) => {
    try {
        await pool.query(
            'DELETE FROM cart WHERE user_id = $1 AND property_id = $2',
            [req.user.id, req.params.propertyId]
        );
        res.json({ success: true });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// ========== ЗАКАЗЫ ==========

// Получить заказы пользователя
app.get('/api/orders', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Создать заказ
app.post('/api/orders', authenticateToken, async (req, res) => {
    try {
        const { items, total, paymentMethod, name, email, phone, address } = req.body;
        
        console.log('📦 Создание заказа:', { 
            userId: req.user.id, 
            items: items.length, 
            total, 
            paymentMethod 
        });
        
        const orderNumber = `ORD-${Date.now()}`;
        
        const result = await pool.query(
            `INSERT INTO orders (
                order_number, user_id, user_name, user_email, 
                user_phone, user_address, items, total, 
                payment_method, status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Новый') 
            RETURNING *`,
            [
                orderNumber, 
                req.user.id, 
                name, 
                email, 
                phone || '', 
                address || '', 
                JSON.stringify(items), 
                total, 
                paymentMethod
            ]
        );
        
        // Очищаем корзину после создания заказа
        await pool.query('DELETE FROM cart WHERE user_id = $1', [req.user.id]);
        
        console.log('✅ Заказ создан:', orderNumber);
        res.json(result.rows[0]);
    } catch (error) {
        console.error('❌ Ошибка создания заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

// ========== СООБЩЕНИЯ (ОБРАТНАЯ СВЯЗЬ) ==========

// Отправить сообщение
app.post('/api/messages', async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;
        
        console.log('📝 Новое сообщение от:', { name, email });
        
        // Валидация
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Заполните все обязательные поля' });
        }
        
        const result = await pool.query(
            `INSERT INTO messages (name, email, phone, subject, message, status) 
             VALUES ($1, $2, $3, $4, $5, 'Новое') 
             RETURNING id, name, email, created_at`,
            [name, email, phone || null, subject || null, message]
        );
        
        console.log('✅ Сообщение сохранено, ID:', result.rows[0].id);
        res.json({ 
            success: true, 
            message: 'Сообщение отправлено! Мы свяжемся с вами в ближайшее время.',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Ошибка сохранения сообщения:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Получить все сообщения (для админа)
app.get('/api/admin/messages', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const result = await pool.query(
            'SELECT * FROM messages ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('❌ Ошибка получения сообщений:', error);
        res.status(500).json({ error: error.message });
    }
});

// Обновить статус сообщения (для админа)
app.put('/api/admin/messages/:messageId/status', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const { status } = req.body;
        const result = await pool.query(
            'UPDATE messages SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [status, req.params.messageId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Сообщение не найдено' });
        }
        
        res.json({ success: true, message: result.rows[0] });
    } catch (error) {
        console.error('❌ Ошибка обновления статуса:', error);
        res.status(500).json({ error: error.message });
    }
});

// Удалить сообщение (для админа)
app.delete('/api/admin/messages/:messageId', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const result = await pool.query(
            'DELETE FROM messages WHERE id = $1 RETURNING id',
            [req.params.messageId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Сообщение не найдено' });
        }
        
        res.json({ success: true });
    } catch (error) {
        console.error('❌ Ошибка удаления сообщения:', error);
        res.status(500).json({ error: error.message });
    }
});

// ========== УПРАВЛЕНИЕ ОБЪЕКТАМИ (АДМИН) ==========

// Создать новый объект
app.post('/api/admin/properties', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const { 
            name, type, price, images, city, address, 
            area, floor, totalFloors, rentalType, rooms, 
            description, features, dealType 
        } = req.body;
        
        // Валидация
        if (!name || !type || !price || !city || !address) {
            return res.status(400).json({ error: 'Заполните все обязательные поля' });
        }
        
        const result = await pool.query(
            `INSERT INTO properties (
                name, type, price, images, city, address, 
                area, floor, total_floors, rental_type, rooms, 
                description, features, deal_type
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            RETURNING *`,
            [
                name, type, price, images || [], city, address,
                area || null, floor || null, totalFloors || null,
                rentalType || 'Длительная аренда', rooms || null,
                description || '', features || [],
                dealType || 'rent'
            ]
        );
        
        console.log('✅ Новый объект создан:', result.rows[0].name);
        res.json({ success: true, property: result.rows[0] });
    } catch (error) {
        console.error('❌ Ошибка создания объекта:', error);
        res.status(500).json({ error: error.message });
    }
});

// Обновить объект
app.put('/api/admin/properties/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const { 
            name, type, price, images, city, address, 
            area, floor, totalFloors, rentalType, rooms, 
            description, features, dealType 
        } = req.body;
        
        const result = await pool.query(
            `UPDATE properties SET 
                name = $1, type = $2, price = $3, images = $4, 
                city = $5, address = $6, area = $7, floor = $8, 
                total_floors = $9, rental_type = $10, rooms = $11, 
                description = $12, features = $13, deal_type = $14
            WHERE id = $15
            RETURNING *`,
            [
                name, type, price, images || [], city, address,
                area || null, floor || null, totalFloors || null,
                rentalType || 'Длительная аренда', rooms || null,
                description || '', features || [],
                dealType || 'rent', req.params.id
            ]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Объект не найден' });
        }
        
        console.log('✅ Объект обновлен:', result.rows[0].name);
        res.json({ success: true, property: result.rows[0] });
    } catch (error) {
        console.error('❌ Ошибка обновления объекта:', error);
        res.status(500).json({ error: error.message });
    }
});

// Удалить объект
app.delete('/api/admin/properties/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        // Проверяем, существует ли объект
        const checkResult = await pool.query('SELECT id, name FROM properties WHERE id = $1', [req.params.id]);
        if (checkResult.rows.length === 0) {
            return res.status(404).json({ error: 'Объект не найден' });
        }
        
        // Удаляем из избранного (каскадное удаление)
        await pool.query('DELETE FROM favorites WHERE property_id = $1', [req.params.id]);
        // Удаляем из корзины
        await pool.query('DELETE FROM cart WHERE property_id = $1', [req.params.id]);
        // Удаляем сам объект
        await pool.query('DELETE FROM properties WHERE id = $1', [req.params.id]);
        
        console.log('✅ Объект удален:', checkResult.rows[0].name);
        res.json({ success: true, message: 'Объект удален' });
    } catch (error) {
        console.error('❌ Ошибка удаления объекта:', error);
        res.status(500).json({ error: error.message });
    }
});

// ========== АДМИН ==========

// Статистика для админки
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const propertiesResult = await pool.query('SELECT COUNT(*) FROM properties');
        const ordersResult = await pool.query('SELECT COUNT(*) FROM orders');
        const usersResult = await pool.query("SELECT COUNT(*) FROM users WHERE role != 'admin'");
        const revenueResult = await pool.query('SELECT COALESCE(SUM(total), 0) FROM orders');
        
        res.json({
            totalProperties: parseInt(propertiesResult.rows[0].count),
            totalOrders: parseInt(ordersResult.rows[0].count),
            totalUsers: parseInt(usersResult.rows[0].count),
            totalRevenue: parseFloat(revenueResult.rows[0].coalesce)
        });
    } catch (error) {
        console.error('❌ Ошибка получения статистики:', error);
        res.status(500).json({ error: error.message });
    }
});

// Все заказы (для админа)
app.get('/api/admin/orders', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (error) {
        console.error('❌ Ошибка получения заказов:', error);
        res.status(500).json({ error: error.message });
    }
});

// Обновить статус заказа (для админа)
app.put('/api/admin/orders/:orderId/status', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const { status } = req.body;
        const result = await pool.query(
            'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
            [status, req.params.orderId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }
        
        res.json({ success: true, order: result.rows[0] });
    } catch (error) {
        console.error('❌ Ошибка обновления статуса:', error);
        res.status(500).json({ error: error.message });
    }
});

// Получить всех пользователей (для админа)
app.get('/api/admin/users', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    try {
        const result = await pool.query(
            "SELECT id, name, email, role, created_at FROM users ORDER BY id"
        );
        res.json(result.rows);
    } catch (error) {
        console.error('❌ Ошибка получения пользователей:', error);
        res.status(500).json({ error: error.message });
    }
});

// ========== ЗАПУСК СЕРВЕРА ==========
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📡 Тест: http://localhost:${PORT}/api/test`);
    console.log(`📝 Регистрация: POST http://localhost:${PORT}/api/auth/register`);
    console.log(`🔑 Вход: POST http://localhost:${PORT}/api/auth/login`);
    console.log(`⭐ Избранное: http://localhost:${PORT}/api/favorites`);
    console.log(`🛒 Корзина: http://localhost:${PORT}/api/cart`);
    console.log(`📦 Заказы: http://localhost:${PORT}/api/orders`);
    console.log(`✉️ Сообщения: POST http://localhost:${PORT}/api/messages`);
    console.log(`📊 Админ статистика: http://localhost:${PORT}/api/admin/stats`);
    console.log(`📋 Все заказы (админ): http://localhost:${PORT}/api/admin/orders`);
    console.log(`✉️ Все сообщения (админ): http://localhost:${PORT}/api/admin/messages`);
    console.log(`🏠 Управление объектами (админ): http://localhost:${PORT}/api/admin/properties`);
    console.log(`📸 Загрузка изображений: POST http://localhost:${PORT}/api/upload`);
});