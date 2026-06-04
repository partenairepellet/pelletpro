import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import api from '../api/axios.js'
import StatCard from '../components/ui/StatCard.jsx'
import PageWrapper from '../components/layout/PageWrapper.jsx'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

function fmt(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0) }

export default function Dashboard() {
  const { data: kpis } = useQuery({ queryKey: ['stats-dashboard'], queryFn: () => api.get('/stats/dashboard').then(r => r.data) })
  const { data: sales } = useQuery({ queryKey: ['stats-sales'], queryFn: () => api.get('/stats/sales?days=30').then(r => r.data) })
  const { data: topProducts } = useQuery({ queryKey: ['stats-top'], queryFn: () => api.get('/stats/top-products').then(r => r.data) })

  return (
    <PageWrapper title="Tableau de bord">
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <StatCard label="CA ce mois" value={fmt(kpis?.ca_month)} color="var(--vert-succes)" />
        <StatCard label="CA cette année" value={fmt(kpis?.ca_year)} color="var(--bleu-france)" />
        <StatCard label="Clients actifs" value={kpis?.clients_count ?? '—'} color="var(--bleu-info)" />
        <StatCard label="Devis en cours" value={kpis?.pending_quotes ?? '—'} color="var(--orange-avert)" />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>CA sur 30 jours (TTC)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={sales || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="date" tickFormatter={d => format(new Date(d), 'dd/MM', { locale: fr })} fontSize={11} />
              <YAxis fontSize={11} tickFormatter={v => `${v}€`} />
              <Tooltip formatter={v => fmt(v)} labelFormatter={l => format(new Date(l), 'dd MMM', { locale: fr })} />
              <Line type="monotone" dataKey="ca" stroke="var(--bleu-france)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Top produits (quantité vendue)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={(topProducts || []).slice(0, 6)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis type="number" fontSize={11} />
              <YAxis dataKey="sku" type="category" width={80} fontSize={10} />
              <Tooltip />
              <Bar dataKey="qty_sold" fill="var(--bleu-france)" radius={[0, 2, 2, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </PageWrapper>
  )
}
