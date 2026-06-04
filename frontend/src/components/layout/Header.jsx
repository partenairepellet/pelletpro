import React from 'react'
import { useAuth } from '../../context/AuthContext.jsx'

export default function Header() {
  const { user, logout } = useAuth()
  return (
    <header style={{
      background: 'var(--bleu-france)',
      color: '#fff',
      padding: '0 24px',
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'fixed',
      top: 0, left: 0, right: 0,
      zIndex: 100,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <img src="/src/assets/logo.png" alt="Logo" style={{ width: 36, height: 36, objectFit: 'contain' }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: '0.02em' }}>PelletPro</div>
          <div style={{ fontSize: 10, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Gestion commerciale</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 13, opacity: 0.9 }}>
          {user?.name} <span style={{ opacity: 0.6, fontSize: 11 }}>({user?.role})</span>
        </span>
        <button onClick={logout} style={{
          background: 'rgba(255,255,255,0.15)',
          border: '1px solid rgba(255,255,255,0.3)',
          color: '#fff',
          padding: '4px 12px',
          borderRadius: 2,
          cursor: 'pointer',
          fontSize: 13,
          fontFamily: 'var(--font-main)',
        }}>
          Déconnexion
        </button>
      </div>
    </header>
  )
}
