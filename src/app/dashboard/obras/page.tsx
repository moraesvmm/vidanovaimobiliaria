'use client'

import { useState, useEffect } from 'react'
import { Plus, HardHat } from 'lucide-react'
import Modal from '@/components/Modal'
import { formatCurrency, formatDate, getStatusLabel, getStatusColor, getCategoryLabel, getStageLabel } from '@/lib/utils'

export default function ObrasPage() {
  const [sites, setSites] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showSiteModal, setShowSiteModal] = useState(false)
  const [showCostModal, setShowCostModal] = useState(false)
  const [selectedSite, setSelectedSite] = useState<string>('')
  const [siteForm, setSiteForm] = useState({ name: '', address: '', startDate: '', estimatedEnd: '', budget: '', notes: '' })
  const [costForm, setCostForm] = useState({ description: '', amount: '', paymentDate: '', beneficiary: '', paymentMethod: 'pix', category: 'materiais', stage: 'estrutura', accountId: '', notes: '' })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [cRes, sRes] = await Promise.all([fetch('/api/construction'), fetch('/api/settings')])
    if (cRes.ok) setSites(await cRes.json())
    if (sRes.ok) { const s = await sRes.json(); setAccounts(s.accounts) }
    setLoading(false)
  }

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/construction', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(siteForm) })
    if (res.ok) { setShowSiteModal(false); fetchData() }
  }

  const handleAddCost = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/construction/costs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...costForm, siteId: selectedSite }) })
    if (res.ok) { setShowCostModal(false); fetchData() }
  }

  const totalAllCosts = sites.reduce((s, site) => s + (site.stats?.totalCost || 0), 0)
  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-info"><h1>Gestão de Obras</h1><p>Controle separado de custos por obra</p></div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowSiteModal(true)}><Plus size={18} /> Nova Obra</button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card border-purple"><div className="metric-label">Total Obras</div><div className="metric-value">{sites.length}</div></div>
        <div className="metric-card border-red"><div className="metric-label">Custo Total</div><div className="metric-value">{formatCurrency(totalAllCosts)}</div></div>
        <div className="metric-card border-green"><div className="metric-label">Em Andamento</div><div className="metric-value">{sites.filter(s => s.status === 'in_progress').length}</div></div>
      </div>

      {sites.length === 0 ? (
        <div className="card"><div className="table-empty"><div className="table-empty-icon">🏗️</div><p>Nenhuma obra registrada</p></div></div>
      ) : sites.map((site) => (
        <div key={site.id} className="card" style={{ marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <HardHat size={20} /> {site.name}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>{site.address || 'Sem endereço'}</p>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
              <span className={`badge badge-${getStatusColor(site.status)}`}>{getStatusLabel(site.status)}</span>
              <button className="btn btn-sm btn-primary" onClick={() => { setSelectedSite(site.id); setShowCostModal(true) }}>
                <Plus size={14} /> Lançar Custo
              </button>
            </div>
          </div>

          {/* Cost by category */}
          <div className="metrics-grid" style={{ marginBottom: 'var(--space-4)' }}>
            {Object.entries(site.stats?.costByCategory || {}).map(([cat, val]) => (
              <div key={cat} className="metric-card border-orange" style={{ padding: 'var(--space-3)' }}>
                <div className="metric-label">{getCategoryLabel(cat)}</div>
                <div className="metric-value" style={{ fontSize: 'var(--font-size-lg)' }}>{formatCurrency(val as number)}</div>
              </div>
            ))}
            <div className="metric-card border-red" style={{ padding: 'var(--space-3)' }}>
              <div className="metric-label">Custo Total</div>
              <div className="metric-value" style={{ fontSize: 'var(--font-size-lg)' }}>{formatCurrency(site.stats?.totalCost || 0)}</div>
              {site.budget && <div className="metric-badge negative">{((site.stats.totalCost / site.budget) * 100).toFixed(0)}% do orçamento</div>}
            </div>
          </div>

          {/* Cost by stage */}
          {Object.keys(site.stats?.costByStage || {}).length > 0 && (
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 'var(--space-2)', color: 'var(--text-secondary)' }}>Custo por Etapa</h4>
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                {Object.entries(site.stats.costByStage).map(([stage, val]) => (
                  <span key={stage} className="badge badge-info">{getStageLabel(stage)}: {formatCurrency(val as number)}</span>
                ))}
              </div>
            </div>
          )}

          {site.costs.length > 0 && (
            <table>
              <thead><tr><th>Descrição</th><th>Beneficiário</th><th>Valor</th><th>Data</th><th>Categoria</th><th>Etapa</th></tr></thead>
              <tbody>
                {site.costs.slice(0, 5).map((cost: any) => (
                  <tr key={cost.id}>
                    <td style={{ fontWeight: 600 }}>{cost.description}</td>
                    <td>{cost.beneficiary}</td>
                    <td style={{ fontWeight: 600, color: 'var(--color-danger)' }}>{formatCurrency(cost.amount)}</td>
                    <td>{formatDate(cost.paymentDate)}</td>
                    <td><span className="badge badge-neutral">{getCategoryLabel(cost.category)}</span></td>
                    <td>{cost.stage ? <span className="badge badge-info">{getStageLabel(cost.stage)}</span> : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}

      {/* Site creation modal */}
      <Modal isOpen={showSiteModal} onClose={() => setShowSiteModal(false)} title="Nova Obra"
        footer={<><button className="btn btn-outline" onClick={() => setShowSiteModal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleCreateSite}>Criar Obra</button></>}>
        <form onSubmit={handleCreateSite}>
          <div className="form-group"><label className="form-label">Nome da Obra *</label><input className="form-input" value={siteForm.name} onChange={(e) => setSiteForm({ ...siteForm, name: e.target.value })} required /></div>
          <div className="form-group"><label className="form-label">Endereço</label><input className="form-input" value={siteForm.address} onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Início</label><input className="form-input" type="date" value={siteForm.startDate} onChange={(e) => setSiteForm({ ...siteForm, startDate: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Previsão Término</label><input className="form-input" type="date" value={siteForm.estimatedEnd} onChange={(e) => setSiteForm({ ...siteForm, estimatedEnd: e.target.value })} /></div>
          </div>
          <div className="form-group"><label className="form-label">Orçamento</label><input className="form-input" type="number" step="0.01" value={siteForm.budget} onChange={(e) => setSiteForm({ ...siteForm, budget: e.target.value })} /></div>
        </form>
      </Modal>

      {/* Cost creation modal */}
      <Modal isOpen={showCostModal} onClose={() => setShowCostModal(false)} title="Lançar Custo de Obra"
        footer={<><button className="btn btn-outline" onClick={() => setShowCostModal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleAddCost}>Salvar</button></>}>
        <form onSubmit={handleAddCost}>
          <div className="form-group"><label className="form-label">Descrição *</label><input className="form-input" value={costForm.description} onChange={(e) => setCostForm({ ...costForm, description: e.target.value })} required /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Valor *</label><input className="form-input" type="number" step="0.01" value={costForm.amount} onChange={(e) => setCostForm({ ...costForm, amount: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">Data do Pagamento *</label><input className="form-input" type="date" value={costForm.paymentDate} onChange={(e) => setCostForm({ ...costForm, paymentDate: e.target.value })} required /></div>
          </div>
          <div className="form-group"><label className="form-label">Beneficiário (para quem foi pago) *</label><input className="form-input" value={costForm.beneficiary} onChange={(e) => setCostForm({ ...costForm, beneficiary: e.target.value })} required /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Categoria *</label>
              <select className="form-input" value={costForm.category} onChange={(e) => setCostForm({ ...costForm, category: e.target.value })}>
                <option value="mao_de_obra">Mão de Obra</option><option value="materiais">Materiais</option>
                <option value="despesas_gerais">Despesas Gerais</option><option value="documentacao">Documentação</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Etapa</label>
              <select className="form-input" value={costForm.stage} onChange={(e) => setCostForm({ ...costForm, stage: e.target.value })}>
                <option value="fundacao">Fundação</option><option value="estrutura">Estrutura</option>
                <option value="alvenaria">Alvenaria</option><option value="instalacoes">Instalações</option>
                <option value="acabamento">Acabamento</option><option value="pintura">Pintura</option>
                <option value="outros">Outros</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Meio de Pagamento</label>
              <select className="form-input" value={costForm.paymentMethod} onChange={(e) => setCostForm({ ...costForm, paymentMethod: e.target.value })}>
                <option value="pix">PIX</option><option value="dinheiro">Dinheiro</option><option value="transferencia">Transferência</option><option value="boleto">Boleto</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Conta</label>
              <select className="form-input" value={costForm.accountId} onChange={(e) => setCostForm({ ...costForm, accountId: e.target.value })}>
                <option value="">Selecionar...</option>{accounts.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </>
  )
}
