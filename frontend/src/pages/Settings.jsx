import React from 'react'
import { useForm } from 'react-hook-form'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api/axios.js'
import PageWrapper from '../components/layout/PageWrapper.jsx'
import Button from '../components/ui/Button.jsx'
import toast from 'react-hot-toast'

export default function Settings() {
  const { user } = useAuth()
  const { register, handleSubmit, watch, reset, formState: { isSubmitting } } = useForm()

  const onSubmit = async data => {
    if (data.new_password !== data.confirm_password) return toast.error('Les mots de passe ne correspondent pas')
    try {
      await api.put('/auth/password', { current_password: data.current_password, new_password: data.new_password })
      toast.success('Mot de passe mis à jour')
      reset()
    } catch (err) { toast.error(err.response?.data?.error || 'Erreur') }
  }

  return (
    <PageWrapper title="Paramètres">
      <div className="card" style={{ maxWidth: 480 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Mon compte</h3>
        <div style={{ marginBottom: 16, padding: 12, background: 'var(--gris-clair)', borderRadius: 2, fontSize: 14 }}>
          <p><strong>{user?.name}</strong></p>
          <p className="text-muted">{user?.email} — {user?.role}</p>
        </div>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--bleu-marine)' }}>Changer le mot de passe</h3>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label>Mot de passe actuel</label>
            <input type="password" {...register('current_password', { required: true })} />
          </div>
          <div className="form-group">
            <label>Nouveau mot de passe</label>
            <input type="password" {...register('new_password', { required: true, minLength: 4 })} />
          </div>
          <div className="form-group">
            <label>Confirmer le mot de passe</label>
            <input type="password" {...register('confirm_password', { required: true })} />
          </div>
          <Button type="submit" disabled={isSubmitting}>Changer le mot de passe</Button>
        </form>
      </div>
    </PageWrapper>
  )
}
