// src/pages/ProfilePage.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import useStore from '../store/useStore';
import { useNotify } from '../context/NotifyContext';

function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [editError, setEditError] = useState('');
  
  const user = useStore(state => state.user);
  const getUserOrders = useStore(state => state.getUserOrders);
  const favorites = useStore(state => state.favorites);
  const updateProfile = useStore(state => state.updateProfile);
  const checkPassword = useStore(state => state.checkPassword);
  const { push } = useNotify();
  
  if (!user) {
    return (
      <>
        <Header />
        <div className="profile-page">
          <div className="container">
            <div className="empty-state">
              <div className="empty-state-icon">👤</div>
              <h2 className="empty-state-title">Войдите в аккаунт</h2>
              <p className="empty-state-text">
                Чтобы увидеть свои заказы и избранное, пожалуйста, войдите в аккаунт.
              </p>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }
  
  const orders = getUserOrders();
  const favoritesCount = favorites.length;
  
  const getStatusColor = (status) => {
    const colors = {
      'Новый': '#3b82f6',
      'В обработке': '#f59e0b',
      'Подтверждён': '#8b5cf6',
      'Отправлен': '#06b6d4',
      'Доставлен': '#10b981',
      'Отменён': '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const startEditing = () => {
    setEditForm({
      name: user.name,
      email: user.email,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setEditError('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError('');
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveProfile = async () => {
    setEditError('');
    
    if (!editForm.name.trim()) {
      setEditError('Имя не может быть пустым');
      return;
    }
    
    if (!editForm.email.trim() || !editForm.email.includes('@')) {
      setEditError('Введите корректный email');
      return;
    }
    
    if (editForm.newPassword) {
      if (editForm.newPassword.length < 4) {
        setEditError('Новый пароль должен содержать минимум 4 символа');
        return;
      }
      if (editForm.newPassword !== editForm.confirmPassword) {
        setEditError('Новые пароли не совпадают');
        return;
      }
      if (!checkPassword(editForm.currentPassword)) {
        setEditError('Текущий пароль введен неверно');
        return;
      }
    }
    
    const updateData = {
      name: editForm.name,
      email: editForm.email
    };
    
    if (editForm.newPassword) {
      updateData.password = editForm.newPassword;
    }
    
    const result = updateProfile(updateData);
    
    if (result.success) {
      push('Профиль успешно обновлен! 🎉', 'success');
      setIsEditing(false);
    } else {
      setEditError(result.error || 'Ошибка при обновлении профиля');
    }
  };

  return (
    <>
      <Header />
      <div className="profile-page">
        <div className="container">
          {/* Профиль пользователя */}
          <div className="profile-header">
            <div className="profile-avatar">
              {user.name ? user.name.charAt(0).toUpperCase() : '👤'}
            </div>
            <div className="profile-info">
              {!isEditing ? (
                <>
                  <h1>{user.name}</h1>
                  <p>{user.email}</p>
                  <p className="profile-role">Роль: {user.role === 'admin' ? 'Администратор' : 'Пользователь'}</p>
                  <button className="profile-edit-btn" onClick={startEditing}>
                    ✏️ Редактировать профиль
                  </button>
                </>
              ) : (
                <div className="profile-edit-container">
                  <div className="profile-edit-form">
                    <h2>Редактирование профиля</h2>
                    
                    {editError && <div className="profile-error">{editError}</div>}
                    
                    <div className="form-group">
                      <label>Имя</label>
                      <input
                        type="text"
                        name="name"
                        value={editForm.name}
                        onChange={handleEditChange}
                        placeholder="Ваше имя"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        name="email"
                        value={editForm.email}
                        onChange={handleEditChange}
                        placeholder="Email"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Текущий пароль (для смены пароля)</label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={editForm.currentPassword}
                        onChange={handleEditChange}
                        placeholder="Введите текущий пароль"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Новый пароль (оставьте пустым, если не хотите менять)</label>
                      <input
                        type="password"
                        name="newPassword"
                        value={editForm.newPassword}
                        onChange={handleEditChange}
                        placeholder="Новый пароль (мин. 4 символа)"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Подтвердите новый пароль</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={editForm.confirmPassword}
                        onChange={handleEditChange}
                        placeholder="Повторите новый пароль"
                      />
                    </div>
                    
                    <div className="profile-edit-actions">
                      <button className="btn btn-primary" onClick={handleSaveProfile}>
                        Сохранить
                      </button>
                      <button className="btn btn-secondary" onClick={cancelEditing}>
                        Отмена
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Статистика */}
          <div className="profile-stats">
            <div className="stat-card">
              <span className="stat-value">{orders.length}</span>
              <span className="stat-label">Заказов</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{favoritesCount}</span>
              <span className="stat-label">В избранном</span>
            </div>
          </div>
          
          {/* История заказов */}
          <h2 className="profile-section-title">История заказов</h2>
          
          {orders.length === 0 ? (
            <div className="empty-orders">
              <p>У вас пока нет заказов</p>
              <Link to="/catalog" className="btn btn-primary">Перейти в каталог</Link>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map(order => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <div className="order-number">{order.orderNumber}</div>
                    <div className="order-date">{new Date(order.date).toLocaleDateString('ru-RU')}</div>
                    <div className="order-status" style={{ background: getStatusColor(order.status) }}>
                      {order.status}
                    </div>
                  </div>
                  
                  <div className="order-items">
                    {order.items.map(item => (
                      <div key={item.id} className="order-item">
                        <img src={item.image} alt={item.name} />
                        <div className="order-item-info">
                          <div className="order-item-name">{item.name}</div>
                          <div className="order-item-price">{item.price?.toLocaleString()} ₽ × {item.quantity}</div>
                        </div>
                        <div className="order-item-sum">{item.sum?.toLocaleString()} ₽</div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="order-footer">
                    <div className="order-total">Итого: {order.total?.toLocaleString()} ₽</div>
                    <div className="order-payment">Оплата: {order.paymentMethod}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default ProfilePage;