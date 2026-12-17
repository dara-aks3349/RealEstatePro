// src/components/layout/Footer.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'

function Footer() {
  const [subscribeData, setSubscribeData] = useState({
    name: '',
    email: '',
    personalConsent: false,
    advertisingConsent: false
  })
  const [subscribeError, setSubscribeError] = useState('')
  const [subscribeSuccess, setSubscribeSuccess] = useState('')

  const handleSubscribeChange = (e) => {
    const { name, value, type, checked } = e.target
    setSubscribeData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubscribe = (e) => {
    e.preventDefault()
    setSubscribeError('')
    setSubscribeSuccess('')

    if (!subscribeData.name.trim()) {
      setSubscribeError('Введите имя')
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(subscribeData.email)) {
      setSubscribeError('Введите корректный электронный адрес')
      return
    }
    if (!subscribeData.personalConsent) {
      setSubscribeError('Подтвердите согласие на обработку персональных данных')
      return
    }
    if (!subscribeData.advertisingConsent) {
      setSubscribeError('Подтвердите согласие на рекламную рассылку')
      return
    }
    setSubscribeSuccess('Данные прошли проверку. В рабочей версии письмо будет отправлено после подтверждения по ссылке.')
  }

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

        <div className="footer-section footer-subscribe">
          <h3>ПОДПИСКА НА НОВОСТИ</h3>
          <p className="footer-subscribe-text">
            Получайте подборки новых объектов и скидку 10% на первое бронирование.
          </p>
          <form className="subscribe-form" onSubmit={handleSubscribe} noValidate>
            <input
              type="text"
              name="name"
              placeholder="Ваше имя *"
              value={subscribeData.name}
              onChange={handleSubscribeChange}
              required
              maxLength={100}
            />
            <input
              type="email"
              name="email"
              placeholder="E-mail *"
              value={subscribeData.email}
              onChange={handleSubscribeChange}
              required
              maxLength={254}
            />
            <label className="subscribe-checkbox">
              <input
                type="checkbox"
                name="personalConsent"
                checked={subscribeData.personalConsent}
                onChange={handleSubscribeChange}
              />
              <span>Согласен на обработку имени и e-mail для подписки</span>
            </label>
            <label className="subscribe-checkbox">
              <input
                type="checkbox"
                name="advertisingConsent"
                checked={subscribeData.advertisingConsent}
                onChange={handleSubscribeChange}
              />
              <span>Согласен получать рекламные письма</span>
            </label>
            <a href="/privacy" className="subscribe-privacy-link">Условия обработки данных</a>
            <button type="submit" className="btn btn-primary">Подписаться</button>
          </form>
          {subscribeError && <div className="subscribe-error">{subscribeError}</div>}
          {subscribeSuccess && <div className="subscribe-success">{subscribeSuccess}</div>}
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} RealEstatePro — Недвижимость с заботой о вас.
      </div>
    </footer>
  )
}

export default Footer