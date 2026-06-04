import React from 'react'

const configs = {
  draft:     { bg: '#F5F5F5',  color: '#555',            label: 'Brouillon' },
  sent:      { bg: '#E3F2FD',  color: '#0063CB',          label: 'Envoyée' },
  paid:      { bg: '#E8F5E9',  color: '#18753C',          label: 'Payée' },
  overdue:   { bg: '#FFF3E0',  color: '#B34000',          label: 'En retard' },
  cancelled: { bg: '#FFEBEE',  color: '#E1000F',          label: 'Annulée' },
  accepted:  { bg: '#E8F5E9',  color: '#18753C',          label: 'Accepté' },
  refused:   { bg: '#FFEBEE',  color: '#E1000F',          label: 'Refusé' },
  expired:   { bg: '#FFF3E0',  color: '#B34000',          label: 'Expiré' },
  active:    { bg: '#E8F5E9',  color: '#18753C',          label: 'Actif' },
  inactive:  { bg: '#F5F5F5',  color: '#888',             label: 'Inactif' },
  vip:       { bg: '#FFF8E1',  color: '#F57F17',          label: 'VIP' },
}

export default function Badge({ status, label: override }) {
  const c = configs[status] || { bg: '#F5F5F5', color: '#555', label: status }
  return (
    <span style={{
      background: c.bg,
      color: c.color,
      padding: '2px 8px',
      borderRadius: '2px',
      fontSize: '11px',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      display: 'inline-block',
    }}>
      {override || c.label}
    </span>
  )
}
