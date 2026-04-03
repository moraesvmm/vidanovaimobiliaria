'use client'

import { useState, useEffect } from 'react'
import { Plus, CreditCard, Building, Home } from 'lucide-react'
import Modal from '@/components/Modal'
import { formatCurrency } from '@/lib/utils'

export default function ConfiguracoesPage() {
  const [tab, setTab] = useState('accounts')
  const [data, setData] = useState<any>({ accounts: [], suppliers: [], properties: [] })
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<any>({})

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleSubmit = async () => {
    const type = tab === 'accounts' ? 'account' : tab === 'suppliers' ? 'supplier' : 'property'
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, data: form }),
    })
    if (res.ok) {
      setShowModal(false)
      setForm({})
      const refreshed = await fetch('/api/settings').then(r => r.json())
      setData(refreshed)
    }
  }

  const tabConfig: Record<string, { label: string; icon: any }> = {
    accounts: { label: 'Contas Financeiras', icon: CreditCard },
    suppliers: { label: 'Fornecedores', icon: Building },
    properties: { label: 'Imóveis', icon: Home },
  }

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-info"><h1>Configurações</h1><p>Gerencie contas, fornecedores e imóveis</p></div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => { setShowModal(true); setForm({}) }}>
            <Plus size={18} /> Novo
          </button>
        </div>
      </div>

      <div className="tabs">
        {Object.entries(tabConfig).map(([key, { label, icon: Icon }]) => (
          <button key={key} className={`tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
            <Icon size={18} /> {label}
          </button>
        ))}
      </div>

      {/* Accounts */}
      {tab === 'accounts' && (
        <div className="content-grid-3">
          {data.accounts.map((acc: any) => (
            <div key={acc.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{acc.type}</span>
              </div>
              <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700 }}>{acc.name}</h3>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700, marginTop: 'var(--space-2)', color: acc.balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                {formatCurrency(acc.balance)}
              </div>
            </div>
          ))}
          {data.accounts.length === 0 && (
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="table-empty"><p>Nenhuma conta cadastrada. Crie uma para começar.</p></div>
            </div>
          )}
        </div>
      )}

      {/* Suppliers */}
      {tab === 'suppliers' && (
        <div className="table-container">
          <table>
            <thead><tr><th>Nome</th><th>CNPJ/CPF</th><th>Telefone</th><th>Email</th></tr></thead>
            <tbody>
              {data.suppliers.length === 0 ? (
                <tr><td colSpan={4}><div className="table-empty"><p>Nenhum fornecedor cadastrado</p></div></td></tr>
              ) : data.suppliers.map((s: any) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>{s.document || '—'}</td>
                  <td>{s.phone || '—'}</td>
                  <td>{s.email || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Properties */}
      {tab === 'properties' && (
        <div className="table-container">
          <table>
            <thead><tr><th>Referência</th><th>Nome</th><th>Tipo</th><th>Endereço</th><th>Valor</th><th>Status</th></tr></thead>
            <tbody>
              {data.properties.length === 0 ? (
                <tr><td colSpan={6}><div className="table-empty"><p>Nenhum imóvel cadastrado</p></div></td></tr>
              ) : data.properties.map((p: any) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.reference}</td>
                  <td>{p.name}</td>
                  <td><span className="badge badge-neutral">{p.type || '—'}</span></td>
                  <td>{p.address || '—'}</td>
                  <td style={{ fontWeight: 600 }}>{p.value ? formatCurrency(p.value) : '—'}</td>
                  <td><span className={`badge badge-${p.status === 'available' ? 'success' : p.status === 'sold' ? 'info' : 'warning'}`}>{p.status === 'available' ? 'Disponível' : p.status === 'sold' ? 'Vendido' : 'Reservado'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}
        title={`Novo ${tab === 'accounts' ? 'Conta Financeira' : tab === 'suppliers' ? 'Fornecedor' : 'Imóvel'}`}
        footer={<><button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleSubmit}>Salvar</button></>}>
        {tab === 'accounts' && (
          <>
            <div className="form-group"><label className="form-label">Nome da Conta *</label><input className="form-input" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Tipo *</label>
                <select className="form-input" value={form.type || 'banco'} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="banco">Banco</option><option value="caixa">Caixa</option><option value="carteira_digital">Carteira Digital</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Saldo Inicial</label><input className="form-input" type="number" step="0.01" value={form.balance || ''} onChange={(e) => setForm({ ...form, balance: e.target.value })} /></div>
            </div>
          </>
        )}
        {tab === 'suppliers' && (
          <>
            <div className="form-group"><label className="form-label">Nome *</label><input className="form-input" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">CNPJ/CPF</label><input className="form-input" value={form.document || ''} onChange={(e) => setForm({ ...form, document: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Telefone</label><input className="form-input" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            </div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          </>
        )}
        {tab === 'properties' && (
          <>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Referência *</label><input className="form-input" value={form.reference || ''} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Nome *</label><input className="form-input" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Tipo</label>
                <select className="form-input" value={form.type || 'casa'} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="casa">Casa</option><option value="apartamento">Apartamento</option><option value="terreno">Terreno</option><option value="lote">Lote</option><option value="comercial">Comercial</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Valor</label><input className="form-input" type="number" step="0.01" value={form.value || ''} onChange={(e) => setForm({ ...form, value: e.target.value })} /></div>
            </div>
            <div className="form-group"><label className="form-label">Endereço</label><input className="form-input" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          </>
        )}
      </Modal>
    </>
  )
}
