// src/pages/admin/AdminOrders.jsx
import { useState, useEffect } from 'react'

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const statuses = ['Новый', 'В обработке', 'Подтверждён', 'Отправлен', 'Доставлен', 'Отменён']
  
  const getStatusColor = (status) => {
    const colors = {
      'Новый': '#3b82f6',
      'В обработке': '#f59e0b',
      'Подтверждён': '#8b5cf6',
      'Отправлен': '#06b6d4',
      'Доставлен': '#10b981',
      'Отменён': '#ef4444'
    }
    return colors[status] || '#6b7280'
  }

  // Загружаем заказы из API
  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem('authToken')
        const response = await fetch('http://localhost:5000/api/admin/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()
        setOrders(data)
        setError(null)
      } catch (err) {
        console.error('Ошибка загрузки заказов:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    loadOrders()
  }, [])

  // Обновление статуса заказа
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('authToken')
      const response = await fetch(`http://localhost:5000/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      // Обновляем список заказов после изменения статуса
      const updatedOrders = await fetch('http://localhost:5000/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await updatedOrders.json()
      setOrders(data)
      
    } catch (err) {
      console.error('Ошибка обновления статуса:', err)
      alert('Ошибка при обновлении статуса')
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '24px' }}>⏳ Загрузка заказов...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'red' }}>
        <div style={{ fontSize: '24px' }}>❌ Ошибка: {error}</div>
        <p style={{ marginTop: '10px' }}>Проверьте, что бэкенд запущен и вы авторизованы как администратор</p>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', background: '#fff', borderRadius: '20px' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>📋</div>
        <h3>Заказов пока нет</h3>
        <p>Когда пользователи оформят бронирования, они появятся здесь</p>
      </div>
    )
  }

  return (
    <div>
      <h2 style={{ marginBottom: '20px', color: '#243F5C' }}>📋 Заказы ({orders.length})</h2>
      {orders.map(order => (
        <div key={order.id} className="admin-order-card">
          <div className="order-header">
            <div className="order-number">{order.order_number}</div>
            <div className="order-date">{new Date(order.created_at).toLocaleDateString('ru-RU')}</div>
            <select 
              value={order.status || 'Новый'}
              className="order-status-select"
              style={{ borderColor: getStatusColor(order.status || 'Новый') }}
              onChange={(e) => handleStatusChange(order.id, e.target.value)}
            >
              {statuses.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          
          <div className="order-customer">
            <div><strong>👤 {order.user_name}</strong></div>
            <div>📧 {order.user_email}</div>
            {order.user_phone && <div>📞 {order.user_phone}</div>}
            {order.user_address && <div>📍 {order.user_address}</div>}
          </div>
          
          <div className="order-items">
            {order.items && order.items.map((item, index) => (
              <div key={index} className="order-item">
                <img src={item.image || '/images/placeholder.jpg'} alt={item.name} />
                <div className="order-item-info">
                  <div className="order-item-name">{item.name}</div>
                  <div className="order-item-price">{item.price?.toLocaleString() || item.price} ₽ × {item.quantity}</div>
                </div>
                <div className="order-item-sum">{item.sum?.toLocaleString() || item.sum} ₽</div>
              </div>
            ))}
          </div>
          
          <div className="order-footer">
            <div className="order-total">Итого: {order.total?.toLocaleString() || order.total} ₽</div>
            <div className="order-payment">💳 Оплата: {order.payment_method}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default AdminOrders