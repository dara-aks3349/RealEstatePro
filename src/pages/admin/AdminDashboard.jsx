// src/pages/admin/AdminDashboard.jsx
import { useState, useEffect } from 'react'
import useStore from '../../store/useStore'
import { formatPrice } from '../../utils/formatters'

function AdminDashboard() {
  const properties = useStore((state) => state.properties) || []
  const users = useStore((state) => state.users) || []
  const orders = useStore((state) => state.orders) || []
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalUsers: 0,
    totalProperties: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true)
        const adminStats = await useStore.getState().getAdminStats()
        if (adminStats) {
          setStats(adminStats)
        }
      } catch (error) {
        console.error('Ошибка загрузки статистики:', error)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  // Безопасное получение обычных пользователей
  const regularUsers = (users || []).filter(u => u.role !== 'admin')
  
  const totalProperties = (properties || []).length
  const totalOrders = (orders || []).length
  const totalUsers = regularUsers.length
  const totalRevenue = (orders || []).reduce((sum, order) => sum + (order.total || 0), 0)

  // Статистика по категориям
  const categoryStats = {
    apartment: (properties || []).filter(p => p.type === 'apartment').length,
    room: (properties || []).filter(p => p.type === 'room').length,
    house: (properties || []).filter(p => p.type === 'house').length,
    commercial: (properties || []).filter(p => p.type === 'commercial').length
  }

  // Статистика по городам
  const cityStats = {}
  ;(properties || []).forEach(p => {
    if (p.city) {
      cityStats[p.city] = (cityStats[p.city] || 0) + 1
    }
  })

  const statsItems = [
    { icon: '🏠', label: 'Объектов', value: totalProperties, color: '#243F5C' },
    { icon: '📋', label: 'Заказов', value: totalOrders, color: '#3b82f6' },
    { icon: '👥', label: 'Пользователей', value: totalUsers, color: '#10b981' },
    { icon: '💰', label: 'Выручка', value: formatPrice(totalRevenue), color: '#f59e0b' }
  ]

  // Категории с цветами
  const categoryColors = {
    apartment: '#3b82f6',
    room: '#10b981',
    house: '#f59e0b',
    commercial: '#8b5cf6'
  }

  const categoryLabels = {
    apartment: '🏢 Квартиры',
    room: '🚪 Комнаты',
    house: '🏠 Дома',
    commercial: '🏢 Коммерческая'
  }

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{ fontSize: '24px' }}>⏳ Загрузка статистики...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>📊 Панель администратора</h1>
        <p className="admin-subtitle">Управление сервисом RealEstatePro</p>
      </div>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📈 Обзор
        </button>
        <button
          className={`admin-tab ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          🏷️ Категории
        </button>
        <button
          className={`admin-tab ${activeTab === 'cities' ? 'active' : ''}`}
          onClick={() => setActiveTab('cities')}
        >
          🌆 Города
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="stats-grid">
          {statsItems.map((stat) => (
            <div key={stat.label} className="stat-card">
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="stats-section">
          <h3>🏷️ Распределение по категориям</h3>
          {totalProperties === 0 ? (
            <div className="empty-state">Нет данных о категориях</div>
          ) : (
            <div className="category-stats">
              {Object.entries(categoryStats).map(([key, count]) => (
                <div key={key} className="category-item">
                  <span className="category-name">{categoryLabels[key] || key}</span>
                  <div className="category-bar">
                    <div 
                      className="category-fill" 
                      style={{ 
                        width: `${(count / totalProperties) * 100}%`,
                        background: categoryColors[key] || '#6b7280'
                      }}
                    />
                  </div>
                  <span className="category-count">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'cities' && (
        <div className="stats-section">
          <h3>🌆 Все города</h3>
          {Object.keys(cityStats).length === 0 ? (
            <div className="empty-state">Нет данных о городах</div>
          ) : (
            <div className="city-stats">
              {Object.entries(cityStats)
                .sort((a, b) => b[1] - a[1])
                .map(([city, count]) => (
                  <div key={city} className="city-item">
                    <span className="city-name">{city}</span>
                    <div className="city-bar">
                      <div 
                        className="city-fill" 
                        style={{ 
                          width: `${(count / totalProperties) * 100}%`,
                          background: '#243F5C'
                        }}
                      />
                    </div>
                    <span className="city-count">{count}</span>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminDashboard