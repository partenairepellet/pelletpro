import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api from '../../api/axios.js'
import PageWrapper from '../../components/layout/PageWrapper.jsx'
import Button from '../../components/ui/Button.jsx'
import Badge from '../../components/ui/Badge.jsx'

function fmt(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0) }

export default function ClientList() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['clients', search, status],
    queryFn: () => api.get('/clients', { params: { search, status: status || undefined } }).then(r => r.data),
  })

  return (
    <PageWrapper title="Clients" actions={
      <Link to="/clients/new"><Button>+ Nouveau client</Button></Link>
    }>
      <div className="card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <input placeholder="Rechercher (nom, email, code…)" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 300 }} />
          <select value={status} onChange={e => setStatus(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="vip">VIP</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>
        {isLoading ? <p>Chargement…</p> : (
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Nom / Société</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Ville</th>
                <th>Statut</th>
                <th>CA total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {(data?.data || []).map(c => (
                <tr key={c.id}>
                  <td><span className="font-mono text-sm text-muted">{c.code}</span></td>
                  <td>
                    <Link to={`/clients/${c.id}`} style={{ fontWeight: 500 }}>
                      {c.civility} {c.first_name} {c.last_name}
                    </Link>
                    {c.company && <div className="text-sm text-muted">{c.company}</div>}
                  </td>
                  <td>{c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : '—'}</td>
                  <td>{c.phone ? <a href={`tel:${c.phone}`}>{c.phone}</a> : '—'}</td>
                  <td className="text-muted">{c.zip_code} {c.city}</td>
                  <td><Badge status={c.status} /></td>
                  <td style={{ fontWeight: 600, color: 'var(--bleu-france)' }}>{fmt(c.total_revenue)}</td>
                  <td>
                    <Link to={`/clients/${c.id}`}><Button size="sm" variant="ghost">Voir</Button></Link>
                  </td>
                </tr>
              ))}
              {(data?.data || []).length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: '#888', padding: 32 }}>Aucun client</td></tr>}
            </tbody>
          </table>
        )}
        <div style={{ marginTop: 12, fontSize: 12, color: '#888' }}>{data?.total || 0} client(s)</div>
      </div>
    </PageWrapper>
  )
}
