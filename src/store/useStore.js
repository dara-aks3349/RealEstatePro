// src/store/useStore.js
import { create } from 'zustand';
import { 
    getProperties,
    login as apiLogin,
    register as apiRegister,
    logout as apiLogout,
    getCurrentUser,
    getFavorites,
    addFavorite,
    removeFavorite,
    getCart,
    addToCart as apiAddToCart,
    removeFromCart as apiRemoveFromCart,
    getOrders,
    createOrder as apiCreateOrder
} from '../services/api';

const saveUsers = (users) => {
    localStorage.setItem('users', JSON.stringify(users));
};

const saveUser = (user) => {
    localStorage.setItem('currentUser', JSON.stringify(user));
};

const useStore = create((set, get) => ({
    properties: [],
    favorites: [],
    cart: [],
    user: null,
    orders: [],
    isLoading: false,
    
    // Загрузка объектов
    loadProperties: async () => {
        set({ isLoading: true });
        try {
            const properties = await getProperties();
            set({ properties, isLoading: false });
            return properties;
        } catch (error) {
            console.error('Ошибка загрузки:', error);
            set({ isLoading: false });
            return [];
        }
    },
    
    // ✅ ИСПРАВЛЕННЫЙ МЕТОД - ТЕПЕРЬ ЗАГРУЖАЕТ ЗАКАЗЫ
    loadUserData: async () => {
        const user = get().user;
        if (!user) return;
        
        try {
            const [favoritesList, cartList, ordersList] = await Promise.all([
                getFavorites(),
                getCart(),
                getOrders()  // ✅ ДОБАВЛЕНА ЗАГРУЗКА ЗАКАЗОВ
            ]);
            
            set({
                favorites: favoritesList.map(p => p.id),
                cart: cartList.map(p => ({ id: p.id, quantity: p.quantity })),
                orders: ordersList  // ✅ СОХРАНЯЕМ ЗАКАЗЫ
            });
        } catch (error) {
            console.error('Load user data error:', error);
        }
    },
    
    // Проверка авторизации
    checkAuth: async () => {
        try {
            const user = await getCurrentUser();
            if (user) {
                set({ user });
                await get().loadUserData();
            }
        } catch (error) {
            console.error('Auth check error:', error);
        }
    },
    
    // ========== АВТОРИЗАЦИЯ ==========
    login: async (email, password) => {
        try {
            const result = await apiLogin(email, password);
            if (result.success) {
                set({ user: result.user });
                await get().loadUserData();
                return { success: true, user: result.user };
            }
            return { success: false, error: result.error };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    register: async (name, email, password) => {
        try {
            const result = await apiRegister(name, email, password);
            if (result.success) {
                set({ user: result.user });
                return { success: true, user: result.user };
            }
            return { success: false, error: result.error };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    logout: () => {
        apiLogout();
        set({ user: null, favorites: [], cart: [], orders: [] });
    },
    
    // ========== ИЗБРАННОЕ ==========
    toggleFavorite: async (propertyId) => {
        const user = get().user;
        if (!user) {
            console.log('Войдите в аккаунт');
            return;
        }
        
        const isFavorite = get().favorites.includes(propertyId);
        try {
            if (isFavorite) {
                await removeFavorite(propertyId);
                set((state) => ({
                    favorites: state.favorites.filter(id => id !== propertyId)
                }));
            } else {
                await addFavorite(propertyId);
                set((state) => ({
                    favorites: [...state.favorites, propertyId]
                }));
            }
        } catch (error) {
            console.error('Toggle favorite error:', error);
        }
    },
    
    getFavoritesCount: () => get().favorites.length,
    
    // ========== КОРЗИНА ==========
    addToCart: async (propertyId) => {
        const user = get().user;
        if (!user) {
            console.log('Войдите в аккаунт');
            return;
        }
        
        const isInCart = get().cart.some(item => item.id === propertyId);
        try {
            if (isInCart) {
                await apiRemoveFromCart(propertyId);
                set((state) => ({
                    cart: state.cart.filter(item => item.id !== propertyId)
                }));
            } else {
                await apiAddToCart(propertyId);
                set((state) => ({
                    cart: [...state.cart, { id: propertyId, quantity: 1 }]
                }));
                // Отправляем цель "Бронирование объекта" в Яндекс.Метрику
                if (window.ym) {
                    window.ym(114708830, 'reachGoal', 'booking_click');
                }
            }
        } catch (error) {
            console.error('Add to cart error:', error);
        }
    },
    
    removeFromCart: async (propertyId) => {
        try {
            await apiRemoveFromCart(propertyId);
            set((state) => ({
                cart: state.cart.filter(item => item.id !== propertyId)
            }));
        } catch (error) {
            console.error('Remove from cart error:', error);
        }
    },
    
    getCartCount: () => get().cart.length,
    
    // ========== ЗАКАЗЫ ==========
    createOrder: async (orderData) => {
        const user = get().user;
        if (!user) return { success: false, error: 'Необходимо войти' };
        
        const cart = get().cart;
        if (cart.length === 0) return { success: false, error: 'Корзина пуста' };
        
        const properties = get().properties;
        const orderItems = cart.map(item => {
            const property = properties.find(p => p.id === item.id);
            return {
                id: property.id,
                name: property.name,
                price: property.price,
                quantity: item.quantity || 1,
                sum: property.price * (item.quantity || 1),
                image: property.image || property.images?.[0] || '/images/placeholder.jpg'
            };
        });
        
        const total = orderItems.reduce((sum, item) => sum + item.sum, 0);
        
        try {
            const order = await apiCreateOrder({
                name: orderData.name || user.name,
                email: orderData.email || user.email,
                phone: orderData.phone || '',
                address: orderData.address || '',
                items: orderItems,
                total: total,
                paymentMethod: orderData.paymentMethod || 'Картой онлайн'
            });
            
            // ✅ После создания заказа обновляем список заказов
            const updatedOrders = await getOrders();
            set({ 
                cart: [],
                orders: updatedOrders 
            });
            
            return { success: true, order };
        } catch (error) {
            console.error('Create order error:', error);
            return { success: false, error: error.message };
        }
    },
    
    getUserOrders: () => get().orders,
    
    // ========== ПРОФИЛЬ ==========
    updateProfile: (userData) => {
        const currentUser = get().user;
        if (!currentUser) return { success: false, error: 'Пользователь не авторизован' };
        
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const updatedUsers = users.map(u => {
            if (u.id === currentUser.id) {
                return { ...u, ...userData };
            }
            return u;
        });
        
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        const updatedUser = updatedUsers.find(u => u.id === currentUser.id);
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        set({ user: updatedUser });
        
        return { success: true, user: updatedUser };
    },
    
    checkPassword: (password) => {
        const currentUser = get().user;
        if (!currentUser) return false;
        return currentUser.password === password;
    },
    
    // ========== АДМИН ==========
    getAdminStats: async () => {
        const { getAdminStats } = await import('../services/api');
        return getAdminStats();
    }
}));

export default useStore;