import React, { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios.js'
import PageWrapper from '../../components/layout/PageWrapper.jsx'
import Button from '../../components/ui/Button.jsx'
import toast from 'react-hot-toast'

export default function ClientEdit() {
  const { id } = useParams()
  const isNew = id === 'new'
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: client } = useQuery({ queryKey: ['client', id], queryFn: () => api.get(`/clients/${id}`).then(r => r.data), enabled: !isNew })
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm()

  useEffect(() => { if (client) reset(client) }, [client, reset])

  const onSubmit = async data => {
    try {
      let result
      if (isNew) result = await api.post('/clients', data)
      else await api.put(`/clients/${id}`, data)
      toast.success(isNew ? 'Client créé' : 'Client mis à jour')
      qc.invalidateQueries({ queryKey: ['clients'] })
      navigate(isNew ? `/clients/${result?.data?.id}` : `/clients/${id}`)
    } catch (err) { toast.error(err.response?.data?.error || 'Erreur') }
  }

  return (
    <PageWrapper title={isNew ? 'Nouveau client' : 'Modifier le client'}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Identité</h3>
            <div className="grid-2">
              <div className="form-group">
                <label>Civilité</label>
                <select {...register('civility')}>
                  <option value="">—</option>
                  <option>M.</option>
                  <option>Mme</option>
                  <option>Dr</option>
                </select>
              </div>
              <div className="form-group">
                <label>Statut</label>
                <select {...register('status')}>
                  <option value="active">Actif</option>
                  <option value="vip">VIP</option>
                  <option value="inactive">Inactif</option>
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Prénom *</label>
                <input {...register('first_name', { required: true })} />
              </div>
              <div className="form-group">
                <label>Nom *</label>
                <input {...register('last_name', { required: true })} />
              </div>
            </div>
            <div className="form-group">
              <label>Société</label>
              <input {...register('company')} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input {...register('email')} type="email" />
            </div>
            <div className="form-group">
              <label>Téléphone</label>
              <input {...register('phone')} />
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Adresse</h3>
            <div className="form-group">
              <label>Adresse ligne 1</label>
              <input {...register('address_line1')} />
            </div>
            <div className="form-group">
              <label>Adresse ligne 2</label>
              <input {...register('address_line2')} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Code postal</label>
                <input {...register('zip_code')} />
              </div>
              <div className="form-group">
                <label>Ville</label>
                <input {...register('city')} />
              </div>
            </div>
            <div className="form-group">
              <label>Pays</label>
              <input {...register('country')} defaultValue="France" />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea {...register('notes')} rows={3} />
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Enregistrement…' : 'Enregistrer'}</Button>
          <Button type="button" variant="ghost" onClick={() => navigate(isNew ? '/clients' : `/clients/${id}`)}>Annuler</Button>
        </div>
      </form>
    </PageWrapper>
  )
}
