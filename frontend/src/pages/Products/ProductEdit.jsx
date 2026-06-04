import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios.js'
import PageWrapper from '../../components/layout/PageWrapper.jsx'
import Button from '../../components/ui/Button.jsx'
import toast from 'react-hot-toast'

function fmt(n) { return isNaN(n) ? '—' : new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n) }

export default function ProductEdit() {
  const { id } = useParams()
  const isNew = id === 'new'
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: product } = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.get(`/products/${id}`).then(r => r.data),
    enabled: !isNew,
  })

  const { register, handleSubmit, watch, reset, formState: { isSubmitting } } = useForm()
  const ht = parseFloat(watch('sale_price_ht')) || 0
  const tvaRate = parseFloat(watch('tva_rate')) || 20
  const achat = parseFloat(watch('price_ht')) || 0

  useEffect(() => { if (product) reset(product) }, [product, reset])

  const onSubmit = async data => {
    try {
      if (isNew) await api.post('/products', data)
      else await api.put(`/products/${id}`, data)
      toast.success(isNew ? 'Produit créé' : 'Produit mis à jour')
      qc.invalidateQueries({ queryKey: ['products'] })
      navigate('/products')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur')
    }
  }

  return (
    <PageWrapper title={isNew ? 'Nouveau produit' : 'Modifier le produit'}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Informations générales</h3>
            <div className="form-group">
              <label>SKU *</label>
              <input {...register('sku', { required: true })} placeholder="PLT-BIOM-001" />
            </div>
            <div className="form-group">
              <label>Désignation *</label>
              <input {...register('title', { required: true })} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea {...register('description')} rows={3} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Marque</label>
                <input {...register('brand')} />
              </div>
              <div className="form-group">
                <label>Catégorie</label>
                <input {...register('category')} />
              </div>
            </div>
            <div className="form-group">
              <label>URL page produit</label>
              <input {...register('website_url')} placeholder="https://…" />
            </div>
            <div className="form-group">
              <label>URL commande fournisseur</label>
              <input {...register('supplier_url')} placeholder="https://…" />
            </div>
          </div>

          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Prix & TVA</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label>Prix achat HT (€) *</label>
                  <input {...register('price_ht', { required: true })} type="number" step="0.01" min="0" />
                </div>
                <div className="form-group">
                  <label>Prix vente HT (€) *</label>
                  <input {...register('sale_price_ht', { required: true })} type="number" step="0.01" min="0" />
                </div>
              </div>
              <div className="form-group">
                <label>Taux TVA (%)</label>
                <select {...register('tva_rate')}>
                  <option value="5.5">5,5% (taux réduit)</option>
                  <option value="10">10% (taux intermédiaire)</option>
                  <option value="20">20% (taux normal)</option>
                </select>
              </div>
              <div style={{ background: 'var(--gris-clair)', padding: 12, borderRadius: 2, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>Prix TTC :</span><strong>{fmt(ht * (1 + tvaRate / 100))}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>Marge brute :</span><strong style={{ color: 'var(--vert-succes)' }}>{fmt(ht - achat)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Taux de marge :</span>
                  <strong style={{ color: ht > 0 && ((ht - achat) / ht * 100) > 15 ? 'var(--vert-succes)' : 'var(--orange-avert)' }}>
                    {ht > 0 ? (((ht - achat) / ht) * 100).toFixed(1) : 0}%
                  </strong>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Stock</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label>Stock actuel</label>
                  <input {...register('stock')} type="number" min="0" />
                </div>
                <div className="form-group">
                  <label>Seuil d'alerte</label>
                  <input {...register('stock_alert')} type="number" min="0" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Enregistrement…' : 'Enregistrer'}</Button>
          <Button type="button" variant="ghost" onClick={() => navigate('/products')}>Annuler</Button>
        </div>
      </form>
    </PageWrapper>
  )
}
