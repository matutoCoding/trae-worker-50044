export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
}

export const formatDateTime = (dateStr: string): string => {
  const date = new Date(dateStr)
  return `${formatDate(dateStr)} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

export const formatTemp = (temp: number): string => {
  const sign = temp > 0 ? '+' : ''
  return `${sign}${temp}°C`
}

export const getOrientationLabel = (o: string): string => {
  const map: Record<string, string> = {
    N: '北', S: '南', E: '东', W: '西',
    NE: '东北', NW: '西北', SE: '东南', SW: '西南'
  }
  return map[o] || o
}

export const getWarningLevelLabel = (level: string): string => {
  const map: Record<string, string> = {
    normal: '安全',
    attention: '注意',
    warning: '警告',
    danger: '危险',
    critical: '极危'
  }
  return map[level] || level
}

export const getWarningLevelColor = (level: string): string => {
  const map: Record<string, string> = {
    normal: '#10B981',
    attention: '#F59E0B',
    warning: '#F97316',
    danger: '#EF4444',
    critical: '#DC2626'
  }
  return map[level] || '#94A3B8'
}

export const getSeverityLabel = (s: string): string => {
  const map: Record<string, string> = {
    low: '低', medium: '中', high: '高', critical: '极'
  }
  return map[s] || s
}

export const getSeverityColor = (s: string): string => {
  const map: Record<string, string> = {
    low: '#10B981', medium: '#F59E0B', high: '#F97316', critical: '#EF4444'
  }
  return map[s] || '#94A3B8'
}
