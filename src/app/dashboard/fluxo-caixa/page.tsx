'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, AlertTriangle, Wallet } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function FluxoCaixaPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/cashflow').then(r => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-info"><h1>Fluxo de Caixa Inteligente</h1><p>Previsão de entradas e saídas futuras com alertas de vencimento</p></div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card border-green">
          <div className="metric-label">Saldo Atual</div>
          <div className="metric-value">{formatCurrency(data?.currentBalance || 0)}</div>
        </div>
        <div className="metric-card border-red">
          <div className="metric-label">Alertas</div>
          <div className="metric-value">{data?.alerts?.length || 0}</div>
        </div>
        <div className="metric-card border-orange">
          <div className="metric-label">Comissões Pendentes</div>
          <div className="metric-value">{data?.pendingCommissions?.length || 0}</div>
        </div>
      </div>

      {/* Overdue alerts */}
      {data?.alerts?.length > 0 && (
        <div className="card" style={{ marginBottom: 'var(--space-4)', borderLeft: '4px solid var(--color-danger)' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-danger)', marginBottom: 'var(--space-4)' }}>
            <AlertTriangle size={20} /> Alertas de Vencimento
          </h3>
          {data.alerts.map((alert: any) => (
            <div key={alert.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--border-light)' }}>
              <span>{alert.message}</span>
              <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
                <span style={{ fontWeight: 600, color: 'var(--color-danger)' }}>{formatCurrency(alert.amount)}</span>
                <span style={{ color: 'var(--text-muted)' }}>{formatDate(alert.dueDate)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Forecast */}
      <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>Previsão para os Próximos 3 Meses</h2>
      <div className="content-grid-3">
        {(data?.forecast || []).map((month: any, i: number) => (
          <div key={i} className="card">
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, textTransform: 'capitalize', marginBottom: 'var(--space-4)' }}>{month.month}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Receita Estimada</span>
                <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>{formatCurrency(month.estimatedIncome)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Despesas Previstas</span>
                <span style={{ color: 'var(--color-danger)', fontWeight: 600 }}>{formatCurrency(month.plannedExpenses)}</span>
              </div>
              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 'var(--space-3)', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700 }}>Resultado</span>
                <span style={{ fontWeight: 700, color: month.estimatedIncome - month.plannedExpenses >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                  {formatCurrency(month.estimatedIncome - month.plannedExpenses)}
                </span>
              </div>
            </div>
            {month.installments?.length > 0 && (
              <div style={{ marginTop: 'var(--space-4)' }}>
                <h4 style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>PARCELAS</h4>
                {month.installments.map((inst: any) => (
                  <div key={inst.id} style={{ fontSize: 'var(--font-size-sm)', display: 'flex', justifyContent: 'space-between', padding: 'var(--space-1) 0' }}>
                    <span>{inst.description}</span>
                    <span className={`badge badge-${inst.status === 'overdue' ? 'danger' : 'warning'}`} style={{ fontSize: '10px' }}>
                      {formatCurrency(inst.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pending Commissions */}
      {data?.pendingCommissions?.length > 0 && (
        <div className="card" style={{ marginTop: 'var(--space-4)' }}>
          <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>Comissões Pendentes</h3>
          <table>
            <thead><tr><th>Corretor</th><th>Imóvel</th><th>Data Venda</th><th>Valor</th></tr></thead>
            <tbody>
              {data.pendingCommissions.map((c: any) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600 }}>{c.broker}</td>
                  <td>{c.property}</td>
                  <td>{formatDate(c.saleDate)}</td>
                  <td style={{ fontWeight: 600, color: 'var(--color-warning)' }}>{formatCurrency(c.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Account balances */}
      {data?.accounts?.length > 0 && (
        <div className="card" style={{ marginTop: 'var(--space-4)' }}>
          <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
            <Wallet size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />Saldo por Conta
          </h3>
          <div className="metrics-grid" style={{ marginBottom: 0 }}>
            {data.accounts.map((acc: any) => (
              <div key={acc.id} className="metric-card border-blue" style={{ marginBottom: 0 }}>
                <div className="metric-label">{acc.name}</div>
                <div className="metric-value" style={{ fontSize: 'var(--font-size-lg)' }}>{formatCurrency(acc.balance)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
