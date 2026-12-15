// src/context/NotifyContext.jsx
import { createContext, useContext, useState, useCallback } from 'react'

const NotifyContext = createContext(null)

export function NotifyProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 2500)
  }, [])

  return (
    <NotifyContext.Provider value={{ push }}>
      {children}
      <div style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        {toasts.map(t => (
          <div
            key={t.id}
            style={{
              padding: '12px 20px',
              borderRadius: '8px',
              background: t.type === 'error' ? '#ef4444' : t.type === 'info' ? '#3b82f6' : '#10b981',
              color: '#fff',
              fontWeight: 500,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              animation: 'slideIn 0.25s ease',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </NotifyContext.Provider>
  )
}

export function useNotify() {
  const context = useContext(NotifyContext)
  if (!context) {
    throw new Error('useNotify must be used within NotifyProvider')
  }
  return context
}