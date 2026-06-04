import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gris-clair)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ marginBottom: 32, textAlign: 'center' }}>
        <img src="/src/assets/logo.png" alt="PelletPro" style={{ width: 90, height: 90, objectFit: 'contain', marginBottom: 12 }} />
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--bleu-marine)' }}>PelletPro</h1>
        <p style={{ color: '#888', fontSize: 13 }}>Gestion commerciale</p>
      </div>

      <div className="card" style={{ width: '100%', maxWidth: 380 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--bleu-marine)', marginBottom: 20 }}>Connexion</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Adresse email</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="utilisateur@domaine.fr" required autoFocus />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
          </div>
          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '10px', background: 'var(--bleu-france)', color: '#fff',
            border: 'none', borderRadius: 2, fontFamily: 'var(--font-main)', fontWeight: 700,
            fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
            marginTop: 8,
          }}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  )
}
