import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api from '../../api/axios.js'
import PageWrapper from '../../components/layout/PageWrapper.jsx'
import Button from '../../components/ui/Button.jsx'
import Badge from '../../components/ui/Badge.jsx'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

function fmt(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0) }
function fmtDate(d) { return d ? format(new Date(d), 'dd/MM/yyyy', { locale: fr }) : '—' }

export default function InvoiceList() {
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['invoices', status],
    queryFn: () => api.get('/invoices', { params: { status: status || undefined } }).then(r => r.data),
  })

  return (
    <PageWrapper title="Factures" actions={<Link to="/invoices/new"><Button>+ Nouvelle facture</Button></Link>}>
      <div className="card">
        <div style={{ marginBottom: 16 }}>
          <select value={status} onChange={e => setStatus(e.target.value)} style={{ maxWidth: 200 }}>
            <option value="">Tous les statuts</option>
            <option value="draft">Brouillon</option>
            <option value="sent">Envoyée</option>
            <option value="paid">Payée</option>
            <option value="overdue">En retard</option>
            <option value="cancelled">Annulée</option>
          </select>
        </div>
        {isLoading ? <p>Chargement…</p> : (
          <table>
            <thead>
              <tr><th>N° Facture</th><th>Client</th><th>Date</th><th>Échéance</th><th>Statut</th><th>Total TTC</th><th></th></tr>
            </thead>
            <tbody>
              {(data?.data || []).map(inv => (
                <tr key={inv.id}>
                  <td><Link to={`/invoices/${inv.id}`} className="font-mono" style={{ fontWeight: 600 }}>{inv.number}</Link></td>
                  <td>
                    <Link to={`/clients/${inv.client_id}`}>{inv.first_name} {inv.last_name}</Link>
                    {inv.company && <div className="text-sm text-muted">{inv.company}</div>}
                  </td>
                  <td>{fmtDate(inv.issue_date)}</td>
                  <td style={{ color: inv.status === 'overdue' ? 'var(--rouge-erreur)' : 'inherit' }}>{fmtDate(inv.due_date)}</td>
                  <td><Badge status={inv.status} /></td>
                  <td style={{ fontWeight: 700 }}>{fmt(inv.total_ttc)}</td>
                  <td><Link to={`/invoices/${inv.id}`}><Button size="sm" variant="ghost">Voir</Button></Link></td>
                </tr>
              ))}
              {(data?.data || []).length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#888', padding: 32 }}>Aucune facture</td></tr>}
            </tbody>
          </table>
        )}
        <div style={{ marginTop: 12, fontSize: 12, color: '#888' }}>{data?.total || 0} facture(s)</div>
      </div>
    </PageWrapper>
  )
}
