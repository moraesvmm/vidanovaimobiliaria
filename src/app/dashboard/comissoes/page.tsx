'use client'

import { useState, useEffect } from 'react'
import { Plus, Search } from 'lucide-react'
import Modal from '@/components/Modal'
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from '@/lib/utils'

export default function ComissoesPage() {
  const [commissions, setCommissions] = useState<any[]>([])
  const [brokers, setBrokers] = useState<any[]>([])
  const [properties, setProperties] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    brokerId: '', propertyId: '', saleDate: '', amount: '',
    paymentDate: '', paymentMethod: 'pix', accountId: '', notes: '',
  })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [cRes, bRes, sRes] = await Promise.all([
      fetch(`/api/commissions${filter ? `?status=${filter}` : ''}`),
      fetch('/api/brokers'),
      fetch('/api/settings'),
    ])
    if (cRes.ok) setCommissions(await cRes.json())
    if (bRes.ok) setBrokers(await bRes.json())
    if (sRes.ok) {
      const s = await sRes.json()
      setAccounts(s.accounts || [])
      setProperties(s.properties || [])
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/commissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) { setShowModal(false); fetchData() }
  }

  const totalPaid = commissions.filter(c => c.status === 'paid').reduce((s, c) => s + c.amount, 0)
  const totalPending = commissions.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0)
  const totalOverdue = commissions.filter(c => c.status === 'overdue').reduce((s, c) => s + c.amount, 0)

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-info">
          <h1>Controle de Comissões</h1>
          <p>Gestão de entradas e saídas de comissões dos corretores</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} /> Nova Comissão
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card border-green">
          <div className="metric-label">Total Pagas</div>
          <div className="metric-value">{formatCurrency(totalPaid)}</div>
        </div>
        <div className="metric-card border-orange">
          <div className="metric-label">Pendentes</div>
          <div className="metric-value">{formatCurrency(totalPending)}</div>
        </div>
        <div className="metric-card border-red">
          <div className="metric-label">Em Atraso</div>
          <div className="metric-value">{formatCurrency(totalOverdue)}</div>
        </div>
      </div>

      <div className="filter-pills">
        {['', 'pending', 'paid', 'overdue'].map((f) => (
          <button key={f} className={`filter-pill ${filter === f ? 'active' : ''}`}
            onClick={() => { setFilter(f); setTimeout(fetchData, 100) }}>
            {f === '' ? 'Todas' : getStatusLabel(f)}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Corretor</th>
              <th>Imóvel</th>
              <th>Data Venda</th>
              <th>Valor</th>
              <th>Data Pgto</th>
              <th>Meio</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {commissions.length === 0 ? (
              <tr><td colSpan={7}><div className="table-empty"><p>Nenhuma comissão registrada</p></div></td></tr>
            ) : commissions.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>{c.broker?.name}</td>
                <td>{c.property?.reference}</td>
                <td>{formatDate(c.saleDate)}</td>
                <td style={{ fontWeight: 600 }}>{formatCurrency(c.amount)}</td>
                <td>{c.paymentDate ? formatDate(c.paymentDate) : '—'}</td>
                <td>{c.paymentMethod || '—'}</td>
                <td><span className={`badge badge-${getStatusColor(c.status)}`}>{getStatusLabel(c.status)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nova Comissão"
        footer={<>
          <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSubmit}>Salvar</button>
        </>}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Corretor *</label>
              <select className="form-input" value={form.brokerId} onChange={(e) => setForm({ ...form, brokerId: e.target.value })} required>
                <option value="">Selecionar...</option>
                {brokers.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Imóvel *</label>
              <select className="form-input" value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })} required>
                <option value="">Selecionar...</option>
                {properties.map((p: any) => <option key={p.id} value={p.id}>{p.reference} - {p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Data da Venda *</label>
              <input className="form-input" type="date" value={form.saleDate} onChange={(e) => setForm({ ...form, saleDate: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Valor da Comissão *</label>
              <input className="form-input" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Data Pgto Comissão</label>
              <input className="form-input" type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Meio Pagamento</label>
              <select className="form-input" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                <option value="pix">PIX</option><option value="transferencia">Transferência</option>
                <option value="dinheiro">Dinheiro</option><option value="cheque">Cheque</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Conta</label>
            <select className="form-input" value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })}>
              <option value="">Selecionar...</option>
              {accounts.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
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
