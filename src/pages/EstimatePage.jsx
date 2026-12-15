// src/pages/EstimatePage.jsx
import { useState, useRef } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { useNotify } from '../context/NotifyContext'

function EstimatePage() {
  const { push } = useNotify()
  const [type, setType] = useState('apartment')
  const [area, setArea] = useState('')
  const [rooms, setRooms] = useState('1')
  const [district, setDistrict] = useState('center')
  const [condition, setCondition] = useState('fine')
  const [hasParking, setHasParking] = useState(false)
  const [nearMetro, setNearMetro] = useState(false)
  const [result, setResult] = useState(null)
  const [email, setEmail] = useState('')
  const [showEmailInput, setShowEmailInput] = useState(false)
  const resultRef = useRef(null)

  // Базовые цены за м²
  const basePrices = {
    apartment: 250000,
    house: 180000,
    commercial: 350000,
    room: 150000
  }

  // Коэффициенты района
  const districtCoeff = {
    center: 1.8,
    nearCenter: 1.3,
    residential: 1.0,
    suburb: 0.8
  }

  // Коэффициенты состояния
  const conditionCoeff = {
    euro: 1.3,
    fine: 1.1,
    cosmetic: 1.0,
    rough: 0.7
  }

  // Коэффициенты этажа
  const floorCoeff = {
    first: 0.9,
    middle: 1.05,
    last: 0.85,
    normal: 1.0
  }

  const [floorType, setFloorType] = useState('normal')

  const calculateEstimate = () => {
    if (!area || area <= 0) {
      push('Пожалуйста, введите площадь объекта', 'error')
      return
    }

    let basePrice = basePrices[type] || 200000
    let pricePerSqm = basePrice * districtCoeff[district] * conditionCoeff[condition] * floorCoeff[floorType]

    if (hasParking) pricePerSqm *= 1.05
    if (nearMetro) pricePerSqm *= 1.1

    let totalPrice = pricePerSqm * parseFloat(area)

    // Корректировка на количество комнат (для квартир)
    if (type === 'apartment' && rooms > 0) {
      totalPrice += parseInt(rooms) * 500000
    }

    const minEstimate = Math.round(totalPrice * 0.9)
    const maxEstimate = Math.round(totalPrice * 1.1)
    const averagePrice = Math.round(totalPrice)

    setResult({
      min: minEstimate,
      max: maxEstimate,
      average: averagePrice,
      pricePerSqm: Math.round(pricePerSqm)
    })

    push('✅ Расчет выполнен!', 'success')
  }

  if (window.ym) {
      window.ym(114708830, 'reachGoal', 'estimate_calc');
    }

  const formatPrice = (price) => {
    return price.toLocaleString('ru-RU') + ' ₽'
  }

  const getTypeName = () => {
    const names = {
      apartment: 'Квартиры',
      house: 'Дома/Коттеджа',
      commercial: 'Коммерческой недвижимости',
      room: 'Комнаты'
    }
    return names[type] || 'недвижимости'
  }

  // ========== ФУНКЦИЯ СКАЧИВАНИЯ PDF ==========
  const handleDownloadPDF = () => {
    if (!result) {
      push('Сначала выполните расчет!', 'error')
      return
    }

    push('📄 Генерация отчета...', 'info')
    
    try {
      // Создаем HTML-контент для PDF
      const content = `
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; padding: 40px; }
              h1 { color: #243F5C; text-align: center; }
              .header { text-align: center; margin-bottom: 30px; }
              .result-box { 
                background: #f0f4f8; 
                padding: 20px; 
                border-radius: 10px; 
                margin: 20px 0;
                text-align: center;
              }
              .price { 
                font-size: 28px; 
                font-weight: bold; 
                color: #243F5C; 
              }
              .details { margin: 20px 0; }
              .detail-row { 
                display: flex; 
                justify-content: space-between; 
                padding: 8px 0; 
                border-bottom: 1px solid #ddd;
              }
              .footer { 
                margin-top: 40px; 
                text-align: center; 
                color: #666; 
                font-size: 12px;
                border-top: 1px solid #ddd;
                padding-top: 20px;
              }
              .badge {
                display: inline-block;
                background: #10b981;
                color: white;
                padding: 4px 12px;
                border-radius: 20px;
                font-size: 12px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>RealEstatePro</h1>
              <p>Отчет об оценке рыночной стоимости недвижимости</p>
              <p>Дата: ${new Date().toLocaleDateString('ru-RU')}</p>
              <p><span class="badge">ПРЕДВАРИТЕЛЬНАЯ ОЦЕНКА</span></p>
            </div>

            <div class="result-box">
              <div class="price">${formatPrice(result.min)} — ${formatPrice(result.max)}</div>
              <div>предварительная рыночная стоимость</div>
            </div>

            <div class="details">
              <h2>Детали расчета</h2>
              <div class="detail-row">
                <span>Тип недвижимости:</span>
                <strong>${getTypeName()}</strong>
              </div>
              <div class="detail-row">
                <span>Площадь:</span>
                <strong>${area} м²</strong>
              </div>
              ${type === 'apartment' ? `<div class="detail-row">
                <span>Количество комнат:</span>
                <strong>${rooms}</strong>
              </div>` : ''}
              <div class="detail-row">
                <span>Средняя цена:</span>
                <strong>${formatPrice(result.average)}</strong>
              </div>
              <div class="detail-row">
                <span>Цена за м²:</span>
                <strong>${formatPrice(result.pricePerSqm)}</strong>
              </div>
              <div class="detail-row">
                <span>Парковка:</span>
                <strong>${hasParking ? '✅ Да' : '❌ Нет'}</strong>
              </div>
              <div class="detail-row">
                <span>Близость к метро:</span>
                <strong>${nearMetro ? '✅ Да' : '❌ Нет'}</strong>
              </div>
            </div>

            <div class="footer">
              <p>Отчет сгенерирован в RealEstatePro</p>
              <p>© ${new Date().getFullYear()} RealEstatePro — Недвижимость с заботой о вас.</p>
              <p>* Данная оценка является предварительной и не является официальной.</p>
            </div>
          </body>
        </html>
      `

      // Создаем Blob с HTML-содержимым
      const blob = new Blob([content], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      
      // Создаем ссылку для скачивания
      const link = document.createElement('a')
      link.href = url
      link.download = `Оценка_недвижимости_${new Date().toISOString().slice(0,10)}.html`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      push('✅ Отчет успешно скачан!', 'success')
    } catch (error) {
      console.error('Ошибка при скачивании:', error)
      push('❌ Ошибка при скачивании отчета', 'error')
    }
  }

  // ========== ФУНКЦИЯ ОТПРАВКИ НА EMAIL ==========
  const handleSendEmail = () => {
    if (!result) {
      push('Сначала выполните расчет!', 'error')
      return
    }

    if (!email || !email.includes('@')) {
      push('Пожалуйста, введите корректный email', 'error')
      return
    }

    // Создаем текст письма
    const subject = encodeURIComponent('Отчет об оценке недвижимости от RealEstatePro')
    const body = encodeURIComponent(`
Здравствуйте!

Вы запросили оценку рыночной стоимости недвижимости в сервисе RealEstatePro.

Результаты оценки:
- Тип недвижимости: ${getTypeName()}
- Площадь: ${area} м²
${type === 'apartment' ? `- Количество комнат: ${rooms}` : ''}
- Предварительная стоимость: ${formatPrice(result.min)} — ${formatPrice(result.max)}
- Средняя цена: ${formatPrice(result.average)}
- Цена за м²: ${formatPrice(result.pricePerSqm)}
- Парковка: ${hasParking ? 'Да' : 'Нет'}
- Близость к метро: ${nearMetro ? 'Да' : 'Нет'}

Дата оценки: ${new Date().toLocaleDateString('ru-RU')}

С уважением,
Команда RealEstatePro

---
*Данная оценка является предварительной и не является официальной. 
Для точной оценки обратитесь к нашему специалисту.*
    `)

    // Открываем почтовый клиент
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
    
    push('📧 Письмо открыто в почтовом клиенте! Отправьте его.', 'success')
    setShowEmailInput(false)
    setEmail('')
  }

  return (
    <>
      <Header />
      <div className="estimate-page">
        <div className="container">
          <div className="estimate-header">
            <h1>📊 Оценка рыночной стоимости</h1>
            <p>Бесплатная предварительная оценка вашей недвижимости за 5 минут</p>
          </div>

          <div className="estimate-grid">
            {/* Форма */}
            <div className="estimate-form-card">
              <h2>📝 Параметры объекта</h2>

              <div className="form-group">
                <label>Тип недвижимости</label>
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="apartment">Квартира</option>
                  <option value="house">Дом / Коттедж</option>
                  <option value="commercial">Коммерческая недвижимость</option>
                  <option value="room">Комната</option>
                </select>
              </div>

              <div className="form-group">
                <label>Площадь (м²)</label>
                <input
                  type="number"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Введите площадь"
                />
              </div>

              {type === 'apartment' && (
                <div className="form-group">
                  <label>Количество комнат</label>
                  <select value={rooms} onChange={(e) => setRooms(e.target.value)}>
                    <option value="1">1 комната</option>
                    <option value="2">2 комнаты</option>
                    <option value="3">3 комнаты</option>
                    <option value="4">4 комнаты и более</option>
                  </select>
                </div>
              )}

              <div className="form-group">
                <label>Расположение</label>
                <select value={district} onChange={(e) => setDistrict(e.target.value)}>
                  <option value="center">Центр (в пределах Садового кольца)</option>
                  <option value="nearCenter">Близко к центру (до ТТК)</option>
                  <option value="residential">Спальный район</option>
                  <option value="suburb">Подмосковье (до 30 км от МКАД)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Состояние</label>
                <select value={condition} onChange={(e) => setCondition(e.target.value)}>
                  <option value="euro">Евроремонт / Премиум отделка</option>
                  <option value="fine">Хорошее состояние</option>
                  <option value="cosmetic">Требует косметического ремонта</option>
                  <option value="rough">Черновая отделка / Требует капремонта</option>
                </select>
              </div>

              <div className="form-group">
                <label>Расположение этажа</label>
                <select value={floorType} onChange={(e) => setFloorType(e.target.value)}>
                  <option value="normal">Стандартный этаж</option>
                  <option value="first">Первый этаж</option>
                  <option value="last">Последний этаж</option>
                  <option value="middle">Средние этажи (3-8)</option>
                </select>
              </div>

              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input type="checkbox" checked={hasParking} onChange={(e) => setHasParking(e.target.checked)} />
                  <span>🚗 Наличие парковки / гаража (+5% к стоимости)</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={nearMetro} onChange={(e) => setNearMetro(e.target.checked)} />
                  <span>🚇 Пешая доступность метро (до 10 мин) (+10% к стоимости)</span>
                </label>
              </div>

              <button className="btn btn-primary calculate-btn" onClick={calculateEstimate}>
                Рассчитать стоимость
              </button>
            </div>

            {/* Результат */}
            {result && (
              <div className="estimate-result-card" ref={resultRef}>
                <h2>💰 Результат оценки</h2>

                <div className="result-price">
                  <div className="price-range">
                    {formatPrice(result.min)} — {formatPrice(result.max)}
                  </div>
                  <div className="price-label">предварительная рыночная стоимость</div>
                </div>

                <div className="result-details">
                  <div className="detail-row">
                    <span>Средняя цена:</span>
                    <strong>{formatPrice(result.average)}</strong>
                  </div>
                  <div className="detail-row">
                    <span>Цена за м²:</span>
                    <strong>{formatPrice(result.pricePerSqm)}</strong>
                  </div>
                </div>

                <div className="result-info">
                  <p>📌 <strong>Как формируется оценка?</strong></p>
                  <ul>
                    <li>Учтены рыночные цены в выбранном районе</li>
                    <li>Учтено состояние и этаж объекта</li>
                    <li>Добавлены коэффициенты за парковку и близость метро</li>
                    <li>Для квартир учтено количество комнат</li>
                  </ul>
                </div>

                <div className="result-actions">
                  <button className="btn btn-secondary" onClick={handleDownloadPDF}>
                    📄 Скачать отчет в PDF
                  </button>
                  
                  {!showEmailInput ? (
                    <button className="btn btn-primary" onClick={() => setShowEmailInput(true)}>
                      📧 Отправить на email
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px', width: '100%', flexWrap: 'wrap' }}>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Введите ваш email"
                        style={{
                          flex: 1,
                          padding: '10px 14px',
                          borderRadius: '12px',
                          border: '2px solid #e2e8f0',
                          fontSize: '14px',
                          minWidth: '150px'
                        }}
                      />
                      <button 
                        className="btn btn-primary" 
                        onClick={handleSendEmail}
                        style={{ padding: '10px 20px' }}
                      >
                        📤 Отправить
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        onClick={() => {
                          setShowEmailInput(false)
                          setEmail('')
                        }}
                        style={{ padding: '10px 20px' }}
                      >
                        Отмена
                      </button>
                    </div>
                  )}
                </div>

                <p className="result-note">
                  * Точная оценка проводится специалистом после осмотра объекта.
                </p>
              </div>
            )}
          </div>

          {/* SEO-блок */}
          <div className="estimate-seo">
            <h3>Почему стоит оценить недвижимость перед продажей?</h3>
            <div className="seo-grid">
              <div className="seo-card">
                <div className="seo-icon">💰</div>
                <h4>Не продешевить</h4>
                <p>Узнайте реальную рыночную стоимость и продайте объект по максимальной цене</p>
              </div>
              <div className="seo-card">
                <div className="seo-icon">⚡</div>
                <h4>Быстрая продажа</h4>
                <p>Адекватная цена привлекает больше покупателей и ускоряет сделку</p>
              </div>
              <div className="seo-card">
                <div className="seo-icon">📋</div>
                <h4>Юридическая чистота</h4>
                <p>Полная проверка документов перед сделкой — бесплатно</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

export default EstimatePage