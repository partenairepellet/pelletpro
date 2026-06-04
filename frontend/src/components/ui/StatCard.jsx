import React from 'react'

export default function StatCard({ label, value, sub, color = 'var(--bleu-france)' }) {
  return (
    <div className="card" style={{ borderTop: `4px solid ${color}` }}>
      <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#888', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--bleu-marine)', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: '#888', marginTop: 6 }}>{sub}</div>}
    </div>
  )
}
