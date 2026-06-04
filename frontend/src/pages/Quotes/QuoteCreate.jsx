import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../api/axios.js'
import PageWrapper from '../../components/layout/PageWrapper.jsx'
import Button from '../../components/ui/Button.jsx'
import toast from 'react-hot-toast'

function fmt(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0) }

export default function QuoteCreate() {
  const navigate = useNavigate()
  const [clientId, setClientId] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [discount, setDiscount] = useState(0)
  const [notes, setNotes] = useState('')
  const [lines, setLines] = useState([])
  const [productSearch, setProductSearch] = useState('')
  const [productResults, setProductResults] = useState([])
  const [saving, setSaving] = useState(false)

  const { data: clients } = useQuery({ queryKey: ['clients-all'], queryFn: () => api.get('/clients', { params: { limit: 200 } }).then(r => r.data.data) })

  useEffect(() => {
    if (!productSearch.trim()) { setProductResults([]); return }
    const t = setTimeout(() => {
      api.get('/products/search', { params: { q: productSearch } }).then(r => setProductResults(r.data))
    }, 250)
    return () => clearTimeout(t)
  }, [productSearch])

  const addProduct = p => {
    setLines(l => [...l, { product_id: p.id, sku: p.sku, title: p.title, quantity: 1, unit_price_ht: parseFloat(p.sale_price_ht), tva_rate: parseFloat(p.tva_rate) }])
    setProductSearch(''); setProductResults([])
  }

  const totals = lines.reduce((acc, l) => {
    const ht = (l.quantity || 0) * (l.unit_price_ht || 0)
    return { ht: acc.ht + ht, tva: acc.tva + ht * (l.tva_rate / 100) }
  }, { ht: 0, tva: 0 })

  const disc = parseFloat(discount) || 0
  const totalTtc = (totals.ht + totals.tva) * (1 - disc / 100)

  const save = async () => {
    if (!clientId) return toast.error('Sélectionnez un client')
    if (lines.length === 0) return toast.error('Ajoutez au moins une ligne')
    setSaving(true)
    try {
      const result = await api.post('/quotes', { client_id: parseInt(clientId), valid_until: validUntil || null, discount_pct: disc, notes, lines })
      toast.success('Devis créé')
      navigate(`/quotes/${result.data.id}`)
    } catch (err) { toast.error(err.response?.data?.error || 'Erreur') }
    finally { setSaving(false) }
  }

  return (
    <PageWrapper title="Nouveau devis">
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="form-group">
            <label>Client *</label>
            <select value={clientId} onChange={e => setClientId(e.target.value)}>
              <option value="">Sélectionner un client…</option>
              {(clients || []).map(c => <option key={c.id} value={c.id}>{c.first_name} {c.last_name} {c.company ? `— ${c.company}` : ''}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Valide jusqu'au</label>
            <input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Remise (%)</label>
            <input type="number" min="0" max="100" step="0.5" value={discount} onChange={e => setDiscount(e.target.value)} />
          </div>
        </div>
        <div className="card">
          <div className="form-group">
            <label>Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={4} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input value={productSearch} onChange={e => setProductSearch(e.target.value)} placeholder="Ajouter un produit…" />
          {productResults.length > 0 && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid var(--gris-moyen)', zIndex: 10, borderRadius: 2 }}>
              {productResults.map(p => (
                <button key={p.id} onClick={() => addProduct(p)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, borderBottom: '1px solid var(--gris-moyen)' }}>
                  <strong>{p.sku}</strong> — {p.title} — {fmt(p.sale_price_ht)} HT
                </button>
              ))}
            </div>
          )}
        </div>
        <table>
          <thead><tr><th>SKU</th><th>Désignation</th><th>Qté</th><th>PU HT</th><th>TVA</th><th style={{ textAlign: 'right' }}>Total HT</th><th></th></tr></thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <td><input value={l.sku || ''} readOnly style={{ width: 90, fontSize: 12 }} /></td>
                <td><input value={l.title} onChange={e => setLines(ls => ls.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} /></td>
                <td><input type="number" min="0.001" step="0.001" value={l.quantity} onChange={e => setLines(ls => ls.map((x, j) => j === i ? { ...x, quantity: parseFloat(e.target.value) || 0 } : x))} style={{ width: 70 }} /></td>
                <td><input type="number" min="0" step="0.01" value={l.unit_price_ht} onChange={e => setLines(ls => ls.map((x, j) => j === i ? { ...x, unit_price_ht: parseFloat(e.target.value) || 0 } : x))} style={{ width: 90 }} /></td>
                <td>
                  <select value={l.tva_rate} onChange={e => setLines(ls => ls.map((x, j) => j === i ? { ...x, tva_rate: parseFloat(e.target.value) } : x))} style={{ width: 80 }}>
                    <option value={5.5}>5,5%</option><option value={10}>10%</option><option value={20}>20%</option>
                  </select>
                </td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmt((l.quantity || 0) * (l.unit_price_ht || 0))}</td>
                <td><button onClick={() => setLines(ls => ls.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', color: 'var(--rouge-erreur)', cursor: 'pointer', fontSize: 16 }}>×</button></td>
              </tr>
            ))}
            {lines.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#888', padding: 20 }}>Aucune ligne</td></tr>}
          </tbody>
        </table>
        <div style={{ marginTop: 12, textAlign: 'right', fontWeight: 700, fontSize: 16 }}>
          TOTAL TTC : <span style={{ color: 'var(--bleu-france)' }}>{fmt(totalTtc)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={save} disabled={saving}>{saving ? 'Création…' : 'Créer le devis'}</Button>
        <Button variant="ghost" onClick={() => navigate('/quotes')}>Annuler</Button>
      </div>
    </PageWrapper>
  )
}
