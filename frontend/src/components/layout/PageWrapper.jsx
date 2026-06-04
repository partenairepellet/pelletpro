import React from 'react'

export default function PageWrapper({ title, actions, children }) {
  return (
    <div style={{ padding: '24px' }}>
      {(title || actions) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          {title && <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--bleu-marine)' }}>{title}</h1>}
          {actions && <div style={{ display: 'flex', gap: 8 }}>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
