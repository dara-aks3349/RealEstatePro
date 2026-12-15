// src/pages/CatalogPage.jsx
import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import PropertyCard from '../components/ui/PropertyCard'
import { CITIES } from '../assets/products'
import useStore from '../store/useStore'

const ITEMS_PER_PAGE = 6

function CatalogPage() {
  const properties = useStore((state) => state.properties) || []
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState({
    city: 'all',
    priceMin: '',
    priceMax: '',
    rentalType: 'all',
    propertyType: 'all',
    rooms: 'all',
  })
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const cityFromUrl = searchParams.get('city')
    if (cityFromUrl && CITIES.includes(cityFromUrl)) {
      setFilters(prev => ({ ...prev, city: cityFromUrl }))
      setCurrentPage(1)
    }
  }, [searchParams])

  const filteredProperties = useMemo(() => {
    let list = [...properties]

    if (filters.city !== 'all') {
      list = list.filter(p => p.city === filters.city)
    }
    if (filters.priceMin) {
      list = list.filter(p => p.price >= parseInt(filters.priceMin))
    }
    if (filters.priceMax) {
      list = list.filter(p => p.price <= parseInt(filters.priceMax))
    }
    if (filters.rentalType !== 'all') {
      list = list.filter(p => p.rentalType === filters.rentalType)
    }
    if (filters.propertyType !== 'all') {
      list = list.filter(p => p.type === filters.propertyType)
    }
    if (filters.rooms !== 'all') {
      if (filters.rooms === 'studio') {
        list = list.filter(p => p.rooms === 1 && p.area < 30)
      } else if (filters.rooms === '3plus') {
        list = list.filter(p => p.rooms >= 3)
      } else {
        list = list.filter(p => p.rooms === parseInt(filters.rooms))
      }
    }

    return list
  }, [filters, properties])

  const totalPages = Math.ceil(filteredProperties.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const currentProperties = filteredProperties.slice(startIndex, endIndex)

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
    
    if (key === 'city') {
      if (value === 'all') {
        const newParams = new URLSearchParams(searchParams)
        newParams.delete('city')
        setSearchParams(newParams)
      } else {
        setSearchParams({ city: value })
      }
    }
  }

  const resetFilters = () => {
    setFilters({
      city: 'all',
      priceMin: '',
      priceMax: '',
      rentalType: 'all',
      propertyType: 'all',
      rooms: 'all',
    })
    setCurrentPage(1)
    setSearchParams({})
  }

  const goToPage = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderPaginationNumbers = () => {
    const buttons = []
    const maxVisible = 5

    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2))
    let endPage = Math.min(totalPages, startPage + maxVisible - 1)

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1)
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          onClick={() => goToPage(i)}
          className={`pagination-btn ${currentPage === i ? 'active' : ''}`}
        >
          {i}
        </button>
      )
    }

    return buttons
  }

  return (
    <div className="catalog-page">
      <Header />
      
      <main className="catalog-main">
        <div className="catalog-container">
          {/* Фильтры */}
          <aside className="catalog-filters">
            <h2 className="filters-title">Фильтры</h2>
            
            {/* Город */}
            <div className="filter-group">
              <h3 className="filter-label">Город</h3>
              <div className="filter-options filter-cities">
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="city" 
                    value="all"
                    checked={filters.city === 'all'}
                    onChange={() => handleFilterChange('city', 'all')}
                  />
                  <span>Все города</span>
                </label>
                {CITIES.map(city => (
                  <label key={city} className="filter-option">
                    <input 
                      type="radio" 
                      name="city" 
                      value={city}
                      checked={filters.city === city}
                      onChange={() => handleFilterChange('city', city)}
                    />
                    <span>{city}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Цена */}
            <div className="filter-group">
              <h3 className="filter-label">Цена</h3>
              <div className="price-inputs">
                <input 
                  type="number" 
                  className="price-input" 
                  placeholder="от"
                  value={filters.priceMin}
                  onChange={(e) => handleFilterChange('priceMin', e.target.value)}
                />
                <span className="price-separator">-</span>
                <input 
                  type="number" 
                  className="price-input" 
                  placeholder="до"
                  value={filters.priceMax}
                  onChange={(e) => handleFilterChange('priceMax', e.target.value)}
                />
              </div>
            </div>

            {/* Тип сделки */}
            <div className="filter-group">
              <h3 className="filter-label">Тип сделки</h3>
              <div className="filter-options">
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rentalType" 
                    value="all"
                    checked={filters.rentalType === 'all'}
                    onChange={() => handleFilterChange('rentalType', 'all')}
                  />
                  <span>Все типы</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rentalType" 
                    value="Длительная аренда"
                    checked={filters.rentalType === 'Длительная аренда'}
                    onChange={() => handleFilterChange('rentalType', 'Длительная аренда')}
                  />
                  <span>Длительная аренда</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rentalType" 
                    value="Посуточная аренда"
                    checked={filters.rentalType === 'Посуточная аренда'}
                    onChange={() => handleFilterChange('rentalType', 'Посуточная аренда')}
                  />
                  <span>Посуточная аренда</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rentalType" 
                    value="Продажа"
                    checked={filters.rentalType === 'Продажа'}
                    onChange={() => handleFilterChange('rentalType', 'Продажа')}
                  />
                  <span>Продажа</span>
                </label>
              </div>
            </div>

            {/* Тип жилья */}
            <div className="filter-group">
              <h3 className="filter-label">Тип жилья</h3>
              <div className="filter-options">
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="propertyType" 
                    value="all"
                    checked={filters.propertyType === 'all'}
                    onChange={() => handleFilterChange('propertyType', 'all')}
                  />
                  <span>Все типы</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="propertyType" 
                    value="apartment"
                    checked={filters.propertyType === 'apartment'}
                    onChange={() => handleFilterChange('propertyType', 'apartment')}
                  />
                  <span>Квартира</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="propertyType" 
                    value="room"
                    checked={filters.propertyType === 'room'}
                    onChange={() => handleFilterChange('propertyType', 'room')}
                  />
                  <span>Комната</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="propertyType" 
                    value="house"
                    checked={filters.propertyType === 'house'}
                    onChange={() => handleFilterChange('propertyType', 'house')}
                  />
                  <span>Дом</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="propertyType" 
                    value="commercial"
                    checked={filters.propertyType === 'commercial'}
                    onChange={() => handleFilterChange('propertyType', 'commercial')}
                  />
                  <span>Коммерческая</span>
                </label>
              </div>
            </div>

            {/* Количество комнат */}
            <div className="filter-group">
              <h3 className="filter-label">Количество комнат</h3>
              <div className="filter-options">
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rooms" 
                    value="all"
                    checked={filters.rooms === 'all'}
                    onChange={() => handleFilterChange('rooms', 'all')}
                  />
                  <span>Любое</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rooms" 
                    value="studio"
                    checked={filters.rooms === 'studio'}
                    onChange={() => handleFilterChange('rooms', 'studio')}
                  />
                  <span>Студия</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rooms" 
                    value="1"
                    checked={filters.rooms === '1'}
                    onChange={() => handleFilterChange('rooms', '1')}
                  />
                  <span>1-комнатная</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rooms" 
                    value="2"
                    checked={filters.rooms === '2'}
                    onChange={() => handleFilterChange('rooms', '2')}
                  />
                  <span>2-комнатная</span>
                </label>
                <label className="filter-option">
                  <input 
                    type="radio" 
                    name="rooms" 
                    value="3plus"
                    checked={filters.rooms === '3plus'}
                    onChange={() => handleFilterChange('rooms', '3plus')}
                  />
                  <span>3+ комнат</span>
                </label>
              </div>
            </div>

            {/* Кнопка сброса */}
            <button className="reset-filters-btn" onClick={resetFilters}>
              Сбросить фильтры
            </button>
          </aside>

          {/* Результаты */}
          <div className="catalog-results">
            <h1 className="catalog-title">Каталог</h1>
            
            {filteredProperties.length === 0 ? (
              <div className="no-results">
                <p>По вашему запросу ничего не найдено</p>
              </div>
            ) : (
              <>
                <div className="results-count">
                  Найдено: {filteredProperties.length} объектов • Страница {currentPage} из {totalPages}
                </div>
                <div className="properties-grid">
                  {currentProperties.map(property => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
                
                {/* Пагинация */}
                {totalPages > 1 && (
                  <div className="pagination-container">
                    <button 
                      onClick={() => goToPage(1)} 
                      disabled={currentPage === 1}
                      className="pagination-btn"
                    >
                      «
                    </button>
                    <button 
                      onClick={() => goToPage(currentPage - 1)} 
                      disabled={currentPage === 1}
                      className="pagination-btn"
                    >
                      ‹
                    </button>
                    {renderPaginationNumbers()}
                    <button 
                      onClick={() => goToPage(currentPage + 1)} 
                      disabled={currentPage === totalPages}
                      className="pagination-btn"
                    >
                      ›
                    </button>
                    <button 
                      onClick={() => goToPage(totalPages)} 
                      disabled={currentPage === totalPages}
                      className="pagination-btn"
                    >
                      »
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}

export default CatalogPage