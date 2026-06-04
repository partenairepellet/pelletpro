import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../api/axios.js'
import PageWrapper from '../../components/layout/PageWrapper.jsx'
import Button from '../../components/ui/Button.jsx'
import toast from 'react-hot-toast'

function fmt(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0) }

function LineRow({ line, onChange, onRemove }) {
  return (
    <tr>
      <td style={{ padding: '6px 4px' }}>
        <input value={line.sku || ''} readOnly style={{ width: 100, fontSize: 12 }} />
      </td>
      <td style={{ padding: '6px 4px' }}>
        <input value={line.title} onChange={e => onChange({ ...line, title: e.target.value })} style={{ width: '100%' }} />
      </td>
      <td style={{ padding: '6px 4px' }}>
        <input type="number" min="0.001" step="0.001" value={line.quantity} onChange={e => onChange({ ...line, quantity: parseFloat(e.target.value) || 0 })} style={{ width: 70 }} />
      </td>
      <td style={{ padding: '6px 4px' }}>
        <input type="number" min="0" step="0.01" value={line.unit_price_ht} onChange={e => onChange({ ...line, unit_price_ht: parseFloat(e.target.value) || 0 })} style={{ width: 90 }} />
      </td>
      <td style={{ padding: '6px 4px' }}>
        <select value={line.tva_rate} onChange={e => onChange({ ...line, tva_rate: parseFloat(e.target.value) })} style={{ width: 80 }}>
          <option value={5.5}>5,5%</option>
          <option value={10}>10%</option>
          <option value={20}>20%</option>
        </select>
      </td>
      <td style={{ padding: '6px 4px', textAlign: 'right', fontWeight: 600 }}>
        {fmt((line.quantity || 0) * (line.unit_price_ht || 0))}
      </td>
      <td style={{ padding: '6px 4px' }}>
        <button onClick={onRemove} style={{ background: 'none', border: 'none', color: 'var(--rouge-erreur)', cursor: 'pointer', fontSize: 16 }}>×</button>
      </td>
    </tr>
  )
}

export default function InvoiceCreate() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const presetClient = searchParams.get('client')

  const [clientId, setClientId] = useState(presetClient || '')
  const [dueDate, setDueDate] = useState('')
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
    setProductSearch('')
    setProductResults([])
  }

  const totals = lines.reduce((acc, l) => {
    const ht = (l.quantity || 0) * (l.unit_price_ht || 0)
    const tvaAmt = ht * (l.tva_rate / 100)
    return { ht: acc.ht + ht, tva: acc.tva + tvaAmt }
  }, { ht: 0, tva: 0 })

  const disc = parseFloat(discount) || 0
  const totalHt = totals.ht * (1 - disc / 100)
  const totalTva = totals.tva * (1 - disc / 100)
  const totalTtc = totalHt + totalTva

  const save = async () => {
    if (!clientId) return toast.error('Sélectionnez un client')
    if (lines.length === 0) return toast.error('Ajoutez au moins une ligne')
    setSaving(true)
    try {
      const result = await api.post('/invoices', { client_id: parseInt(clientId), due_date: dueDate || null, discount_pct: disc, notes, lines })
      toast.success('Facture créée')
      navigate(`/invoices/${result.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur')
    } finally { setSaving(false) }
  }

  return (
    <PageWrapper title="Nouvelle facture">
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
            <label>Date d'échéance</label>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Remise globale (%)</label>
            <input type="number" min="0" max="100" step="0.5" value={discount} onChange={e => setDiscount(e.target.value)} />
          </div>
        </div>
        <div className="card">
          <div className="form-group">
            <label>Notes / Mentions légales</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={4} placeholder="Paiement sous 30 jours par virement…" />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--bleu-marine)' }}>Lignes de facture</h3>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input value={productSearch} onChange={e => setProductSearch(e.target.value)} placeholder="Rechercher un produit du catalogue…" />
          {productResults.length > 0 && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid var(--gris-moyen)', borderRadius: 2, zIndex: 10, maxHeight: 200, overflowY: 'auto' }}>
              {productResults.map(p => (
                <button key={p.id} onClick={() => addProduct(p)} style={{
                  display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
                  border: 'none', background: 'none', cursor: 'pointer', fontSize: 13,
                  borderBottom: '1px solid var(--gris-moyen)',
                }}>
                  <strong>{p.sku}</strong> — {p.title} — {fmt(p.sale_price_ht)} HT
                  {p.stock <= 5 && <span style={{ color: 'var(--rouge-erreur)', marginLeft: 8, fontSize: 11 }}>Stock: {p.stock}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <table>
          <thead>
            <tr>
              <th>SKU</th><th>Désignation</th><th>Qté</th><th>PU HT</th><th>TVA</th><th style={{ textAlign: 'right' }}>Total HT</th><th></th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <LineRow key={i} line={l}
                onChange={nl => setLines(ls => ls.map((x, j) => j === i ? nl : x))}
                onRemove={() => setLines(ls => ls.filter((_, j) => j !== i))}
              />
            ))}
            {lines.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#888', padding: 20, fontSize: 13 }}>Aucune ligne — recherchez un produit ci-dessus</td></tr>}
          </tbody>
        </table>

        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ minWidth: 260, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>Sous-total HT</span><span>{fmt(totals.ht)}</span>
            </div>
            {disc > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--vert-succes)' }}>
              <span>Remise {disc}%</span><span>−{fmt(totals.ht * disc / 100)}</span>
            </div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>Total HT</span><span>{fmt(totalHt)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: '#888', fontSize: 13 }}>
              <span>TVA</span><span>{fmt(totalTva)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '2px solid var(--gris-moyen)', fontWeight: 700, fontSize: 16 }}>
              <span>TOTAL TTC</span><span style={{ color: 'var(--bleu-france)' }}>{fmt(totalTtc)}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={save} disabled={saving}>{saving ? 'Création…' : 'Créer la facture'}</Button>
        <Button variant="ghost" onClick={() => navigate('/invoices')}>Annuler</Button>
      </div>
    </PageWrapper>
  )
}
