// src/components/layout/Header.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import useStore from '../../store/useStore'
import AuthModal from '../ui/AuthModal'

function Header() {
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const favoritesCount = useStore((state) => state.getFavoritesCount())
  const cartCount = useStore((state) => state.getCartCount())
  const user = useStore((state) => state.user)
  const logout = useStore((state) => state.logout)

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  const handleLogout = () => {
    logout()
    setIsMenuOpen(false)
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <>
      <header>
        <div className="header-bg-1"></div>
        <div className="header-bg-2"></div>

        <Link to="/" className="logo" onClick={closeMenu}>RealEstate<span>Pro</span></Link>

        {/* Десктопное меню */}
        <nav className="nav-menu">
          <Link to="/" className="nav-link" onClick={closeMenu}>главная</Link>
          <Link to="/catalog" className="nav-link" onClick={closeMenu}>каталог</Link>
          <Link to="/estimate" className="nav-link" onClick={closeMenu}>оценка</Link>
          <Link to="/about" className="nav-link" onClick={closeMenu}>о нас</Link>
          <Link to="/contacts" className="nav-link" onClick={closeMenu}>контакты</Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="nav-link admin-link" onClick={closeMenu}>админка</Link>
          )}
        </nav>

        {/* Мобильное меню (боковая панель) */}
        <nav className={`nav-menu-mobile ${isMenuOpen ? 'open' : ''}`}>
          <Link to="/" className="nav-link" onClick={closeMenu}>главная</Link>
          <Link to="/catalog" className="nav-link" onClick={closeMenu}>каталог</Link>
          <Link to="/estimate" className="nav-link" onClick={closeMenu}>оценка</Link>
          <Link to="/about" className="nav-link" onClick={closeMenu}>о нас</Link>
          <Link to="/contacts" className="nav-link" onClick={closeMenu}>контакты</Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="nav-link admin-link" onClick={closeMenu}>админка</Link>
          )}
        </nav>

        {/* Затемнение */}
        <div className={`mobile-overlay ${isMenuOpen ? 'active' : ''}`} onClick={closeMenu}></div>

        {/* Кнопка бургер-меню */}
        <button className="burger" onClick={toggleMenu} aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}>
          {isMenuOpen ? '✕' : '☰'}
        </button>

        <div className="header-icons">
          <Link to="/favorites" className="icon-wrapper" onClick={closeMenu}>
            <img src="/icons/favorite.png" alt="Избранное" className="icon" />
            {favoritesCount > 0 && (
              <span className={`icon-badge ${favoritesCount > 99 ? 'large' : ''}`}>
                {favoritesCount > 99 ? '99+' : favoritesCount}
              </span>
            )}
          </Link>
          <Link to="/cart" className="icon-wrapper" onClick={closeMenu}>
            <img src="/icons/reserves.png" alt="Бронирования" className="icon" />
            {cartCount > 0 && (
              <span className={`icon-badge ${cartCount > 99 ? 'large' : ''}`}>
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
          
          {user ? (
            <div className="user-menu">
              <Link to="/profile" className="icon-wrapper" onClick={closeMenu}>
                <img src="/icons/profile.png" alt="Профиль" className="icon" />
              </Link>
              <button className="logout-btn" onClick={handleLogout} title="Выйти">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          ) : (
            <button className="icon-wrapper auth-btn" onClick={() => setIsAuthOpen(true)}>
              <img src="/icons/profile.png" alt="Войти" className="icon" />
            </button>
          )}
        </div>
      </header>
      
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  )
}

export default Header