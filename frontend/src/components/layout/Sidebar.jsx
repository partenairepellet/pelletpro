import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

const links = [
  { to: '/', label: 'Tableau de bord', icon: '📊' },
  { to: '/products', label: 'Catalogue', icon: '📦' },
  { to: '/clients', label: 'Clients', icon: '👥' },
  { to: '/invoices', label: 'Factures', icon: '🧾' },
  { to: '/quotes', label: 'Devis', icon: '📋' },
  { to: '/stats', label: 'Statistiques', icon: '📈' },
]

const adminLinks = [
  { to: '/settings', label: 'Paramètres', icon: '⚙️' },
  { to: '/users', label: 'Utilisateurs', icon: '👤' },
]

export default function Sidebar() {
  const { user } = useAuth()
  return (
    <aside style={{
      width: 220,
      background: 'var(--bleu-marine)',
      position: 'fixed',
      top: 56,
      left: 0,
      bottom: 0,
      overflowY: 'auto',
      zIndex: 90,
    }}>
      <nav style={{ padding: '16px 0' }}>
        {links.map(l => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 20px', fontSize: 14,
            color: isActive ? '#fff' : 'rgba(255,255,255,0.7)',
            background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
            borderLeft: isActive ? '3px solid var(--rouge-france)' : '3px solid transparent',
            textDecoration: 'none',
            transition: 'all 0.15s',
          })}>
            <span>{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
        {user?.role === 'admin' && (
          <>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', margin: '12px 0' }} />
            {adminLinks.map(l => (
              <NavLink key={l.to} to={l.to} style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 20px', fontSize: 14,
                color: isActive ? '#fff' : 'rgba(255,255,255,0.7)',
                background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--rouge-france)' : '3px solid transparent',
                textDecoration: 'none',
                transition: 'all 0.15s',
              })}>
                <span>{l.icon}</span>
                <span>{l.label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>
    </aside>
  )
}
