import React from 'react'

const styles = {
  info:    { bg: '#E3F2FD', border: '#0063CB', color: '#003189' },
  success: { bg: '#E8F5E9', border: '#18753C', color: '#18753C' },
  warning: { bg: '#FFF3E0', border: '#B34000', color: '#B34000' },
  error:   { bg: '#FFEBEE', border: '#E1000F', color: '#E1000F' },
}

export default function Alert({ type = 'info', children }) {
  const s = styles[type]
  return (
    <div style={{
      background: s.bg, borderLeft: `4px solid ${s.border}`,
      color: s.color, padding: '10px 14px', borderRadius: 'var(--radius)',
      fontSize: 13, marginBottom: 'var(--spacing-md)',
    }}>
      {children}
    </div>
  )
}
