import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Header from './components/layout/Header.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ProductList from './pages/Products/ProductList.jsx'
import ProductEdit from './pages/Products/ProductEdit.jsx'
import ClientList from './pages/Clients/ClientList.jsx'
import ClientDetail from './pages/Clients/ClientDetail.jsx'
import ClientEdit from './pages/Clients/ClientEdit.jsx'
import InvoiceList from './pages/Invoices/InvoiceList.jsx'
import InvoiceCreate from './pages/Invoices/InvoiceCreate.jsx'
import InvoiceDetail from './pages/Invoices/InvoiceDetail.jsx'
import QuoteList from './pages/Quotes/QuoteList.jsx'
import QuoteCreate from './pages/Quotes/QuoteCreate.jsx'
import QuoteDetail from './pages/Quotes/QuoteDetail.jsx'
import Stats from './pages/Stats.jsx'
import Settings from './pages/Settings.jsx'
import Users from './pages/Users.jsx'

function PrivateRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#888' }}>Chargement…</div>
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function Layout({ children }) {
  return (
    <div>
      <Header />
      <Sidebar />
      <main style={{ marginLeft: 220, marginTop: 56, minHeight: 'calc(100vh - 56px)' }}>
        {children}
      </main>
    </div>
  )
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />

      <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
      <Route path="/products" element={<PrivateRoute><Layout><ProductList /></Layout></PrivateRoute>} />
      <Route path="/products/:id/edit" element={<PrivateRoute><Layout><ProductEdit /></Layout></PrivateRoute>} />

      <Route path="/clients" element={<PrivateRoute><Layout><ClientList /></Layout></PrivateRoute>} />
      <Route path="/clients/new" element={<PrivateRoute><Layout><ClientEdit /></Layout></PrivateRoute>} />
      <Route path="/clients/:id" element={<PrivateRoute><Layout><ClientDetail /></Layout></PrivateRoute>} />
      <Route path="/clients/:id/edit" element={<PrivateRoute><Layout><ClientEdit /></Layout></PrivateRoute>} />

      <Route path="/invoices" element={<PrivateRoute><Layout><InvoiceList /></Layout></PrivateRoute>} />
      <Route path="/invoices/new" element={<PrivateRoute><Layout><InvoiceCreate /></Layout></PrivateRoute>} />
      <Route path="/invoices/:id" element={<PrivateRoute><Layout><InvoiceDetail /></Layout></PrivateRoute>} />

      <Route path="/quotes" element={<PrivateRoute><Layout><QuoteList /></Layout></PrivateRoute>} />
      <Route path="/quotes/new" element={<PrivateRoute><Layout><QuoteCreate /></Layout></PrivateRoute>} />
      <Route path="/quotes/:id" element={<PrivateRoute><Layout><QuoteDetail /></Layout></PrivateRoute>} />

      <Route path="/stats" element={<PrivateRoute><Layout><Stats /></Layout></PrivateRoute>} />
      <Route path="/settings" element={<PrivateRoute><Layout><Settings /></Layout></PrivateRoute>} />
      <Route path="/users" element={<PrivateRoute adminOnly><Layout><Users /></Layout></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
