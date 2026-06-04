import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import api from '../api/axios.js'
import PageWrapper from '../components/layout/PageWrapper.jsx'

function fmt(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0) }

export default function Stats() {
  const { data: revenue } = useQuery({ queryKey: ['stats-revenue'], queryFn: () => api.get('/stats/revenue').then(r => r.data) })
  const { data: topProducts } = useQuery({ queryKey: ['stats-top'], queryFn: () => api.get('/stats/top-products').then(r => r.data) })
  const { data: newClients } = useQuery({ queryKey: ['stats-clients'], queryFn: () => api.get('/stats/new-clients').then(r => r.data) })

  return (
    <PageWrapper title="Statistiques">
      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>CA mensuel (12 mois)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={revenue || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="month" fontSize={11} />
              <YAxis fontSize={11} tickFormatter={v => `${v}€`} />
              <Tooltip formatter={v => fmt(v)} />
              <Bar dataKey="ca" fill="var(--bleu-france)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Top 10 produits</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={(topProducts || []).slice(0, 10)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis type="number" fontSize={11} />
              <YAxis dataKey="sku" type="category" width={90} fontSize={10} />
              <Tooltip formatter={(v, n) => [n === 'revenue' ? fmt(v) : v, n === 'revenue' ? 'CA' : 'Qté']} />
              <Bar dataKey="qty_sold" fill="var(--bleu-france)" radius={[0, 2, 2, 0]} name="qty_sold" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--bleu-marine)' }}>Nouveaux clients (3 mois)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={newClients || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="week" fontSize={11} tickFormatter={d => d?.slice(5, 10)} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="var(--vert-succes)" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </PageWrapper>
  )
}
