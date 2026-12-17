// src/pages/CartPage.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import useStore from '../store/useStore'
import { useNotify } from '../context/NotifyContext'

function CartPage() {
  const navigate = useNavigate()
  const cart = useStore((state) => state.cart)
  const properties = useStore((state) => state.properties)
  const removeFromCart = useStore((state) => state.removeFromCart)
  const createOrder = useStore((state) => state.createOrder)
  const user = useStore((state) => state.user)
  const { push } = useNotify()

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    paymentMethod: 'Картой онлайн'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const cartItems = cart
    .map((item) => {
      const property = properties.find((p) => p.id === item.id)
      return property ? { ...property, quantity: item.quantity } : null
    })
    .filter(Boolean)

  const totalSum = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const handleRemove = (id) => {
    removeFromCart(id)
    push('🗑️ Объект удален из бронирований', 'info')
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault()
    
    if (!user) {
      push('Пожалуйста, войдите в аккаунт для оформления бронирования', 'error')
      return
    }
    
    if (!formData.name || !formData.email || !formData.phone) {
      push('Пожалуйста, заполните все поля формы', 'error')
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const result = await createOrder({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address || '',
        paymentMethod: formData.paymentMethod
      })
      
      if (result.success) {
        push(`🎉 Заказ ${result.order.orderNumber} успешно оформлен! Менеджер свяжется с вами`, 'success')
        setShowForm(false)
        setFormData({
          name: user?.name || '',
          email: user?.email || '',
          phone: '',
          paymentMethod: 'Картой онлайн'
        })
        navigate('/profile')
      } else {
        push(result.error || 'Ошибка при оформлении заказа', 'error')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      push('Ошибка при оформлении заказа', 'error')
    }
    
    setIsSubmitting(false)
  }

  if (cartItems.length === 0) {
    return (
      <>
        <Header />
        <div className="cart-page">
          <div className="container">
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <h2 className="empty-state-title">Бронирований пока нет</h2>
              <p className="empty-state-text">
                У вас ещё нет забронированных объектов.<br />
                Начните поиск идеального жилья прямо сейчас!
              </p>
              <Link to="/catalog" className="empty-state-link">
                Перейти в каталог
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="cart-page">
        <div className="container">
          <h1>📋 Бронирования</h1>
          
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Объект</th>
                  <th>Цена</th>
                  <th>Сумма</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="cart-item-info">
                        <img src={item.image || item.images?.[0] || '/images/placeholder.jpg'} alt={item.name} className="cart-item-img" />
                        <div>
                          <strong>{item.name}</strong>
                          <div className="cart-item-address">
                            {item.address}, {item.city}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{item.price.toLocaleString()} ₽{item.rentalType === 'Посуточная аренда' ? '/сут' : '/мес'}</td>
                    <td>
                      <strong>{(item.price * item.quantity).toLocaleString()} ₽</strong>
                    </td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleRemove(item.id)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="cart-total">
            <strong>Итого: {totalSum.toLocaleString()} ₽</strong>
            {!showForm ? (
              <button className="btn btn-primary btn-lg" onClick={() => setShowForm(true)}>
                Оформить бронирование
              </button>
            ) : null}
          </div>
          
          {showForm && (
            <div className="order-form-container">
              <div className="content-card">
                <h2>📝 Оформление бронирования</h2>
                <form className="order-form" onSubmit={handleSubmitOrder}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Ваше имя *</label>
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Иван Петров"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Email *</label>
                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        inputMode="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Телефон *</label>
                      <input
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        inputMode="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+7 (999) 123-45-67"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Способ оплаты</label>
                    <select
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleInputChange}
                    >
                      <option value="Картой онлайн">💳 Картой онлайн</option>
                      <option value="Наличными">💰 Наличными при заселении</option>
                      <option value="Переводом на карту">🏦 Переводом на карту</option>
                      <option value="СБП">📱 Система быстрых платежей (СБП)</option>
                    </select>
                  </div>
                  
                  <div className="order-summary">
                    <h3>Детали заказа</h3>
                    {cartItems.map(item => (
                      <div key={item.id} className="order-summary-item">
                        <span>{item.name}</span>
                        <span>{item.price.toLocaleString()} ₽ × {item.quantity}</span>
                        <span>{(item.price * item.quantity).toLocaleString()} ₽</span>
                      </div>
                    ))}
                    <div className="order-summary-total">
                      <strong>Итого к оплате:</strong>
                      <strong>{totalSum.toLocaleString()} ₽</strong>
                    </div>
                  </div>
                  
                  <div className="order-form-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                      Отмена
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Оформление...' : 'Подтвердить бронирование'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}

export default CartPage