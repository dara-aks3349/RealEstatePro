// src/pages/admin/AdminLayout.jsx
import { NavLink, Outlet } from 'react-router-dom'
import Header from '../../components/layout/Header'
import Footer from '../../components/layout/Footer'

function AdminLayout() {
  return (
    <>
      <Header />
      <div className="admin-layout">
        <nav className="admin-nav">
          <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            📊 Статистика
          </NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            📋 Заказы
          </NavLink>
          <NavLink to="/admin/messages" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            ✉️ Сообщения
          </NavLink>
          <NavLink to="/admin/properties" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            🏠 Объекты
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            👥 Пользователи
          </NavLink>
        </nav>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
      <Footer />
    </>
  )
}

export default AdminLayout