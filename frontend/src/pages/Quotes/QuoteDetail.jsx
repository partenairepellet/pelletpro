import React from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios.js'
import PageWrapper from '../../components/layout/PageWrapper.jsx'
import Button from '../../components/ui/Button.jsx'
import Badge from '../../components/ui/Badge.jsx'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

function fmt(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0) }
function fmtDate(d) { return d ? format(new Date(d), 'dd/MM/yyyy', { locale: fr }) : '—' }

export default function QuoteDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { data: q, isLoading } = useQuery({ queryKey: ['quote', id], queryFn: () => api.get(`/quotes/${id}`).then(r => r.data) })

  const changeStatus = async status => {
    await api.put(`/quotes/${id}/status`, { status })
    toast.success('Statut mis à jour')
    qc.invalidateQueries({ queryKey: ['quote', id] })
  }

  const convert = async () => {
    if (!confirm('Convertir ce devis en facture ?')) return
    const result = await api.post(`/quotes/${id}/convert`)
    toast.success(`Facture ${result.data.invoice_number} créée`)
    navigate(`/invoices/${result.data.invoice_id}`)
  }

  if (isLoading || !q) return <PageWrapper title="Chargement…"><p>Chargement…</p></PageWrapper>

  return (
    <PageWrapper title={`Devis ${q.number}`} actions={
      <div style={{ display: 'flex', gap: 8 }}>
        {q.status === 'draft' && <Button variant="secondary" onClick={() => changeStatus('sent')}>Marquer Envoyé</Button>}
        {q.status === 'sent' && <>
          <Button onClick={() => changeStatus('accepted')} style={{ background: 'var(--vert-succes)', borderColor: 'var(--vert-succes)', color: '#fff' }}>Accepté</Button>
          <Button variant="ghost" onClick={() => changeStatus('refused')}>Refusé</Button>
        </>}
        {['accepted', 'sent'].includes(q.status) && !q.converted_to_invoice_id && (
          <Button onClick={convert}>Convertir en facture</Button>
        )}
      </div>
    }>
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: '6px 0', fontSize: 14 }}>
            <span className="text-muted">N° Devis</span><strong className="font-mono">{q.number}</strong>
            <span className="text-muted">Statut</span><span><Badge status={q.status} /></span>
            <span className="text-muted">Date</span><span>{fmtDate(q.issue_date)}</span>
            <span className="text-muted">Valide jusqu'au</span><span>{fmtDate(q.valid_until)}</span>
            {q.converted_to_invoice_id && <><span className="text-muted">Converti en</span><Link to={`/invoices/${q.converted_to_invoice_id}`}>Voir la facture</Link></>}
          </div>
        </div>
        <div className="card">
          <p style={{ fontWeight: 700 }}>{q.first_name} {q.last_name}</p>
          {q.company && <p className="text-muted">{q.company}</p>}
          {q.client_email && <p><a href={`mailto:${q.client_email}`}>{q.client_email}</a></p>}
        </div>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>SKU</th><th>Désignation</th><th>Qté</th><th>PU HT</th><th>TVA</th><th style={{ textAlign: 'right' }}>Total HT</th></tr></thead>
          <tbody>
            {(q.lines || []).map(l => (
              <tr key={l.id}>
                <td className="font-mono text-sm">{l.sku}</td>
                <td>{l.title}</td>
                <td>{l.quantity}</td>
                <td>{fmt(l.unit_price_ht)}</td>
                <td>{l.tva_rate}%</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmt(l.total_ht)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ minWidth: 260, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}><span>Total HT</span><span>{fmt(q.total_ht)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: '#888' }}><span>TVA</span><span>{fmt(q.total_tva)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '2px solid var(--bleu-marine)', fontWeight: 700, fontSize: 18 }}>
              <span>TOTAL TTC</span><span style={{ color: 'var(--bleu-france)' }}>{fmt(q.total_ttc)}</span>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
