// src/store/useStore.js
import { create } from 'zustand'
import { PROPERTIES } from '../assets/products'

// Загрузка данных из localStorage
const loadFavorites = () => {
  try {
    const saved = localStorage.getItem('favorites')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

const loadCart = () => {
  try {
    const saved = localStorage.getItem('cart')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

const loadUser = () => {
  try {
    const saved = localStorage.getItem('currentUser')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

const loadUsers = () => {
  try {
    const saved = localStorage.getItem('users')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

const loadOrders = () => {
  try {
    const saved = localStorage.getItem('orders')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

const saveFavorites = (favorites) => {
  localStorage.setItem('favorites', JSON.stringify(favorites))
}

const saveCart = (cart) => {
  localStorage.setItem('cart', JSON.stringify(cart))
}

const saveUser = (user) => {
  localStorage.setItem('currentUser', JSON.stringify(user))
}

const saveUsers = (users) => {
  localStorage.setItem('users', JSON.stringify(users))
}

const saveOrders = (orders) => {
  localStorage.setItem('orders', JSON.stringify(orders))
}

// Инициализация пользователей (админ по умолчанию)
const initUsers = () => {
  const users = loadUsers()
  if (users.length === 0) {
    const defaultUsers = [
      {
        id: 1,
        name: 'Администратор',
        email: 'admin@domontime.ru',
        password: 'admin123',
        role: 'admin',
        createdAt: new Date().toISOString()
      }
    ]
    saveUsers(defaultUsers)
    return defaultUsers
  }
  return users
}

const useStore = create((set, get) => ({
  // Данные
  properties: PROPERTIES,
  favorites: loadFavorites(),
  cart: loadCart(),
  user: loadUser(),
  users: initUsers(),
  orders: loadOrders(),
  
  // Авторизация
  login: (email, password) => {
    const users = get().users
    const foundUser = users.find(u => u.email === email && u.password === password)
    
    if (!foundUser) {
      return { success: false, error: 'Неверный email или пароль' }
    }
    
    saveUser(foundUser)
    set({ user: foundUser })
    return { success: true, user: foundUser }
  },
  
  register: (name, email, password) => {
    const users = get().users
    const existingUser = users.find(u => u.email === email)
    
    if (existingUser) {
      return { success: false, error: 'Пользователь с таким email уже существует' }
    }
    
    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
      role: 'user',
      createdAt: new Date().toISOString()
    }
    
    const updatedUsers = [...users, newUser]
    saveUsers(updatedUsers)
    saveUser(newUser)
    set({ users: updatedUsers, user: newUser })
    return { success: true, user: newUser }
  },
  
  logout: () => {
    localStorage.removeItem('currentUser')
    set({ user: null })
  },
  
  // Избранное
  toggleFavorite: (propertyId) => {
    set((state) => {
      const isFavorite = state.favorites.includes(propertyId)
      let newFavorites
      
      if (isFavorite) {
        newFavorites = state.favorites.filter(id => id !== propertyId)
      } else {
        newFavorites = [...state.favorites, propertyId]
      }
      
      saveFavorites(newFavorites)
      return { favorites: newFavorites }
    })
  },
  
  getFavoritesCount: () => {
    return get().favorites.length
  },
  
  // Корзина/бронирования
  addToCart: (propertyId) => {
    set((state) => {
      const isInCart = state.cart.some(item => item.id === propertyId)
      let newCart
      
      if (isInCart) {
        newCart = state.cart.filter(item => item.id !== propertyId)
      } else {
        newCart = [...state.cart, { id: propertyId, quantity: 1 }]
      }
      
      saveCart(newCart)
      return { cart: newCart }
    })
  },
  
  removeFromCart: (propertyId) => {
    set((state) => {
      const newCart = state.cart.filter(item => item.id !== propertyId)
      saveCart(newCart)
      return { cart: newCart }
    })
  },
  
  getCartCount: () => {
    return get().cart.length
  },
  
  // Заказы
  createOrder: (orderData) => {
    const user = get().user
    if (!user) return { success: false, error: 'Необходимо войти в аккаунт' }
    
    const cart = get().cart
    if (cart.length === 0) return { success: false, error: 'Корзина пуста' }
    
    const properties = get().properties
    const orderItems = cart.map(item => {
      const property = properties.find(p => p.id === item.id)
      return {
        id: property.id,
        name: property.name,
        price: property.price,
        quantity: item.quantity,
        sum: property.price * item.quantity,
        image: property.image
      }
    })
    
    const total = orderItems.reduce((sum, item) => sum + item.sum, 0)
    
    const newOrder = {
      id: Date.now(),
      orderNumber: `ORD-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userPhone: orderData.phone || '',
      userAddress: orderData.address || '',
      items: orderItems,
      total: total,
      status: 'Новый',
      date: new Date().toISOString(),
      paymentMethod: orderData.paymentMethod || 'Картой онлайн'
    }
    
    const orders = get().orders
    const updatedOrders = [newOrder, ...orders]
    saveOrders(updatedOrders)
    
    // Очищаем корзину
    saveCart([])
    set({ cart: [], orders: updatedOrders })
    
    return { success: true, order: newOrder }
  },
  
  getUserOrders: () => {
    const user = get().user
    if (!user) return []
    const orders = get().orders
    return orders.filter(order => order.userId === user.id)
  },
  
  getAllOrders: () => {
    return get().orders
  },
  
  updateOrderStatus: (orderId, newStatus) => {
    set((state) => {
      const updatedOrders = state.orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      )
      saveOrders(updatedOrders)
      return { orders: updatedOrders }
    })
  },
  
  // Статистика для админки
  getAdminStats: () => {
    const properties = get().properties
    const orders = get().orders
    const users = get().users
    
    const totalOrders = orders.length
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
    const totalUsers = users.filter(u => u.role !== 'admin').length
    const totalProperties = properties.length
    
    // Статистика по статусам заказов
    const ordersByStatus = {
      'Новый': orders.filter(o => o.status === 'Новый').length,
      'В обработке': orders.filter(o => o.status === 'В обработке').length,
      'Подтверждён': orders.filter(o => o.status === 'Подтверждён').length,
      'Отправлен': orders.filter(o => o.status === 'Отправлен').length,
      'Доставлен': orders.filter(o => o.status === 'Доставлен').length,
      'Отменён': orders.filter(o => o.status === 'Отменён').length
    }
    
    return {
      totalOrders,
      totalRevenue,
      totalUsers,
      totalProperties,
      ordersByStatus
    }
  },
  
  // Обновление профиля пользователя
  updateProfile: (userData) => {
    const currentUser = get().user
    if (!currentUser) return { success: false, error: 'Пользователь не авторизован' }
    
    const users = get().users
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, ...userData }
      }
      return u
    })
    
    saveUsers(updatedUsers)
    
    const updatedUser = updatedUsers.find(u => u.id === currentUser.id)
    saveUser(updatedUser)
    set({ users: updatedUsers, user: updatedUser })
    
    return { success: true, user: updatedUser }
  },
  
  // Проверка текущего пароля
  checkPassword: (password) => {
    const currentUser = get().user
    if (!currentUser) return false
    return currentUser.password === password
  }
}))

export default useStore