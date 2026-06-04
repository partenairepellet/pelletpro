import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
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

export default function ClientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [tab, setTab] = useState('info')
  const [comment, setComment] = useState('')

  const { data: client } = useQuery({ queryKey: ['client', id], queryFn: () => api.get(`/clients/${id}`).then(r => r.data) })
  const { data: invoices } = useQuery({ queryKey: ['client-invoices', id], queryFn: () => api.get(`/clients/${id}/invoices`).then(r => r.data), enabled: tab === 'invoices' })
  const { data: comments, refetch: refetchComments } = useQuery({ queryKey: ['client-comments', id], queryFn: () => api.get(`/clients/${id}/comments`).then(r => r.data), enabled: tab === 'comments' })

  const addComment = async e => {
    e.preventDefault()
    if (!comment.trim()) return
    await api.post(`/clients/${id}/comments`, { content: comment })
    setComment('')
    refetchComments()
    toast.success('Commentaire ajouté')
  }

  const deleteComment = async cid => {
    await api.delete(`/clients/${id}/comments/${cid}`)
    refetchComments()
    toast.success('Commentaire supprimé')
  }

  if (!client) return <PageWrapper title="Chargement…"><p>Chargement…</p></PageWrapper>

  const tabs = [{ key: 'info', label: 'Informations' }, { key: 'invoices', label: 'Factures' }, { key: 'comments', label: 'Commentaires' }]

  return (
    <PageWrapper
      title={`${client.civility || ''} ${client.first_name} ${client.last_name}`}
      actions={
        <>
          <Link to={`/clients/${id}/edit`}><Button variant="secondary">Modifier</Button></Link>
          <Link to={`/invoices/new?client=${id}`}><Button>+ Facture</Button></Link>
        </>
      }
    >
      <div style={{ marginBottom: 16, borderBottom: '2px solid var(--gris-moyen)', display: 'flex', gap: 0 }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: '8px 20px', border: 'none', background: 'none', cursor: 'pointer',
            fontFamily: 'var(--font-main)', fontWeight: tab === t.key ? 700 : 400,
            color: tab === t.key ? 'var(--bleu-france)' : '#888',
            borderBottom: tab === t.key ? '2px solid var(--bleu-france)' : '2px solid transparent',
            marginBottom: -2, fontSize: 14,
          }}>{t.label}</button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--bleu-marine)' }}>Coordonnées</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '6px 0', fontSize: 14 }}>
              <span className="text-muted">Code client</span><span className="font-mono">{client.code}</span>
              <span className="text-muted">Statut</span><span><Badge status={client.status} /></span>
              <span className="text-muted">Société</span><span>{client.company || '—'}</span>
              <span className="text-muted">Email</span><span>{client.email ? <a href={`mailto:${client.email}`}>{client.email}</a> : '—'}</span>
              <span className="text-muted">Téléphone</span><span>{client.phone ? <a href={`tel:${client.phone}`}>{client.phone}</a> : '—'}</span>
              <span className="text-muted">Adresse</span>
              <span>
                {client.address_line1 || ''}{client.address_line2 ? `, ${client.address_line2}` : ''}<br />
                {client.zip_code} {client.city} — {client.country}
              </span>
            </div>
          </div>
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--bleu-marine)' }}>Statistiques</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ textAlign: 'center', padding: 16, background: 'var(--gris-clair)', borderRadius: 2 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--bleu-france)' }}>{fmt(client.total_revenue)}</div>
                <div className="text-sm text-muted">CA total</div>
              </div>
              <div style={{ textAlign: 'center', padding: 16, background: 'var(--gris-clair)', borderRadius: 2 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--bleu-marine)' }}>{fmtDate(client.created_at)}</div>
                <div className="text-sm text-muted">Client depuis</div>
              </div>
            </div>
            {client.notes && (
              <div style={{ marginTop: 12, padding: 12, background: '#FFFDE7', borderRadius: 2, fontSize: 13 }}>
                <strong>Note :</strong> {client.notes}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'invoices' && (
        <div className="card">
          <table>
            <thead><tr><th>N°</th><th>Date</th><th>Statut</th><th>Total TTC</th><th>Échéance</th></tr></thead>
            <tbody>
              {(invoices || []).map(inv => (
                <tr key={inv.id}>
                  <td><Link to={`/invoices/${inv.id}`} className="font-mono">{inv.number}</Link></td>
                  <td>{fmtDate(inv.issue_date)}</td>
                  <td><Badge status={inv.status} /></td>
                  <td style={{ fontWeight: 600 }}>{fmt(inv.total_ttc)}</td>
                  <td>{fmtDate(inv.due_date)}</td>
                </tr>
              ))}
              {(invoices || []).length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: '#888', padding: 24 }}>Aucune facture</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'comments' && (
        <div>
          <form onSubmit={addComment} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Ajouter un commentaire…" rows={2} style={{ flex: 1 }} />
            <Button type="submit">Ajouter</Button>
          </form>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(comments || []).map(c => (
              <div key={c.id} className="card" style={{ padding: '10px 14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--bleu-france)' }}>{c.user_name}</span>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className="text-sm text-muted">{format(new Date(c.created_at), 'dd/MM/yyyy HH:mm', { locale: fr })}</span>
                    <button onClick={() => deleteComment(c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--rouge-erreur)', fontSize: 12 }}>Supprimer</button>
                  </div>
                </div>
                <p style={{ fontSize: 13, margin: 0 }}>{c.content}</p>
              </div>
            ))}
            {(comments || []).length === 0 && <p className="text-muted" style={{ textAlign: 'center', padding: 24 }}>Aucun commentaire</p>}
          </div>
        </div>
      )}
    </PageWrapper>
  )
}
