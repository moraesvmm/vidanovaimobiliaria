'use client'

import { useState, useEffect } from 'react'
import { Plus, Landmark, Calendar, AlertTriangle } from 'lucide-react'
import Modal from '@/components/Modal'
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from '@/lib/utils'

export default function LotesPage() {
  const [lots, setLots] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ description: '', totalValue: '', totalInstallments: '12', notes: '' })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const res = await fetch('/api/investment-lots')
    if (res.ok) setLots(await res.json())
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const installments = Array.from({ length: parseInt(form.totalInstallments) }, (_, i) => ({
      amount: parseFloat(form.totalValue) / parseInt(form.totalInstallments),
      dueDate: new Date(Date.now() + (i + 1) * 30 * 24 * 60 * 60 * 1000).toISOString(),
    }))
    const res = await fetch('/api/investment-lots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, installments }),
    })
    if (res.ok) { setShowModal(false); fetchData() }
  }

  const totalInvested = lots.reduce((s, l) => s + l.totalValue, 0)
  const totalPaid = lots.reduce((s, l) => s + l.installments.filter((i: any) => i.status === 'paid').reduce((ss: number, i: any) => ss + i.amount, 0), 0)
  const nextDue = lots.flatMap(l => l.installments).filter((i: any) => i.status === 'pending').sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0]

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-info">
          <h1>Lotes de Investimento</h1>
          <p>Controle dos lotes adquiridos pela imobiliária</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} /> Novo Lote
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card border-purple">
          <div className="metric-label">Total Investido</div>
          <div className="metric-value">{formatCurrency(totalInvested)}</div>
        </div>
        <div className="metric-card border-green">
          <div className="metric-label">Total Pago</div>
          <div className="metric-value">{formatCurrency(totalPaid)}</div>
        </div>
        <div className="metric-card border-orange">
          <div className="metric-label">Próximo Vencimento</div>
          <div className="metric-value" style={{ fontSize: 'var(--font-size-lg)' }}>
            {nextDue ? formatDate(nextDue.dueDate) : 'Nenhum'}
          </div>
        </div>
      </div>

      {lots.length === 0 ? (
        <div className="card">
          <div className="table-empty">
            <div className="table-empty-icon">🏗️</div>
            <p>Nenhum lote de investimento registrado</p>
          </div>
        </div>
      ) : lots.map((lot) => (
        <div key={lot.id} className="card" style={{ marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>{lot.description}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                {lot.totalInstallments} parcelas • Total: {formatCurrency(lot.totalValue)}
              </p>
            </div>
            <span className={`badge badge-${lot.status === 'active' ? 'success' : 'neutral'}`}>
              {lot.status === 'active' ? 'Ativo' : 'Concluído'}
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th>Parcela</th>
                <th>Vencimento</th>
                <th>Valor</th>
                <th>Pgto</th>
                <th>Meio</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {lot.installments.map((inst: any) => (
                <tr key={inst.id}>
                  <td style={{ fontWeight: 600 }}>#{inst.installmentNumber}</td>
                  <td>{formatDate(inst.dueDate)}</td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(inst.amount)}</td>
                  <td>{inst.paymentDate ? formatDate(inst.paymentDate) : '—'}</td>
                  <td>{inst.paymentMethod || '—'}</td>
                  <td><span className={`badge badge-${getStatusColor(inst.status)}`}>{getStatusLabel(inst.status)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Novo Lote de Investimento"
        footer={<>
          <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSubmit}>Criar Lote</button>
        </>}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Descrição do Lote *</label>
            <input className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Valor Total *</label>
              <input className="form-input" type="number" step="0.01" value={form.totalValue} onChange={(e) => setForm({ ...form, totalValue: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Nº de Parcelas *</label>
              <input className="form-input" type="number" value={form.totalInstallments} onChange={(e) => setForm({ ...form, totalInstallments: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Observações</label>
            <textarea className="form-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </form>
      </Modal>
    </>
  )
}
