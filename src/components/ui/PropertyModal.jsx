// src/components/ui/PropertyModal.jsx
import { useState, useEffect } from 'react'
import useStore from '../../store/useStore'
import { useNotify } from '../../context/NotifyContext'
import { getPropertyTypeName } from '../../assets/products'

// ========== ИПОТЕЧНЫЙ КАЛЬКУЛЯТОР ==========
const MortgageCalculator = ({ price }) => {
  const [initialPercent, setInitialPercent] = useState(20)
  const [rate, setRate] = useState(17)
  const [term, setTerm] = useState(20)

  const loanAmount = price - (price * initialPercent / 100)
  const monthlyRate = (rate / 100) / 12
  const months = term * 12
  let monthlyPayment = 0
  if (monthlyRate === 0) {
    monthlyPayment = loanAmount / months
  } else {
    monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1))
  }

  return (
    <div className="mortgage-calculator-section">
      <h3>💰 Ипотечный калькулятор</h3>
      <div className="mortgage-form">
        <div className="mortgage-field">
          <label>Первоначальный взнос (%)</label>
          <input type="number" value={initialPercent} onChange={e => setInitialPercent(+e.target.value)} step="5" />
        </div>
        <div className="mortgage-field">
          <label>Процентная ставка (%)</label>
          <input type="number" value={rate} onChange={e => setRate(+e.target.value)} step="0.5" />
        </div>
        <div className="mortgage-field">
          <label>Срок кредита (лет)</label>
          <input type="number" value={term} onChange={e => setTerm(+e.target.value)} />
        </div>
        <div className="mortgage-result">
          <div className="mortgage-payment">{Math.round(monthlyPayment).toLocaleString()} ₽</div>
          <div>ежемесячный платеж</div>
          <small>Сумма кредита: {Math.round(loanAmount).toLocaleString()} ₽</small>
        </div>
      </div>
    </div>
  )
}

function PropertyModal({ property, onClose }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const favorites = useStore(state => state.favorites)
  const cart = useStore(state => state.cart)
  const toggleFavorite = useStore(state => state.toggleFavorite)
  const addToCart = useStore(state => state.addToCart)
  const { push } = useNotify()

  const isFavorite = favorites.includes(property.id)
  const isInCart = cart.some(item => item.id === property.id)

  let images = []
  if (property.images && property.images.length > 0) {
    images = property.images
  } else if (property.image) {
    images = [property.image]
  } else {
    images = ['/images/placeholder.jpg']
  }

  useEffect(() => {
    const scrollY = window.scrollY
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'
    document.body.style.overflow = 'hidden'

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)

    return () => {
      const scrollY = document.body.style.top
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.overflow = ''
      window.scrollTo(0, parseInt(scrollY || '0') * -1)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  const nextImage = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const prevImage = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const handleFavorite = () => {
    toggleFavorite(property.id)
    if (!isFavorite) {
      push('❤️ Добавлено в избранное', 'success')
    } else {
      push('💔 Удалено из избранного', 'info')
    }
  }

  const handleBook = () => {
    addToCart(property.id)
    if (!isInCart) {
      push('✅ Добавлено в бронирования', 'success')
    } else {
      push('🗑️ Удалено из бронирований', 'info')
    }
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  // Определяем, является ли объект продажей (для отображения ипотечного калькулятора)
  const isForSale = property.dealType === 'sale' || property.rentalType === 'Продажа'

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-window" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        
        <div className="modal-gallery">
          <div className="gallery-main">
            {images.length > 1 && (
              <button className="gallery-nav gallery-prev" onClick={prevImage}>‹</button>
            )}
            <img src={images[currentImageIndex]} alt={property.name} className="gallery-image" />
            {images.length > 1 && (
              <button className="gallery-nav gallery-next" onClick={nextImage}>›</button>
            )}
          </div>
          
          {images.length > 1 && (
            <div className="gallery-thumbnails">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  className={`thumbnail-btn ${currentImageIndex === idx ? 'active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setCurrentImageIndex(idx)
                  }}
                >
                  <img src={img} alt={`Фото ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="modal-info">
          <div className="modal-header">
            <div className="modal-price">
              {property.price?.toLocaleString() || property.price} ₽
              <span className="modal-price-period">
                {property.rentalType === 'Посуточная аренда' ? '/сут' : property.rentalType === 'Продажа' ? '' : '/мес'}
              </span>
            </div>
            <div className="modal-rental-type">{property.rentalType}</div>
          </div>
          
          <h2 className="modal-name">{property.name}</h2>
          <div className="modal-address">{property.address}, {property.city}</div>
          
          <div className="modal-details">
            <div className="detail-item"><span className="detail-icon">🏠</span><span>{getPropertyTypeName(property.type)}</span></div>
            <div className="detail-item"><span className="detail-icon">📏</span><span>{property.area} м²</span></div>
            <div className="detail-item"><span className="detail-icon">🛏️</span><span>{property.rooms} {property.rooms === 1 ? 'комната' : property.rooms <= 4 ? 'комнаты' : 'комнат'}</span></div>
            <div className="detail-item"><span className="detail-icon">🏢</span><span>{property.floor}/{property.totalFloors} этаж</span></div>
          </div>
          
          <div className="modal-description">
            <h3>Описание</h3>
            <p>{property.description || 'Нет описания'}</p>
          </div>

          {/* Особенности объекта (если есть) */}
          {property.features && property.features.length > 0 && (
            <div className="modal-features">
              <h3>✨ Особенности</h3>
              <div className="features-list">
                {property.features.map((feature, idx) => (
                  <span key={idx} className="feature-tag">{feature}</span>
                ))}
              </div>
            </div>
          )}
          
          {/* Ипотечный калькулятор (только для продажи) */}
          {isForSale && <MortgageCalculator price={property.price} />}

          {/* Юридическая проверка (только для продажи) */}
          {isForSale && (
            <div className="legal-check-section">
              <h3>⚖️ Юридическая проверка объекта</h3>
              <div className="legal-items">
                <div className="legal-item verified">
                  <span className="legal-icon">✅</span>
                  <div>
                    <strong>Выписка из ЕГРН</strong>
                    <p>Получена, обременений нет</p>
                  </div>
                </div>
                <div className="legal-item verified">
                  <span className="legal-icon">✅</span>
                  <div>
                    <strong>Проверка собственников</strong>
                    <p>Все собственники дееспособны</p>
                  </div>
                </div>
                <div className="legal-item verified">
                  <span className="legal-icon">✅</span>
                  <div>
                    <strong>История перехода прав</strong>
                    <p>Чистая, без перепродаж</p>
                  </div>
                </div>
                <div className="legal-item verified">
                  <span className="legal-icon">✅</span>
                  <div>
                    <strong>Судебные споры</strong>
                    <p>Не зарегистрированы</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div className="modal-actions">
            <button className={`modal-fav-btn ${isFavorite ? 'active' : ''}`} onClick={handleFavorite}>
              {isFavorite ? '❤️ В избранном' : '🤍 В избранное'}
            </button>
            <button className={`modal-book-btn ${isInCart ? 'booked' : ''}`} onClick={handleBook}>
              {isInCart ? (isForSale ? '✅ В сделке' : '✅ Забронировано') : (isForSale ? '📝 В сделку' : '📅 Забронировать')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PropertyModal