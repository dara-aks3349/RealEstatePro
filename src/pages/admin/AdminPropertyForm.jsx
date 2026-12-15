// src/pages/admin/AdminPropertyForm.jsx
import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useNotify } from '../../context/NotifyContext'
import { createProperty, updateProperty, getProperty, uploadImages } from '../../services/api'
import useStore from '../../store/useStore'

function AdminPropertyForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { push } = useNotify()
  const loadProperties = useStore((state) => state.loadProperties)
  const [loading, setLoading] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)
  const [formData, setFormData] = useState({
    name: '',
    type: 'apartment',
    price: '',
    images: [],
    city: '',
    address: '',
    area: '',
    floor: '',
    totalFloors: '',
    rentalType: 'Длительная аренда',
    dealType: 'rent',
    rooms: '',
    description: '',
    features: []
  })

  const cities = [
    'Москва', 'Санкт-Петербург', 'Казань', 'Нижний Новгород',
    'Калининград', 'Кисловодск', 'Екатеринбург', 'Сочи',
    'Краснодар', 'Новосибирск'
  ]

  const types = [
    { value: 'apartment', label: 'Квартира' },
    { value: 'room', label: 'Комната' },
    { value: 'house', label: 'Дом' },
    { value: 'commercial', label: 'Коммерческая' }
  ]

  const rentalTypes = [
    'Длительная аренда',
    'Посуточная аренда',
    'Продажа'
  ]

  const dealTypes = [
    { value: 'rent', label: '🏠 Аренда' },
    { value: 'sale', label: '💰 Продажа' }
  ]

  useEffect(() => {
    if (id) {
      setIsEdit(true)
      const loadProperty = async () => {
        try {
          const property = await getProperty(id)
          if (property) {
            setFormData({
              name: property.name || '',
              type: property.type || 'apartment',
              price: property.price || '',
              images: property.images || [],
              city: property.city || '',
              address: property.address || '',
              area: property.area || '',
              floor: property.floor || '',
              totalFloors: property.totalFloors || '',
              rentalType: property.rentalType || 'Длительная аренда',
              dealType: property.dealType || 'rent',
              rooms: property.rooms || '',
              description: property.description || '',
              features: property.features || []
            })
          }
        } catch (error) {
          console.error('Ошибка загрузки:', error)
          push('Ошибка загрузки объекта', 'error')
        }
      }
      loadProperty()
    }
  }, [id, push])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (type === 'checkbox') {
      if (checked) {
        setFormData(prev => ({
          ...prev,
          features: [...prev.features, value]
        }))
      } else {
        setFormData(prev => ({
          ...prev,
          features: prev.features.filter(f => f !== value)
        }))
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }
  }

  const handleImageUpload = async (e) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    
    try {
      const result = await uploadImages(files)
      if (result.success) {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, ...result.images]
        }))
        push(`✅ Загружено ${result.images.length} изображений`, 'success')
      }
    } catch (error) {
      console.error('Ошибка загрузки:', error)
      push('❌ Ошибка загрузки изображений', 'error')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.type || !formData.price || !formData.city || !formData.address) {
      push('Заполните все обязательные поля', 'error')
      return
    }

    setLoading(true)
    
    try {
      const data = {
        name: formData.name,
        type: formData.type,
        price: parseFloat(formData.price),
        images: formData.images || [],
        city: formData.city,
        address: formData.address,
        area: formData.area ? parseFloat(formData.area) : null,
        floor: formData.floor ? parseInt(formData.floor) : null,
        totalFloors: formData.totalFloors ? parseInt(formData.totalFloors) : null,
        rentalType: formData.rentalType || 'Длительная аренда',
        rooms: formData.rooms ? parseInt(formData.rooms) : null,
        description: formData.description || '',
        features: formData.features || [],
        dealType: formData.dealType || 'rent'
      }
      
      let result
      if (isEdit) {
        result = await updateProperty(id, data)
      } else {
        result = await createProperty(data)
      }
      
      if (result.success) {
        push(isEdit ? '✅ Объект обновлен!' : '✅ Объект создан!', 'success')
        await loadProperties()
        navigate('/admin/properties')
      } else {
        push(result.error || 'Ошибка при сохранении', 'error')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      push('Ошибка при сохранении', 'error')
    } finally {
      setLoading(false)
    }
  }

  const availableFeatures = [
    'Парковка', 'Консьерж', 'Видеонаблюдение', 'Лифт',
    'Бассейн', 'Сауна', 'Спортзал', 'Детская площадка',
    'Охраняемая территория', 'Wi-Fi', 'Кондиционер', 'Мебель'
  ]

  return (
    <div style={{ background: '#fff', borderRadius: '20px', padding: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ color: '#243F5C', margin: 0 }}>
          {isEdit ? '✏️ Редактировать объект' : '➕ Добавить объект'}
        </h2>
        <button 
          className="btn btn-secondary" 
          onClick={() => navigate('/admin/properties')}
        >
          ← Назад
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="form-group">
            <label>Название *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Например: Сдается 3-комн. квартира"
              required
            />
          </div>

          <div className="form-group">
            <label>Тип *</label>
            <select name="type" value={formData.type} onChange={handleChange} required>
              {types.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Цена (₽) *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="185000"
              required
            />
          </div>

          <div className="form-group">
            <label>Тип сделки *</label>
            <div style={{ display: 'flex', gap: '15px', marginTop: '5px' }}>
              {dealTypes.map(deal => (
                <label key={deal.value} style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  cursor: 'pointer',
                  padding: '10px 20px',
                  borderRadius: '10px',
                  border: formData.dealType === deal.value ? '2px solid #243F5C' : '2px solid #ddd',
                  background: formData.dealType === deal.value ? '#f0f4f8' : 'transparent',
                  flex: 1,
                  justifyContent: 'center'
                }}>
                  <input
                    type="radio"
                    name="dealType"
                    value={deal.value}
                    checked={formData.dealType === deal.value}
                    onChange={handleChange}
                    style={{ display: 'none' }}
                  />
                  <span style={{ fontSize: '18px' }}>{deal.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Тип аренды / сделки</label>
            <select name="rentalType" value={formData.rentalType} onChange={handleChange}>
              {rentalTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Город *</label>
            <select name="city" value={formData.city} onChange={handleChange} required>
              <option value="">Выберите город</option>
              {cities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Адрес *</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="ул. Тверская, 15"
              required
            />
          </div>

          <div className="form-group">
            <label>Площадь (м²)</label>
            <input
              type="number"
              name="area"
              value={formData.area}
              onChange={handleChange}
              placeholder="80"
            />
          </div>

          <div className="form-group">
            <label>Количество комнат</label>
            <input
              type="number"
              name="rooms"
              value={formData.rooms}
              onChange={handleChange}
              placeholder="3"
            />
          </div>

          <div className="form-group">
            <label>Этаж</label>
            <input
              type="number"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              placeholder="2"
            />
          </div>

          <div className="form-group">
            <label>Всего этажей</label>
            <input
              type="number"
              name="totalFloors"
              value={formData.totalFloors}
              onChange={handleChange}
              placeholder="4"
            />
          </div>

          {/* ЗАГРУЗКА ИЗОБРАЖЕНИЙ */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>📸 Изображения</label>
            
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                style={{ display: 'none' }}
                id="image-upload"
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                style={{ padding: '8px 16px' }}
              >
                {uploading ? '⏳ Загрузка...' : '📁 Выбрать файлы'}
              </button>
              <div style={{ display: 'flex', gap: '8px', flex: 1 }}>
                <input
                  type="text"
                  placeholder="Или вставьте ссылку на изображение"
                  id="image-link"
                  style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd' }}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const input = document.getElementById('image-link')
                    if (input.value) {
                      setFormData(prev => ({
                        ...prev,
                        images: [...prev.images, input.value]
                      }))
                      input.value = ''
                    }
                  }}
                  style={{ padding: '8px 16px' }}
                >
                  ➕
                </button>
              </div>
            </div>

            {/* Превью загруженных изображений */}
            {formData.images.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                {formData.images.map((img, index) => (
                  <div key={index} style={{ position: 'relative', width: '100px', height: '100px' }}>
                    <img 
                      src={img} 
                      alt={`Фото ${index + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
                      onError={(e) => {
                        e.target.src = '/images/placeholder.jpg'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      style={{
                        position: 'absolute',
                        top: '-5px',
                        right: '-5px',
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '50%',
                        width: '20px',
                        height: '20px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
            <small style={{ color: '#666', display: 'block', marginTop: '5px' }}>
              Поддерживаются: JPEG, PNG, GIF, WEBP (до 5MB)
            </small>
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Особенности объекта</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '5px' }}>
              {availableFeatures.map(feature => (
                <label key={feature} style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    value={feature}
                    checked={formData.features.includes(feature)}
                    onChange={handleChange}
                  />
                  {feature}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Описание</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              placeholder="Подробное описание объекта..."
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #ddd', fontFamily: 'inherit' }}
            />
          </div>
        </div>

        <div style={{ marginTop: '30px', display: 'flex', gap: '15px' }}>
          <button type="submit" className="btn btn-primary" disabled={loading || uploading} style={{ padding: '12px 40px' }}>
            {loading ? '⏳ Сохранение...' : isEdit ? '💾 Обновить объект' : '➕ Создать объект'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/properties')}>
            Отмена
          </button>
        </div>
      </form>
    </div>
  )
}

export default AdminPropertyForm