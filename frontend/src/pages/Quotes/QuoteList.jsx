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

export default function QuoteList() {
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['quotes', status],
    queryFn: () => api.get('/quotes', { params: { status: status || undefined } }).then(r => r.data),
  })

  return (
    <PageWrapper title="Devis" actions={<Link to="/quotes/new"><Button>+ Nouveau devis</Button></Link>}>
      <div className="card">
        <div style={{ marginBottom: 16 }}>
          <select value={status} onChange={e => setStatus(e.target.value)} style={{ maxWidth: 200 }}>
            <option value="">Tous les statuts</option>
            <option value="draft">Brouillon</option>
            <option value="sent">Envoyé</option>
            <option value="accepted">Accepté</option>
            <option value="refused">Refusé</option>
            <option value="expired">Expiré</option>
          </select>
        </div>
        {isLoading ? <p>Chargement…</p> : (
          <table>
            <thead>
              <tr><th>N° Devis</th><th>Client</th><th>Date</th><th>Validité</th><th>Statut</th><th>Total TTC</th><th></th></tr>
            </thead>
            <tbody>
              {(data?.data || []).map(q => (
                <tr key={q.id}>
                  <td><Link to={`/quotes/${q.id}`} className="font-mono" style={{ fontWeight: 600 }}>{q.number}</Link></td>
                  <td>{q.first_name} {q.last_name}{q.company ? ` — ${q.company}` : ''}</td>
                  <td>{fmtDate(q.issue_date)}</td>
                  <td>{fmtDate(q.valid_until)}</td>
                  <td><Badge status={q.status} /></td>
                  <td style={{ fontWeight: 700 }}>{fmt(q.total_ttc)}</td>
                  <td><Link to={`/quotes/${q.id}`}><Button size="sm" variant="ghost">Voir</Button></Link></td>
                </tr>
              ))}
              {(data?.data || []).length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#888', padding: 32 }}>Aucun devis</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </PageWrapper>
  )
}
