// src/services/api.js
const API_URL = 'http://localhost:5000/api';

// Получение токена из localStorage
const getToken = () => localStorage.getItem('authToken');

// Сохранение токена
export const setToken = (token) => {
    if (token) {
        localStorage.setItem('authToken', token);
    } else {
        localStorage.removeItem('authToken');
    }
};

// Базовый fetch с авторизацией
const authFetch = async (url, options = {}) => {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}${url}`, {
        ...options,
        headers,
    });
    
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
};

// ========== АВТОРИЗАЦИЯ ==========
export const register = async (name, email, password) => {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
    });
    const data = await response.json();
    if (data.token) setToken(data.token);
    return data;
};

export const login = async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (data.token) setToken(data.token);
    return data;
};

export const logout = () => {
    setToken(null);
    localStorage.removeItem('currentUser');
};

export const getCurrentUser = async () => {
    try {
        return await authFetch('/auth/me');
    } catch (error) {
        return null;
    }
};

// ========== ОБЪЕКТЫ ==========
export const getProperties = async () => {
    const response = await fetch(`${API_URL}/properties`);
    if (!response.ok) throw new Error('Ошибка загрузки');
    return response.json();
};

export const getProperty = async (id) => {
    const response = await fetch(`${API_URL}/properties/${id}`);
    if (!response.ok) throw new Error('Объект не найден');
    return response.json();
};

// ========== ИЗБРАННОЕ ==========
export const getFavorites = () => authFetch('/favorites');
export const addFavorite = (propertyId) => authFetch(`/favorites/${propertyId}`, { method: 'POST' });
export const removeFavorite = (propertyId) => authFetch(`/favorites/${propertyId}`, { method: 'DELETE' });

// ========== КОРЗИНА ==========
export const getCart = () => authFetch('/cart');
export const addToCart = (propertyId) => authFetch(`/cart/${propertyId}`, { method: 'POST' });
export const removeFromCart = (propertyId) => authFetch(`/cart/${propertyId}`, { method: 'DELETE' });

// ========== ЗАКАЗЫ ==========
export const getOrders = () => authFetch('/orders');
export const createOrder = (orderData) => authFetch('/orders', { method: 'POST', body: JSON.stringify(orderData) });

// ========== АДМИН ==========
export const getAdminStats = () => authFetch('/admin/stats');
export const getAllOrders = () => authFetch('/admin/orders');
export const updateOrderStatus = (orderId, status) => 
    authFetch(`/admin/orders/${orderId}/status`, { method: 'PUT', body: JSON.stringify({ status }) });

// ========== СООБЩЕНИЯ (ОБРАТНАЯ СВЯЗЬ) ==========
export const sendMessage = async (data) => {
    const response = await fetch(`${API_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return response.json();
};

export const getMessages = () => authFetch('/admin/messages');
export const updateMessageStatus = (messageId, status) => 
    authFetch(`/admin/messages/${messageId}/status`, { 
        method: 'PUT', 
        body: JSON.stringify({ status }) 
    });
export const deleteMessage = (messageId) => 
    authFetch(`/admin/messages/${messageId}`, { method: 'DELETE' });

// ========== УПРАВЛЕНИЕ ОБЪЕКТАМИ (АДМИН) ==========
export const createProperty = (data) => authFetch('/admin/properties', { 
    method: 'POST', 
    body: JSON.stringify(data) 
});

export const updateProperty = (id, data) => authFetch(`/admin/properties/${id}`, { 
    method: 'PUT', 
    body: JSON.stringify(data) 
});

export const deleteProperty = (id) => authFetch(`/admin/properties/${id}`, { 
    method: 'DELETE' 
});

// ========== ЗАГРУЗКА ИЗОБРАЖЕНИЙ ==========
export const uploadImages = async (files) => {
    const token = getToken();
    const formData = new FormData();
    
    for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
    }
    
    const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка загрузки');
    }
    
    return response.json();
};

// ========== ПОЛЬЗОВАТЕЛИ (АДМИН) ==========
export const getAdminUsers = () => authFetch('/admin/users');