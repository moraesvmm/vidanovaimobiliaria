'use client'

import { useState, useEffect } from 'react'
import { Plus, Search } from 'lucide-react'
import Modal from '@/components/Modal'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function EntradasPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ description: '', amount: '', receiptDate: '', propertyId: '', accountId: '', notes: '' })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [eRes, sRes] = await Promise.all([fetch('/api/income'), fetch('/api/settings')])
    if (eRes.ok) setEntries(await eRes.json())
    if (sRes.ok) { const s = await sRes.json(); setAccounts(s.accounts); setProperties(s.properties) }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/income', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchData() }
  }

  const total = entries.reduce((s, e) => s + e.amount, 0)
  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-info"><h1>Controle de Entradas</h1><p>Registro de receitas e recebimentos</p></div>
        <div className="page-header-actions">
          <button className="btn btn-success" onClick={() => setShowModal(true)}><Plus size={18} /> Nova Entrada</button>
        </div>
      </div>
      <div className="metrics-grid">
        <div className="metric-card border-green"><div className="metric-label">Total Recebido</div><div className="metric-value">{formatCurrency(total)}</div></div>
        <div className="metric-card border-blue"><div className="metric-label">Lançamentos</div><div className="metric-value">{entries.length}</div></div>
      </div>
      <div className="table-container">
        <table>
          <thead><tr><th>Descrição</th><th>Imóvel</th><th>Valor</th><th>Data Recebimento</th><th>Conta</th></tr></thead>
          <tbody>
            {entries.length === 0 ? (
              <tr><td colSpan={5}><div className="table-empty"><p>Nenhuma entrada registrada</p></div></td></tr>
            ) : entries.map((e) => (
              <tr key={e.id}>
                <td style={{ fontWeight: 600 }}>{e.description || '—'}</td>
                <td>{e.property?.name || '—'}</td>
                <td style={{ color: 'var(--color-success)', fontWeight: 600 }}>+{formatCurrency(e.amount)}</td>
                <td>{formatDate(e.receiptDate)}</td>
                <td>{e.account?.name || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nova Entrada"
        footer={<><button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button><button className="btn btn-success" onClick={handleSubmit}>Salvar</button></>}>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Descrição</label><input className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Valor *</label><input className="form-input" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">Data Recebimento *</label><input className="form-input" type="date" value={form.receiptDate} onChange={(e) => setForm({ ...form, receiptDate: e.target.value })} required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Imóvel</label><select className="form-input" value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })}><option value="">Selecionar...</option>{properties.map((p: any) => <option key={p.id} value={p.id}>{p.reference} - {p.name}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Conta *</label><select className="form-input" value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })} required><option value="">Selecionar...</option>{accounts.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
          </div>
          <div className="form-group"><label className="form-label">Observações</label><textarea className="form-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
        </form>
      </Modal>
    </>
  )
}
