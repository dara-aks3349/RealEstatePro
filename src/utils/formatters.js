// src/utils/formatters.js

/**
 * Форматирует цену в рубли
 * @param {number} price - цена в рублях
 * @returns {string} отформатированная цена (например: "200 000 ₽")
 */
export const formatPrice = (price) => {
  if (price === undefined || price === null) return '0 ₽'
  return price.toLocaleString('ru-RU') + ' ₽'
}

/**
 * Форматирует дату в читаемый формат
 * @param {string} dateString - строка с датой
 * @returns {string} отформатированная дата
 */
export const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU')
}

/**
 * Возвращает цвет статуса заказа
 * @param {string} status - статус заказа
 * @returns {string} цвет в формате hex
 */
export const orderStatusColor = (status) => {
  const colors = {
    'Новый': '#3b82f6',
    'В обработке': '#f59e0b',
    'Подтверждён': '#8b5cf6',
    'Отправлен': '#06b6d4',
    'Доставлен': '#10b981',
    'Отменён': '#ef4444'
  }
  return colors[status] || '#6b7280'
}

/**
 * Склонение числительных
 * @param {number} n - число
 * @param {string[]} forms - формы слова [1, 2, 5]
 */
export const pluralize = (n, forms) => {
  const mod10 = Math.abs(n) % 10
  const mod100 = Math.abs(n) % 100
  if (mod100 >= 11 && mod100 <= 19) return `${n} ${forms[2]}`
  if (mod10 === 1) return `${n} ${forms[0]}`
  if (mod10 >= 2 && mod10 <= 4) return `${n} ${forms[1]}`
  return `${n} ${forms[2]}`
}