// src/pages/HelpPage.jsx
import { useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

function HelpPage() {
  const [openFaq, setOpenFaq] = useState(null)

  const faqs = [
    {
      id: 1,
      question: 'Как забронировать жилье?',
      answer: 'Выберите подходящий объект в каталоге, нажмите кнопку "Забронировать". После этого объект добавится в ваши бронирования. Для окончательного оформления перейдите в корзину и заполните форму. Наш менеджер свяжется с вами для подтверждения бронирования.'
    },
    {
      id: 2,
      question: 'Какие способы оплаты доступны?',
      answer: 'Вы можете оплатить бронирование банковской картой онлайн, наличными при заселении, переводом на карту или через систему быстрых платежей (СБП).'
    },
    {
      id: 3,
      question: 'Как отменить бронирование?',
      answer: 'Отменить бронирование можно в личном кабинете в разделе "История заказов". Нажмите кнопку "Отменить" рядом с нужным бронированием. В зависимости от условий, средства могут быть возвращены полностью или частично.'
    },
    {
      id: 4,
      question: 'Можно ли продлить аренду?',
      answer: 'Да, вы можете продлить аренду, связавшись с нашим менеджером по телефону или в чате. Мы поможем согласовать продление с собственником.'
    },
    {
      id: 5,
      question: 'Что входит в стоимость аренды?',
      answer: 'В стоимость аренды входит проживание, использование мебели и бытовой техники. Коммунальные услуги могут оплачиваться отдельно или уже включены в стоимость — это указано в описании каждого объекта.'
    },
    {
      id: 6,
      question: 'Нужен ли залог?',
      answer: 'В большинстве случаев требуется страховой депозит (залог), который возвращается после выезда при условии сохранности имущества. Размер депозита указан в описании объекта.'
    },
    {
      id: 7,
      question: 'Как заселиться после бронирования?',
      answer: 'После подтверждения бронирования вы получите контакты хозяина или нашего менеджера. Заселение происходит по договоренности в указанное время. Обычно требуется паспорт для оформления договора.'
    },
    {
      id: 8,
      question: 'Что делать, если возникли проблемы с объектом?',
      answer: 'Свяжитесь с нашей службой поддержки по телефону +7 (800) 555-35-35 или в Telegram @domontime_support. Мы оперативно поможем решить любую проблему.'
    }
  ]

  const toggleFaq = (id) => {
    setOpenFaq(openFaq === id ? null : id)
  }

  return (
    <>
      <Header />
      <div className="help-page">
        <div className="container">
          <h1>Помощь</h1>
          
          <div className="content-card">
            <h2>📞 Служба поддержки</h2>
            <p style={{ fontSize: '18px', marginBottom: '10px' }}>
              <strong>Телефон:</strong> +7 (800) 555-35-35 (бесплатно)
            </p>
            <p style={{ fontSize: '18px', marginBottom: '10px' }}>
              <strong>Режим работы:</strong> Ежедневно с 9:00 до 21:00
            </p>
            <p>
              <strong>Email:</strong> support@domontime.ru
            </p>
          </div>

          <div className="content-card">
            <h2>📋 Часто задаваемые вопросы</h2>
            <div className="faq-list">
              {faqs.map(faq => (
                <div key={faq.id} className="faq-section">
                  <div 
                    className="faq-question" 
                    onClick={() => toggleFaq(faq.id)}
                    style={{
                      cursor: 'pointer',
                      padding: '15px',
                      background: '#f8fafc',
                      borderRadius: '12px',
                      marginBottom: '10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{faq.question}</h3>
                    <span style={{ fontSize: '20px', color: '#243F5C' }}>
                      {openFaq === faq.id ? '−' : '+'}
                    </span>
                  </div>
                  {openFaq === faq.id && (
                    <div style={{ padding: '15px', paddingTop: '5px', color: '#4a5568' }}>
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="content-card">
            <h2>📖 Полезные материалы</h2>
            <ul>
              <li>🔹 <strong>Как выбрать жилье:</strong> обращайте внимание на расположение, отзывы и фотографии</li>
              <li>🔹 <strong>Посуточная vs длительная аренда:</strong> выбирайте в зависимости от целей поездки</li>
              <li>🔹 <strong>Проверка документов:</strong> всегда требуйте договор аренды для вашей безопасности</li>
              <li>🔹 <strong>Осмотр квартиры:</strong> перед заселением проверьте состояние техники и мебели</li>
            </ul>
          </div>

          <div className="content-card">
            <h2>💡 Не нашли ответ?</h2>
            <p style={{ marginBottom: '15px' }}>
              Свяжитесь с нашей службой поддержки, и мы поможем решить ваш вопрос!
            </p>
            <button className="btn btn-primary" onClick={() => window.location.href = '/contacts'}>
              Связаться с поддержкой
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

export default HelpPage