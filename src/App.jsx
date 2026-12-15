import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { NotifyProvider } from './context/NotifyContext'
import useStore from './store/useStore'
import MainPage from './pages/MainPage'
import CatalogPage from './pages/CatalogPage'
import FavoritesPage from './pages/FavoritesPage'
import CartPage from './pages/CartPage'
import AboutPage from './pages/AboutPage'
import ContactsPage from './pages/ContactsPage'
import HelpPage from './pages/HelpPage'
import ProfilePage from './pages/ProfilePage'
import EstimatePage from './pages/EstimatePage'
import ArticlePage from './pages/ArticlePage'
// Импорты для админки
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminOrders from './pages/admin/AdminOrders'
import AdminMessages from './pages/admin/AdminMessages'
import AdminUsers from './pages/admin/AdminUsers'
import AdminProperties from './pages/admin/AdminProperties'
import AdminPropertyForm from './pages/admin/AdminPropertyForm'
import './App.css'
// Компонент для прокрутки вверх при смене страницы
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname])
  return null
}
// Защита админ-маршрутов
function AdminRoute({ children }) {
  const user = useStore((state) => state.user)
  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />
  }
  return children
}
// Защита профиля
function AuthRoute({ children }) {
  const user = useStore((state) => state.user)
  if (!user) {
    return <Navigate to="/" replace />
  }
  return children
}
function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <NotifyProvider>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/estimate" element={<EstimatePage />} />
          <Route path="/articles/kak-snyat-kvartiru-bez-posrednikov" element={<ArticlePage />} />
          <Route path="/profile" element={
            <AuthRoute>
              <ProfilePage />
            </AuthRoute>
          } />
          {/* Админ-маршруты */}
          <Route path="/admin" element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="properties" element={<AdminProperties />} />
            <Route path="properties/new" element={<AdminPropertyForm />} />
            <Route path="properties/edit/:id" element={<AdminPropertyForm />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </NotifyProvider>
    </BrowserRouter>
  )
}
export default App