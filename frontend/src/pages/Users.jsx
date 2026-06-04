import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../api/axios.js'
import PageWrapper from '../components/layout/PageWrapper.jsx'
import Button from '../components/ui/Button.jsx'
import Modal from '../components/ui/Modal.jsx'
import Badge from '../components/ui/Badge.jsx'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

const emptyForm = { name: '', email: '', password: '', role: 'user' }

export default function Users() {
  const qc = useQueryClient()
  const [modal, setModal] = useState(null) // null | 'create' | {editing user}
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/auth/users').then(r => r.data),
  })

  const openCreate = () => { setForm(emptyForm); setModal('create') }
  const openEdit = u => { setForm({ name: u.name, email: u.email, password: '', role: u.role, id: u.id }); setModal('edit') }

  const save = async () => {
    setSaving(true)
    try {
      if (modal === 'create') {
        await api.post('/auth/users', form)
        toast.success('Utilisateur créé')
      } else {
        const payload = { name: form.name, email: form.email, role: form.role }
        if (form.password) payload.password = form.password
        await api.put(`/auth/users/${form.id}`, payload)
        toast.success('Utilisateur mis à jour')
      }
      qc.invalidateQueries({ queryKey: ['users'] })
      setModal(null)
    } catch (err) { toast.error(err.response?.data?.error || 'Erreur') }
    finally { setSaving(false) }
  }

  const deleteUser = async u => {
    if (!confirm(`Supprimer l'utilisateur ${u.name} ?`)) return
    try {
      await api.delete(`/auth/users/${u.id}`)
      toast.success('Utilisateur supprimé')
      qc.invalidateQueries({ queryKey: ['users'] })
    } catch (err) { toast.error(err.response?.data?.error || 'Erreur') }
  }

  return (
    <PageWrapper title="Gestion des utilisateurs" actions={<Button onClick={openCreate}>+ Nouvel utilisateur</Button>}>
      <div className="card">
        {isLoading ? <p>Chargement…</p> : (
          <table>
            <thead>
              <tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Créé le</th><th></th></tr>
            </thead>
            <tbody>
              {(users || []).map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span style={{
                      padding: '2px 8px', borderRadius: 2, fontSize: 11, fontWeight: 700,
                      background: u.role === 'admin' ? '#E3F2FD' : '#F5F5F5',
                      color: u.role === 'admin' ? 'var(--bleu-france)' : '#555',
                      textTransform: 'uppercase',
                    }}>{u.role}</span>
                  </td>
                  <td className="text-muted">{format(new Date(u.created_at), 'dd/MM/yyyy', { locale: fr })}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Button size="sm" variant="ghost" onClick={() => openEdit(u)}>Modifier</Button>
                      <Button size="sm" variant="danger" onClick={() => deleteUser(u)}>Supprimer</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <Modal
          title={modal === 'create' ? 'Nouvel utilisateur' : 'Modifier l\'utilisateur'}
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setModal(null)}>Annuler</Button>
              <Button onClick={save} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
            </>
          }
        >
          <div className="form-group">
            <label>Nom complet *</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>{modal === 'create' ? 'Mot de passe *' : 'Nouveau mot de passe (laisser vide pour ne pas changer)'}</label>
            <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Rôle</label>
            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>
        </Modal>
      )}
    </PageWrapper>
  )
}
