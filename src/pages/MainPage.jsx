// src/pages/MainPage.jsx
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

function MainPage() {
  const navigate = useNavigate()
  const [currentReview, setCurrentReview] = useState(0)
  
const reviews = [
  {
    id: 1,
    author: 'Алексей',
    city: 'Москва',
    text: 'Купил квартиру через RealEstatePro. Очень доволен! Сделали полную юридическую проверку, помогли с ипотекой. Всё прошло быстро и безопасно. Рекомендую!',
    image: '/review-image1.webp',
    rating: 5
  },
  {
    id: 2,
    author: 'Елена',
    city: 'Санкт-Петербург',
    text: 'Сдала свою квартиру через агентство. Нашли хороших жильцов за 3 дня. Всё оформили официально, документы в порядке. Спасибо команде!',
    image: '/review-image2.webp',
    rating: 5
  },
  {
    id: 3,
    author: 'Дмитрий',
    city: 'Казань',
    text: 'Покупали дом в Подмосковье. Агент помог с торгом, сэкономили 500 000 ₽. Юридическая проверка на высшем уровне. Обязательно обращусь ещё!',
    image: '/review-image3.webp',
    rating: 5
  },
  {
    id: 4,
    author: 'Мария',
    city: 'Калининград',
    text: 'Снимала квартиру у моря. Всё понравилось: быстро подобрали вариант, помогли с договором. Отличный сервис!',
    image: '/review-image4.webp',
    rating: 5
  },
  {
    id: 5,
    author: 'Иван',
    city: 'Новосибирск',
    text: 'Продал свою квартиру через RealEstatePro. Сделали профессиональную оценку, выставили адекватную цену. Продали за 2 недели!',
    image: '/review-image5.webp',
    rating: 5
  },
  {
    id: 6,
    author: 'Анна',
    city: 'Екатеринбург',
    text: 'Покупали квартиру в новостройке. Сопровождали на всех этапах, помогли с оформлением. Очень благодарна команде!',
    image: '/review-image6.webp',
    rating: 5
  },
  {
    id: 7,
    author: 'Сергей',
    city: 'Нижний Новгород',
    text: 'Снимал офис для бизнеса. Быстро нашли подходящий вариант, договорились с собственником о хороших условиях.',
    image: '/review-image7.webp',
    rating: 5
  },
  {
    id: 8,
    author: 'Ольга',
    city: 'Кисловодск',
    text: 'Купили дом в горах. Агент был с нами всё время, помог с оформлением документов. Спасибо за отличную работу!',
    image: '/review-image8.webp',
    rating: 5
  }
]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentReview((prev) => (prev + 1) % reviews.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [reviews.length])

  const nextReview = () => {
    setCurrentReview((prev) => (prev + 1) % reviews.length)
  }

  const prevReview = () => {
    setCurrentReview((prev) => (prev - 1 + reviews.length) % reviews.length)
  }

  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating)
  }

  return (
    <div className="main-page">
      {/* Hero секция с картинкой */}
      <div className="hero-section">
        <div className="hero-image"></div>
        <div className="hero-overlay"></div>
        
        <Header />
        
        <div className="hero-text">
          <h1>Недвижимость <span>с заботой о вас</span></h1>
          <div className="hero__buttons">
            <Link to="/catalog" className="hero-catalog-link">Подобрать объект</Link>
            <Link to="/estimate" className="hero-catalog-link hero-catalog-link--secondary">Рассчитать ипотеку</Link>
          </div>
        </div>
      </div>
      
      {/* Блок "Почему выбирают нас" */}
      <div className="container">
        <h2 className="section-title">ПОЧЕМУ ВЫБИРАЮТ НАС</h2>
        <div className="why-grid">
          <div className="why-card">
            <div className="why-icon">⚖️</div>
            <h3>Юридическая безопасность</h3>
            <p>Полная проверка объектов перед сделкой, выписка из ЕГРН, отсутствие обременений</p>
          </div>
          <div className="why-card">
            <div className="why-icon">🏦</div>
            <h3>Ипотечное сопровождение</h3>
            <p>Помощь в одобрении кредита, подбор лучших банковских программ</p>
          </div>
          <div className="why-card">
            <div className="why-icon">📋</div>
            <h3>База проверенных объектов</h3>
            <p>Только актуальные предложения от собственников и застройщиков</p>
          </div>
          <div className="why-card">
            <div className="why-icon">👔</div>
            <h3>Профессиональные агенты</h3>
            <p>Опытные риелторы с многолетней практикой</p>
          </div>
          <div className="why-card">
            <div className="why-icon">💰</div>
            <h3>Прозрачная комиссия</h3>
            <p>Фиксированный процент без скрытых платежей</p>
          </div>
          <div className="why-card">
            <div className="why-icon">🔑</div>
            <h3>Сопровождение до ключа</h3>
            <p>Помощь на всех этапах: от подбора до регистрации права собственности</p>
          </div>
        </div>
        
        {/* Кнопки под карточками */}
        <div className="why-buttons">
          <Link to="/catalog" className="why-btn why-btn--primary">Подобрать объект</Link>
          <Link to="/estimate" className="why-btn why-btn--secondary">Рассчитать ипотеку</Link>
        </div>
      </div>
      
      {/* Блок "Преимущества" */}
      <div className="container">
        <h2 className="section-title">ПРЕИМУЩЕСТВА</h2>
        <div className="advantages-grid">
          <div className="advantage-card">
            <div className="advantage-icon">📋</div>
            <h3>Юридическая проверка</h3>
            <p>Полная проверка документов, выписка из ЕГРН</p>
          </div>
          <div className="advantage-card">
            <div className="advantage-icon">🏦</div>
            <h3>Ипотечное сопровождение</h3>
            <p>Помощь в одобрении ипотеки в 15 банках-партнерах</p>
          </div>
          <div className="advantage-card">
            <div className="advantage-icon">🏠</div>
            <h3>Лучшие объекты</h3>
            <p>Только проверенные объекты от собственников и застройщиков</p>
          </div>
          <div className="advantage-card">
            <div className="advantage-icon">💬</div>
            <h3>Поддержка 24/7</h3>
            <p>Персональный менеджер на всех этапах сделки</p>
          </div>
        </div>
      </div>
      
      {/* Блок с отзывами (слайдер) */}
      <h2 className="reviews-title">ОТЗЫВЫ КЛИЕНТОВ</h2>
      
      <div className="reviews-slider-container">
        <button className="slider-arrow slider-arrow-left" onClick={prevReview}>←</button>
        
        <div className="review-card">
          <div className="review-image">
            <img
              src={reviews[currentReview].image}
              alt={reviews[currentReview].author}
              width="400"
              height="300"
              decoding="async"
              fetchPriority="high"
            />
          </div>
          <div className="review-content">
            <div className="review-header">
              <h3 className="review-author">{reviews[currentReview].author}</h3>
              <span className="review-city">📍 {reviews[currentReview].city}</span>
            </div>
            <div className="review-rating">
              <span className="stars">{renderStars(reviews[currentReview].rating)}</span>
              <span className="rating-value">{reviews[currentReview].rating}.0</span>
            </div>
            <p className="review-text">{reviews[currentReview].text}</p>
          </div>
        </div>
        
        <button className="slider-arrow slider-arrow-right" onClick={nextReview}>→</button>
      </div>
      
      <div className="slider-dots">
        {reviews.map((_, index) => (
          <button 
            key={index}
            className={`slider-dot ${currentReview === index ? 'active' : ''}`}
            onClick={() => setCurrentReview(index)}
          />
        ))}
      </div>
      
      <div className="reviews-stats">
        <div className="stats-item">
          <span className="stats-number">8+</span>
          <span className="stats-label">отзывов</span>
        </div>
        <div className="stats-item">
          <span className="stats-number">4.9</span>
          <span className="stats-label">средний рейтинг</span>
        </div>
        <div className="stats-item">
          <span className="stats-number">100+</span>
          <span className="stats-label">довольных клиентов</span>
        </div>
      </div>
      
      <Footer />
    </div>
  )
}

export default MainPage