// src/pages/admin/AdminUsers.jsx
import { useState, useEffect } from 'react'
import { getAdminUsers } from '../../services/api'

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await getAdminUsers()
        setUsers(data)
      } catch (error) {
        console.error('Ошибка загрузки пользователей:', error)
      } finally {
        setLoading(false)
      }
    }
    loadUsers()
  }, [])

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>⏳ Загрузка пользователей...</div>
  }

  // Фильтруем админов, чтобы показать только обычных юзеров
  const regularUsers = users.filter(u => u.role !== 'admin')

  if (regularUsers.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', background: '#fff', borderRadius: '20px' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>👥</div>
        <h3>Нет пользователей</h3>
        <p>Кроме администратора пока никто не зарегистрировался</p>
      </div>
    )
  }

  return (
    <div>
      <h2 style={{ marginBottom: '20px', color: '#243F5C' }}>👥 Пользователи ({regularUsers.length})</h2>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', background: '#fff', borderRadius: '20px', overflow: 'hidden', borderCollapse: 'collapse', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              <th style={{ padding: '12px 15px', textAlign: 'left' }}>ID</th>
              <th style={{ padding: '12px 15px', textAlign: 'left' }}>Имя</th>
              <th style={{ padding: '12px 15px', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '12px 15px', textAlign: 'left' }}>Роль</th>
              <th style={{ padding: '12px 15px', textAlign: 'left' }}>Дата регистрации</th>
            </tr>
          </thead>
          <tbody>
            {regularUsers.map(user => (
              <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px 15px' }}>#{user.id}</td>
                <td style={{ padding: '12px 15px' }}>{user.name}</td>
                <td style={{ padding: '12px 15px' }}>{user.email}</td>
                <td style={{ padding: '12px 15px' }}>
                  <span style={{ background: '#e0e7ff', color: '#4f46e5', padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>
                    Пользователь
                  </span>
                </td>
                <td style={{ padding: '12px 15px' }}>
                  {/* В базе поле называется created_at (с нижним подчеркиванием) */}
                  {user.created_at ? new Date(user.created_at).toLocaleDateString('ru-RU') : 'Неизвестно'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminUsers