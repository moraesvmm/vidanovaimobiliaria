'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Download, ArrowUpCircle } from 'lucide-react'
import Modal from '@/components/Modal'
import FileUpload from '@/components/FileUpload'
import { formatCurrency, formatDate, getPaymentMethodLabel } from '@/lib/utils'

export default function DespesasPage() {
  const [expenses, setExpenses] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    description: '', amount: '', paymentDate: '', paymentMethod: 'pix',
    supplierId: '', accountId: '', notes: '', category: 'administrativa',
  })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [expRes, settRes] = await Promise.all([
        fetch(`/api/expenses?search=${search}`),
        fetch('/api/settings'),
      ])
      if (expRes.ok) {
        const d = await expRes.json()
        setExpenses(d.data || [])
      }
      if (settRes.ok) {
        const s = await settRes.json()
        setAccounts(s.accounts || [])
        setSuppliers(s.suppliers || [])
      }
    } catch {}
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setShowModal(false)
      setForm({ description: '', amount: '', paymentDate: '', paymentMethod: 'pix', supplierId: '', accountId: '', notes: '', category: 'administrativa' })
      fetchData()
    }
  }

  const totalMonth = expenses.reduce((s, e) => s + e.amount, 0)
  const avgDaily = totalMonth / 30

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-info">
          <h1>Controle de Despesas</h1>
          <p>Registro e controle de todas as saídas da empresa</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} /> Nova Despesa
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card border-red">
          <div className="metric-label">Total do Período</div>
          <div className="metric-value">{formatCurrency(totalMonth)}</div>
        </div>
        <div className="metric-card border-orange">
          <div className="metric-label">Média Diária</div>
          <div className="metric-value">{formatCurrency(avgDaily)}</div>
        </div>
        <div className="metric-card border-purple">
          <div className="metric-label">Total de Lançamentos</div>
          <div className="metric-value">{expenses.length}</div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">Despesas</span>
          <div className="table-search">
            <Search size={16} />
            <input
              placeholder="Buscar despesa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchData()}
            />
          </div>
        </div>
        {expenses.length === 0 ? (
          <div className="table-empty">
            <div className="table-empty-icon">📋</div>
            <p>Nenhuma despesa registrada</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Fornecedor</th>
                <th>Valor</th>
                <th>Data Pgto</th>
                <th>Meio</th>
                <th>Conta</th>
                <th>Categoria</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr key={exp.id}>
                  <td style={{ fontWeight: 600 }}>{exp.description}</td>
                  <td>{exp.supplier?.name || '—'}</td>
                  <td style={{ color: 'var(--color-danger)', fontWeight: 600 }}>{formatCurrency(exp.amount)}</td>
                  <td>{formatDate(exp.paymentDate)}</td>
                  <td><span className="badge badge-neutral">{getPaymentMethodLabel(exp.paymentMethod)}</span></td>
                  <td>{exp.account?.name || '—'}</td>
                  <td><span className="badge badge-info">{exp.category || 'Geral'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nova Despesa"
        footer={<>
          <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSubmit}>Salvar Despesa</button>
        </>}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Descrição *</label>
            <input className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Valor *</label>
              <input className="form-input" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Data do Pagamento *</label>
              <input className="form-input" type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Meio de Pagamento *</label>
              <select className="form-input" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                <option value="pix">PIX</option>
                <option value="boleto">Boleto</option>
                <option value="cartao_credito">Cartão Crédito</option>
                <option value="cartao_debito">Cartão Débito</option>
                <option value="dinheiro">Dinheiro</option>
                <option value="transferencia">Transferência</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Categoria</label>
              <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="administrativa">Administrativa</option>
                <option value="operacional">Operacional</option>
                <option value="marketing">Marketing</option>
                <option value="aluguel">Aluguel</option>
                <option value="impostos">Impostos</option>
                <option value="outros">Outros</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Fornecedor</label>
              <select className="form-input" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
                <option value="">Selecionar...</option>
                {suppliers.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Conta Utilizada *</label>
              <select className="form-input" value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })} required>
                <option value="">Selecionar...</option>
                {accounts.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Observações</label>
            <textarea className="form-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Anexos</label>
            <FileUpload onUpload={() => {}} />
          </div>
        </form>
      </Modal>
    </>
  )
}
