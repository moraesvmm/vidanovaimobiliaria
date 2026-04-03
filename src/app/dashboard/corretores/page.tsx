'use client'

import { useState, useEffect } from 'react'
import { Plus, Trophy, Medal } from 'lucide-react'
import Modal from '@/components/Modal'
import { formatCurrency } from '@/lib/utils'

export default function CorretoresPage() {
  const [brokers, setBrokers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', document: '', creci: '' })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const res = await fetch('/api/brokers')
    if (res.ok) setBrokers(await res.json())
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/brokers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); setForm({ name: '', email: '', phone: '', document: '', creci: '' }); fetchData() }
  }

  const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32']
  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-info"><h1>Gestão de Corretores</h1><p>Ranking de desempenho e histórico completo</p></div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> Novo Corretor</button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card border-purple"><div className="metric-label">Total Corretores</div><div className="metric-value">{brokers.length}</div></div>
        <div className="metric-card border-green"><div className="metric-label">Total Vendas</div><div className="metric-value">{brokers.reduce((s, b) => s + b.stats.totalSales, 0)}</div></div>
        <div className="metric-card border-blue"><div className="metric-label">Total Comissões</div><div className="metric-value">{formatCurrency(brokers.reduce((s, b) => s + b.stats.totalCommission, 0))}</div></div>
      </div>

      {brokers.length === 0 ? (
        <div className="card"><div className="table-empty"><div className="table-empty-icon">👤</div><p>Nenhum corretor cadastrado</p></div></div>
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
          {brokers.map((broker, index) => (
            <div key={broker.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)' }}>
              <div style={{ width: 50, height: 50, borderRadius: 'var(--radius-full)', background: index < 3 ? rankColors[index] : 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 'var(--font-size-lg)', color: index < 3 ? 'white' : 'var(--text-secondary)', flexShrink: 0 }}>
                {index < 3 ? <Trophy size={22} /> : `#${index + 1}`}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 'var(--font-size-md)' }}>{broker.name}</div>
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                  {broker.email || '—'} • CRECI: {broker.creci || '—'}
                </div>
              </div>
              <div className="metrics-grid" style={{ marginBottom: 0, flex: 2 }}>
                <div style={{ textAlign: 'center' }}>
                  <div className="metric-label">Vendas</div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--font-size-xl)' }}>{broker.stats.totalSales}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div className="metric-label">Total Vendido</div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--font-size-md)' }}>{formatCurrency(broker.stats.totalSoldValue)}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div className="metric-label">Comissão Gerada</div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--font-size-md)', color: 'var(--color-primary)' }}>{formatCurrency(broker.stats.totalCommission)}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div className="metric-label">Pendente</div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--font-size-md)', color: 'var(--color-warning)' }}>{formatCurrency(broker.stats.pendingCommission)}</div>
                </div>
              </div>
              <span className={`badge badge-${broker.status === 'active' ? 'success' : 'neutral'}`}>
                {broker.status === 'active' ? 'Ativo' : 'Inativo'}
              </span>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Novo Corretor"
        footer={<><button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleSubmit}>Cadastrar</button></>}>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Nome Completo *</label><input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Telefone</label><input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">CPF</label><input className="form-input" value={form.document} onChange={(e) => setForm({ ...form, document: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">CRECI</label><input className="form-input" value={form.creci} onChange={(e) => setForm({ ...form, creci: e.target.value })} /></div>
          </div>
        </form>
      </Modal>
    </>
  )
}
