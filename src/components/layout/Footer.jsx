// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <div className="footer-logo">RealEstate<span>Pro</span></div>
          <div className="footer-tagline">Недвижимость с заботой о вас.</div>
          
          <div className="footer-social">
            <a href="" target="_blank" rel="noopener noreferrer" className="social-link">
              <img src="/icons/tg.png" alt="Telegram" className="social-icon" />
            </a>
            <a href="" target="_blank" rel="noopener noreferrer" className="social-link">
              <img src="/icons/vk.png" alt="ВКонтакте" className="social-icon" />
            </a>
            <a href="" target="_blank" rel="noopener noreferrer" className="social-link">
              <img src="/icons/inst.png" alt="Instagram" className="social-icon" />
            </a>
          </div>
        </div>

        <div className="footer-section">
          <h3>ПОКУПАТЕЛЯМ</h3>
          <div className="footer-links">
            <Link to="/" className="footer-link">Главная</Link>
            <Link to="/catalog" className="footer-link">Каталог</Link>
            <Link to="/favorites" className="footer-link">Избранное</Link>
            <Link to="/cart" className="footer-link">Бронирования</Link>
            <Link to="/contacts" className="footer-link">Контакты</Link>
          </div>
        </div>

        <div className="footer-section">
          <h3>ДОПОЛНИТЕЛЬНО</h3>
          <div className="footer-links">
            <Link to="/about" className="footer-link">О нас</Link>
            <Link to="/estimate" className="footer-link">Оценка</Link>
            <Link to="/help" className="footer-link">Помощь</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} RealEstatePro — Недвижимость с заботой о вас.
      </div>
    </footer>
  )
}

export default Footer