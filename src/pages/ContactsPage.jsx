// src/pages/ContactsPage.jsx
import { useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { useNotify } from '../context/NotifyContext'
import { sendMessage } from '../services/api'

function ContactsPage() {
  const { push } = useNotify()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  })
  const [isSending, setIsSending] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.email || !formData.message) {
      push('Пожалуйста, заполните все обязательные поля', 'error')
      return
    }

    setIsSending(true)
    
    try {
      const result = await sendMessage(formData)
      
      if (result.success) {
        push(result.message, 'success')
        
        if (window.ym) {
          window.ym(114708830, 'reachGoal', 'contact_form');
        }

        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        })
      } else {
        push(result.error || 'Ошибка при отправке сообщения', 'error')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      push('Ошибка при отправке сообщения', 'error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <>
      <Header />
      <div className="contacts-page">
        <div className="container">
          <h1>Контакты</h1>
          
          <div className="contacts-grid">
            <div className="content-card">
              <h2>📍 Наш офис</h2>
              <p><strong>г. Москва</strong>, ул. Зацепский Вал, д. 1</p>
              <p>Бизнес-центр "Павелецкая", офис 405</p>
              <p style={{ marginTop: '20px' }}>
                <strong>🕐 Режим работы:</strong><br />
                Пн–Пт: 9:00 – 20:00<br />
                Сб–Вс: 10:00 – 18:00
              </p>
            </div>

            <div className="content-card">
              <h2>📱 Связаться с нами</h2>
              <p><strong>📞 Телефон:</strong> <a href="tel:+78005553535">+7 (800) 555-35-35</a></p>
              <p><strong>📧 Email:</strong> <a href="mailto:info@domontime.ru">info@domontime.ru</a></p>
              <p><strong>💬 Telegram:</strong> <a href="https://t.me/domontime_support" target="_blank" rel="noopener noreferrer">@domontime_support</a></p>
            </div>
          </div>

          <div className="content-card">
            <h2>✉️ Напишите нам</h2>
            <form className="contact-form" onSubmit={handleSubmit}>
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Ваше имя *"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <input
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                placeholder="Ваш Email *"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                placeholder="Телефон"
                value={formData.phone}
                onChange={handleChange}
              />
              <input
                type="text"
                name="subject"
                placeholder="Тема сообщения"
                value={formData.subject}
                onChange={handleChange}
              />
              <textarea
                name="message"
                placeholder="Ваше сообщение *"
                rows="5"
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
              <button type="submit" className="btn btn-primary" disabled={isSending}>
                {isSending ? '⏳ Отправка...' : '📨 Отправить сообщение'}
              </button>
            </form>
          </div>

          <div className="content-card">
            <h2>🗺️ Как нас найти</h2>
            <div style={{ 
              background: '#e8ddcf', 
              borderRadius: '20px', 
              padding: '20px',
              textAlign: 'center',
              marginBottom: '20px'
            }}>
              <p><strong>📍 г. Москва, ул. Зацепский Вал, д. 5</strong></p>
              <p style={{ fontSize: '14px', color: '#5C4A3C', marginTop: '5px' }}>
                Ближайшее метро: "Павелецкая" (10 минут пешком)
              </p>
            </div>
            
            <div style={{ 
              borderRadius: '20px', 
              overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
            }}>
              <iframe 
                src="https://yandex.ru/map-widget/v1/?um=constructor%3Aa4449d50d0f53eb725a75065762aa0dbcfd92e1eaf2d91b5ca24779635237b0b&amp;source=constructor" 
                width="100%" 
                height="400" 
                frameBorder="0"
                title="Карта офиса RealEstatePro"
                style={{ border: 0 }}
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

export default ContactsPage