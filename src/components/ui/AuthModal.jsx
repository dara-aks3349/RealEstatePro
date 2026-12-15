// src/components/ui/AuthModal.jsx
import { useState, useEffect } from 'react'
import useStore from '../../store/useStore'
import { useNotify } from '../../context/NotifyContext'

function AuthModal({ isOpen, onClose }) {
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  
  const { login, register } = useStore()
  const { push } = useNotify()

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  // Новая вспомогательная функция для проверки пароля
  const validatePassword = (password) => {
    if (password.length < 4) {
      return 'Пароль должен содержать минимум 4 символа'
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (isLogin) {
      const result = login(email, password)
      if (result.success) {
        push(`Добро пожаловать, ${result.user.name}! 🎉`, 'success')
        onClose()
      } else {
        setError(result.error)
      }
    } else {
      if (password !== confirmPassword) {
        setError('Пароли не совпадают')
        return
      }
      
      const passwordError = validatePassword(password)
      if (passwordError) {
        setError(passwordError)
        return
      }
      
      const result = register(name, email, password)
      if (result.success) {
        push(`Добро пожаловать, ${result.user.name}! 🎉`, 'success')
        onClose()
      } else {
        setError(result.error)
      }
    }
  }
  
  const switchMode = () => {
    setIsLogin(!isLogin)
    setError('')
    setName('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
  }
  
  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close" onClick={onClose}>✕</button>
        <h2 className="auth-title">
          {isLogin ? '🔒 Вход в аккаунт' : '📝 Регистрация'}
        </h2>
        {error && <div className="auth-error">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <label className="auth-label">
              <span>Имя</span>
              <input
                type="text"
                className="auth-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Иван Петров"
                required
              />
            </label>
          )}
          <label className="auth-label">
            <span>Email</span>
            <input
              type="email"
              className="auth-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="auth-label">
            <span>Пароль</span>
            <input
              type="password"
              className="auth-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </label>
          {!isLogin && (
            <label className="auth-label">
              <span>Подтвердите пароль</span>
              <input
                type="password"
                className="auth-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>
          )}
          <button type="submit" className="auth-submit">
            {isLogin ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>
        <p className="auth-switch">
          {isLogin ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
          <button type="button" className="auth-switch-btn" onClick={switchMode}>
            {isLogin ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </p>
        <p className="auth-hint">
          {isLogin && 'Для входа в админ-панель используйте: admin@domontime.ru / admin123'}
        </p>
      </div>
    </div>
  )
}
export default AuthModal