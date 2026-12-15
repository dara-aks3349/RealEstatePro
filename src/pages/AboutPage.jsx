// src/pages/AboutPage.jsx
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

function AboutPage() {
  const cities = [
    "Москва", "Санкт-Петербург", "Казань", "Новосибирск", 
    "Екатеринбург", "Нижний Новгород", "Калининград", 
    "Кисловодск", "Сочи", "Краснодар"
  ]

  const features = [
    { icon: "🏠", title: "300+ объектов", desc: "Проверенная недвижимость в разных городах России" },
    { icon: "⚡", title: "Быстрый подбор", desc: "Умные фильтры помогут найти идеальный вариант за минуты" },
    { icon: "🔒", title: "Юридическая проверка", desc: "Полная проверка документов, выписка из ЕГРН" },
    { icon: "💬", title: "Поддержка 24/7", desc: "Круглосуточная помощь по любым вопросам" },
    { icon: "💰", title: "Бесплатная оценка", desc: "Узнайте рыночную стоимость вашего объекта за 5 минут" },
    { icon: "⭐", title: "1000+ сделок", desc: "Успешных сделок по покупке, продаже и аренде" }
  ]

  return (
    <>
      <Header />
      <div className="about-page">
        <div className="container">
          {/* Герой */}
          <div className="about-hero">
            <h1>О нас</h1>
            <p>
              RealEstatePro — помогаем людям находить идеальное жилье для комфортного проживания 
              в любых городах России. Наша миссия — сделать процесс поиска и бронирования жилья 
              быстрым, удобным и прозрачным.
            </p>
          </div>

          {/* Статистика */}
          <div className="about-stats">
            <div className="stat-item">
              <div className="stat-number">300+</div>
              <div className="stat-label">объектов</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">10</div>
              <div className="stat-label">городов</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">1000+</div>
              <div className="stat-label">сделок</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">98%</div>
              <div className="stat-label">довольных</div>
            </div>
          </div>

          {/* Преимущества */}
          <div className="about-features">
            <h2 className="section-title">Почему выбирают нас</h2>
            <div className="features-grid">
              {features.map((f, i) => (
                <div key={i} className="feature-item">
                  <div className="feature-icon">{f.icon}</div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Города */}
          <div className="about-cities">
            <h2 className="section-title">Где мы работаем</h2>
            <div className="cities-list">
              {cities.map((city, i) => (
                <span key={i} className="city-tag">{city}</span>
              ))}
            </div>
          </div>

          {/* Миссия */}
          <div className="about-mission">
            <h2>🤝 Наша миссия</h2>
            <p>
              Сделать поиск, покупку и аренду жилья простыми, быстрыми и безопасными. 
              Мы лично проверяем каждый объект, предоставляем бесплатную оценку 
              и полное юридическое сопровождение.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

export default AboutPage