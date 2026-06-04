import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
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

// Transitions autorisées par statut
const TRANSITIONS = {
  draft:     [{ status: 'sent',      label: 'Marquer Envoyée',    color: 'var(--bleu-france)' },
              { status: 'cancelled', label: 'Annuler',             color: '#888' }],
  sent:      [{ status: 'paid',      label: '✓ Marquer Payée',    color: 'var(--vert-succes)' },
              { status: 'overdue',   label: 'Marquer En retard',  color: 'var(--orange-avert)' },
              { status: 'cancelled', label: 'Annuler',             color: '#888' }],
  overdue:   [{ status: 'paid',      label: '✓ Marquer Payée',    color: 'var(--vert-succes)' },
              { status: 'sent',      label: 'Remettre Envoyée',   color: 'var(--bleu-france)' },
              { status: 'cancelled', label: 'Annuler',             color: '#888' }],
  paid:      [],
  cancelled: [],
}

export default function InvoiceDetail() {
  const { id } = useParams()
  const qc = useQueryClient()
  const [pdfLoading, setPdfLoading] = useState(false)

  const { data: inv, isLoading } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => api.get(`/invoices/${id}`).then(r => r.data),
  })

  const changeStatus = async status => {
    try {
      await api.put(`/invoices/${id}/status`, { status })
      toast.success('Statut mis à jour')
      qc.invalidateQueries({ queryKey: ['invoice', id] })
      qc.invalidateQueries({ queryKey: ['invoices'] })
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la mise à jour')
    }
  }

  const downloadPdf = async () => {
    setPdfLoading(true)
    try {
      const response = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `Facture-${inv.number}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('PDF téléchargé')
    } catch (err) {
      toast.error('Erreur lors de la génération du PDF')
    } finally {
      setPdfLoading(false)
    }
  }

  if (isLoading) return <PageWrapper title="Chargement…"><p>Chargement…</p></PageWrapper>
  if (!inv) return <PageWrapper title="Erreur"><p>Facture non trouvée</p></PageWrapper>

  const transitions = TRANSITIONS[inv.status] || []

  return (
    <PageWrapper
      title={`Facture ${inv.number}`}
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Bouton PDF */}
          <Button
            variant="secondary"
            onClick={downloadPdf}
            disabled={pdfLoading}
            style={{ borderColor: '#F5821F', color: '#F5821F' }}
          >
            {pdfLoading ? 'Génération…' : '⬇ Télécharger PDF'}
          </Button>

          {/* Boutons de statut dynamiques */}
          {transitions.map(t => (
            <Button
              key={t.status}
              onClick={() => changeStatus(t.status)}
              style={{
                background: t.status === 'cancelled' ? 'transparent' : t.color,
                borderColor: t.color,
                color: t.status === 'cancelled' ? t.color : '#fff',
              }}
            >
              {t.label}
            </Button>
          ))}
        </div>
      }
    >
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--bleu-marine)' }}>Informations</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: '6px 0', fontSize: 14 }}>
            <span className="text-muted">N° Facture</span><strong className="font-mono">{inv.number}</strong>
            <span className="text-muted">Statut</span><span><Badge status={inv.status} /></span>
            <span className="text-muted">Date émission</span><span>{fmtDate(inv.issue_date)}</span>
            <span className="text-muted">Échéance</span><span style={{ color: inv.status === 'overdue' ? 'var(--rouge-erreur)' : 'inherit' }}>{fmtDate(inv.due_date)}</span>
            {inv.paid_at && <><span className="text-muted">Payée le</span><span style={{ color: 'var(--vert-succes)', fontWeight: 600 }}>{fmtDate(inv.paid_at)}</span></>}
          </div>
        </div>
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--bleu-marine)' }}>Client</h3>
          <div style={{ fontSize: 14 }}>
            <Link to={`/clients/${inv.client_id}`} style={{ fontWeight: 700, fontSize: 15 }}>
              {inv.first_name} {inv.last_name}
            </Link>
            {inv.company && <p className="text-muted">{inv.company}</p>}
            {inv.client_email && <p><a href={`mailto:${inv.client_email}`}>{inv.client_email}</a></p>}
            <p className="text-muted">{inv.address_line1}</p>
            <p className="text-muted">{inv.zip_code} {inv.city}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Référence</th>
              <th>Désignation</th>
              <th>Qté</th>
              <th>PU HT</th>
              <th>TVA</th>
              <th style={{ textAlign: 'right' }}>Total HT</th>
            </tr>
          </thead>
          <tbody>
            {(inv.lines || []).map(l => (
              <tr key={l.id}>
                <td><span className="font-mono text-sm">{l.sku}</span></td>
                <td>{l.title}</td>
                <td>{parseFloat(l.quantity).toFixed(3)}</td>
                <td>{fmt(l.unit_price_ht)}</td>
                <td>{l.tva_rate}%</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmt(l.total_ht)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ minWidth: 280, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 8px', background: '#fafafa', borderBottom: '1px solid #eee' }}>
              <span>Sous-total HT</span><span>{fmt(inv.total_ht)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 8px', borderBottom: '1px solid #eee', color: '#888' }}>
              <span>TVA</span><span>{fmt(inv.total_tva)}</span>
            </div>
            {parseFloat(inv.discount_pct) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 8px', borderBottom: '1px solid #eee', color: 'var(--vert-succes)' }}>
                <span>Réduction {inv.discount_pct}%</span><span>incluse</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 8px', background: '#F5821F', color: '#fff', fontWeight: 700, fontSize: 16, borderRadius: 2 }}>
              <span>Prix TTC</span><span>{fmt(inv.total_ttc)}</span>
            </div>
          </div>
        </div>

        {inv.notes && (
          <div style={{ marginTop: 12, padding: '8px 12px', background: '#FFF3E0', borderLeft: '4px solid #F5821F', borderRadius: 2, fontSize: 13 }}>
            <strong>Moyens de paiement :</strong> {inv.notes}
          </div>
        )}
      </div>
    </PageWrapper>
  )
}
