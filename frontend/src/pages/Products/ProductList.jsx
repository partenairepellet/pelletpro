import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api from '../../api/axios.js'
import PageWrapper from '../../components/layout/PageWrapper.jsx'
import Button from '../../components/ui/Button.jsx'
import Badge from '../../components/ui/Badge.jsx'
import toast from 'react-hot-toast'

function fmt(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0) }
function marge(a, v) { return v > 0 ? (((v - a) / v) * 100).toFixed(1) : 0 }

export default function ProductList() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [stockAlert, setStockAlert] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['products', search, stockAlert],
    queryFn: () => api.get('/products', { params: { search, stock_alert: stockAlert || undefined } }).then(r => r.data),
  })

  const archive = async (id) => {
    if (!confirm('Archiver ce produit ?')) return
    await api.delete(`/products/${id}`)
    toast.success('Produit archivé')
    qc.invalidateQueries({ queryKey: ['products'] })
  }

  return (
    <PageWrapper title="Catalogue produits" actions={
      <>
        <Link to="/products/new/edit"><Button>+ Nouveau produit</Button></Link>
      </>
    }>
      <div className="card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <input placeholder="Rechercher (titre, SKU…)" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 400, marginBottom: 0, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            <input type="checkbox" checked={stockAlert} onChange={e => setStockAlert(e.target.checked)} style={{ width: 'auto' }} />
            Stock faible seulement
          </label>
        </div>

        {isLoading ? <p>Chargement…</p> : (
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Désignation</th>
                <th>Marque</th>
                <th>PV HT</th>
                <th>TTC</th>
                <th>Marge</th>
                <th>Stock</th>
                <th>TVA</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {(data?.data || []).map(p => (
                <tr key={p.id}>
                  <td><span className="font-mono" style={{ fontSize: 12 }}>{p.sku}</span></td>
                  <td><Link to={`/products/${p.id}/edit`} style={{ fontWeight: 500 }}>{p.title}</Link></td>
                  <td className="text-muted">{p.brand}</td>
                  <td>{fmt(p.sale_price_ht)}</td>
                  <td>{fmt(p.sale_price_ht * (1 + p.tva_rate / 100))}</td>
                  <td style={{ color: parseFloat(marge(p.price_ht, p.sale_price_ht)) > 20 ? 'var(--vert-succes)' : 'var(--orange-avert)' }}>
                    {marge(p.price_ht, p.sale_price_ht)}%
                  </td>
                  <td>
                    <span style={{ color: p.stock <= p.stock_alert ? 'var(--rouge-erreur)' : 'var(--vert-succes)', fontWeight: 600 }}>
                      {p.stock}
                    </span>
                    <span className="text-muted text-sm"> / alerte {p.stock_alert}</span>
                  </td>
                  <td>{p.tva_rate}%</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link to={`/products/${p.id}/edit`}><Button size="sm" variant="ghost">Modifier</Button></Link>
                      <Button size="sm" variant="danger" onClick={() => archive(p.id)}>Archiver</Button>
                    </div>
                  </td>
                </tr>
              ))}
              {(data?.data || []).length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', color: '#888', padding: 32 }}>Aucun produit</td></tr>}
            </tbody>
          </table>
        )}
        <div style={{ marginTop: 12, fontSize: 12, color: '#888' }}>{data?.total || 0} produit(s)</div>
      </div>
    </PageWrapper>
  )
}
