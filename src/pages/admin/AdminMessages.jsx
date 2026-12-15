// src/pages/admin/AdminMessages.jsx
import { useState, useEffect } from 'react'
import { getMessages, updateMessageStatus, deleteMessage } from '../../services/api'
import { useNotify } from '../../context/NotifyContext'

function AdminMessages() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const { push } = useNotify()

  const statuses = ['Новое', 'В обработке', 'Отвечено', 'Закрыто']

  const getStatusColor = (status) => {
    const colors = {
      'Новое': '#3b82f6',
      'В обработке': '#f59e0b',
      'Отвечено': '#10b981',
      'Закрыто': '#6b7280'
    }
    return colors[status] || '#6b7280'
  }

  useEffect(() => {
    loadMessages()
  }, [])

  const loadMessages = async () => {
    try {
      setLoading(true)
      const data = await getMessages()
      setMessages(data)
    } catch (error) {
      console.error('Ошибка загрузки сообщений:', error)
      push('Ошибка загрузки сообщений', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (messageId, newStatus) => {
    try {
      await updateMessageStatus(messageId, newStatus)
      await loadMessages()
      push('Статус обновлен', 'success')
    } catch (error) {
      console.error('Ошибка:', error)
      push('Ошибка обновления статуса', 'error')
    }
  }

  const handleDelete = async (messageId) => {
    if (!confirm('Удалить это сообщение?')) return
    
    try {
      await deleteMessage(messageId)
      await loadMessages()
      push('Сообщение удалено', 'success')
    } catch (error) {
      console.error('Ошибка:', error)
      push('Ошибка удаления', 'error')
    }
  }

  const filteredMessages = filter === 'all' 
    ? messages 
    : messages.filter(m => m.status === filter)

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '24px' }}>⏳ Загрузка сообщений...</div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: '#243F5C' }}>✉️ Сообщения ({messages.length})</h2>
        
        <div>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #ddd' }}
          >
            <option value="all">Все сообщения</option>
            {statuses.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredMessages.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', background: '#fff', borderRadius: '20px' }}>
          <div style={{ fontSize: '48px' }}>📭</div>
          <h3>Нет сообщений</h3>
          <p style={{ color: '#666' }}>Сообщения от пользователей появятся здесь</p>
        </div>
      ) : (
        filteredMessages.map((msg) => (
          <div key={msg.id} style={{ 
            background: '#fff', 
            borderRadius: '15px', 
            padding: '20px', 
            marginBottom: '15px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            borderLeft: `4px solid ${getStatusColor(msg.status)}`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '18px' }}>{msg.name}</div>
                <div style={{ color: '#666', fontSize: '14px' }}>📧 {msg.email}</div>
                {msg.phone && <div style={{ color: '#666', fontSize: '14px' }}>📞 {msg.phone}</div>}
                {msg.subject && <div style={{ color: '#666', fontSize: '14px', fontWeight: '500' }}>📌 {msg.subject}</div>}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: '#999' }}>
                  {new Date(msg.created_at).toLocaleDateString('ru-RU')}
                  {' '}
                  {new Date(msg.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>

            <div style={{ 
              marginTop: '10px', 
              padding: '15px', 
              background: '#f8f9fa', 
              borderRadius: '10px',
              color: '#333'
            }}>
              {msg.message}
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginTop: '15px',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <select
                value={msg.status || 'Новое'}
                onChange={(e) => handleStatusChange(msg.id, e.target.value)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  border: `2px solid ${getStatusColor(msg.status)}`,
                  background: '#fff',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                {statuses.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => handleDelete(msg.id)}
                  style={{
                    padding: '6px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#fee2e2',
                    color: '#dc2626',
                    cursor: 'pointer'
                  }}
                >
                  🗑️ Удалить
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default AdminMessages