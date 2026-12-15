// src/pages/admin/AdminProperties.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import useStore from '../../store/useStore'
import { deleteProperty } from '../../services/api'
import { useNotify } from '../../context/NotifyContext'

function AdminProperties() {
  const properties = useStore((state) => state.properties) || []
  const loadProperties = useStore((state) => state.loadProperties)
  const [filterType, setFilterType] = useState('all')
  const [filterCity, setFilterCity] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const { push } = useNotify()

  // Получаем уникальные города для фильтра
  const cities = ['all', ...new Set(properties.map(p => p.city))]

  useEffect(() => {
    const load = async () => {
      await loadProperties()
      setIsLoading(false)
    }
    load()
  }, [loadProperties])

  const handleDelete = async (id, name) => {
    if (!confirm(`Удалить объект "${name}"?`)) return
    
    try {
      await deleteProperty(id)
      await loadProperties()
      push('✅ Объект удален', 'success')
    } catch (error) {
      console.error('Ошибка:', error)
      push('❌ Ошибка при удалении', 'error')
    }
  }

  // Фильтрация объектов
  const filteredProperties = properties.filter(property => {
    const matchesType = filterType === 'all' || property.type === filterType
    const matchesCity = filterCity === 'all' || property.city === filterCity
    const matchesSearch = property.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false
    return matchesType && matchesCity && matchesSearch
  })

  // Компонент скелетона для строки таблицы
  const SkeletonRow = () => (
    <div className="table-row skeleton">
      <div className="skeleton-cell"></div>
      <div className="skeleton-cell"></div>
      <div className="skeleton-cell"></div>
      <div className="skeleton-cell"></div>
      <div className="skeleton-cell"></div>
      <div className="skeleton-cell"></div>
      <div className="skeleton-cell"></div>
      <div className="skeleton-cell"></div>
      <div className="skeleton-cell"></div>
    </div>
  )

  return (
    <div className="admin-properties">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#243F5C' }}>🏢 Управление объектами ({filteredProperties.length})</h1>
        <Link to="/admin/properties/new" className="btn btn-primary" style={{ padding: '10px 24px' }}>
          ➕ Добавить объект
        </Link>
      </div>

      {/* Фильтры */}
      <div className="filters-bar">
        <input
          type="text"
          placeholder="Поиск по названию..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        
        <select 
          value={filterType} 
          onChange={(e) => setFilterType(e.target.value)}
          className="filter-select"
        >
          <option value="all">Все типы</option>
          <option value="apartment">Квартиры</option>
          <option value="room">Комнаты</option>
          <option value="house">Дома</option>
          <option value="commercial">Коммерческая</option>
        </select>
        
        <select 
          value={filterCity} 
          onChange={(e) => setFilterCity(e.target.value)}
          className="filter-select"
        >
          <option value="all">Все города</option>
          {cities.filter(c => c !== 'all').map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      {/* Таблица с фиксированной структурой */}
      <div className="properties-table-container">
        <div className="properties-table">
          {/* Заголовок таблицы */}
          <div className="table-header">
            <div>ID</div>
            <div>ИЗОБРАЖЕНИЕ</div>
            <div>НАЗВАНИЕ</div>
            <div>ГОРОД</div>
            <div>ТИП</div>
            <div>ЦЕНА</div>
            <div>ДЕЙСТВИЯ</div>
          </div>

          {/* Тело таблицы */}
          <div className="table-body" style={{ minHeight: '400px' }}>
            {isLoading ? (
              Array(5).fill().map((_, i) => <SkeletonRow key={i} />)
            ) : filteredProperties.length === 0 ? (
              <div className="empty-state">
                {searchQuery || filterType !== 'all' || filterCity !== 'all' 
                  ? 'Ничего не найдено' 
                  : 'Нет объектов недвижимости'}
              </div>
            ) : (
              filteredProperties.map(property => (
                <div key={property.id} className="table-row">
                  <div className="table-cell">#{property.id}</div>
                  <div className="table-cell">
                    <img 
                      src={property.images?.[0] || '/images/placeholder.jpg'} 
                      alt={property.name} 
                      style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                  </div>
                  <div className="table-cell property-title">{property.name}</div>
                  <div className="table-cell">{property.city}</div>
                  <div className="table-cell">
                    {property.type === 'apartment' ? '🏢 Квартира' : 
                     property.type === 'room' ? '🚪 Комната' : 
                     property.type === 'house' ? '🏠 Дом' : 
                     '🏢 Коммерческая'}
                  </div>
                  <div className="table-cell price">{property.price?.toLocaleString()} ₽</div>
                  <div className="table-cell">
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Link 
                        to={`/admin/properties/edit/${property.id}`} 
                        className="btn btn-secondary" 
                        style={{ padding: '4px 12px', fontSize: '12px' }}
                      >
                        ✏️
                      </Link>
                      <button 
                        onClick={() => handleDelete(property.id, property.name)}
                        className="btn btn-danger" 
                        style={{ padding: '4px 12px', fontSize: '12px' }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminProperties