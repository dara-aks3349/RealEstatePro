// src/components/ui/PropertyCard.jsx
import { useState } from 'react'
import useStore from '../../store/useStore'
import { useNotify } from '../../context/NotifyContext'
import { getPropertyTypeName } from '../../assets/products'
import PropertyModal from './PropertyModal'

function PropertyCard({ property }) {
  const [showModal, setShowModal] = useState(false)
  const favorites = useStore(state => state.favorites)
  const cart = useStore(state => state.cart)
  const toggleFavorite = useStore(state => state.toggleFavorite)
  const addToCart = useStore(state => state.addToCart)
  const { push } = useNotify()

  const isFavorite = favorites.includes(property.id)
  const isInCart = cart.some(item => item.id === property.id)

  const handleFavorite = (e) => {
    e.stopPropagation()
    toggleFavorite(property.id)
    if (!isFavorite) {
      push('❤️ Добавлено в избранное', 'success')
    } else {
      push('💔 Удалено из избранного', 'info')
    }
  }

  const handleBook = (e) => {
    e.stopPropagation()
    addToCart(property.id)
    if (!isInCart) {
      push('✅ Добавлено в бронирования', 'success')
    } else {
      push('🗑️ Удалено из бронирований', 'info')
    }
  }

  const openModal = (e) => {
    e.stopPropagation()
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
  }

  const imageUrl = property.image || property.images?.[0] || '/images/placeholder.jpg'

  return (
    <>
      {showModal && <PropertyModal property={property} onClose={closeModal} />}
      
      <div className="property-card">
        <div className="property-image" onClick={openModal}>
          <div className="property-image-wrapper">
            <img src={imageUrl} alt={property.name} />
            <div className="property-image-overlay">
              <span className="view-details">🔍 Подробнее</span>
            </div>
          </div>
        </div>
        <div className="property-info">
          <div className="property-price">{property.price.toLocaleString()} ₽{property.rentalType === 'Посуточная аренда' ? '/сут' : '/мес'}</div>
          <div className="property-rental-type">{property.rentalType}</div>
          <h3 className="property-name">{property.name}</h3>
          <div className="property-address">{property.address}, {property.city}</div>
          <div className="property-details">
            {getPropertyTypeName(property.type)}, {property.area} м², {property.floor}/{property.totalFloors} этаж
          </div>
          
          <div className="property-actions" onClick={(e) => e.stopPropagation()}>
            <button 
              className={`property-fav-btn ${isFavorite ? 'active' : ''}`}
              onClick={handleFavorite}
              title={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
            >
              ❤️
            </button>
            <button 
              className="property-book-btn"
              onClick={handleBook}
              title={isInCart ? 'Удалить из бронирований' : 'Забронировать'}
            >
              {isInCart ? '✅ Забронировано' : 'Забронировать'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default PropertyCard