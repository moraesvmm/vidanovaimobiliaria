'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import {
  AlertTriangle, DollarSign, TrendingUp, TrendingDown,
  Wallet, ArrowRight, Receipt, Clock, Building2,
} from 'lucide-react'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, ArcElement,
  Title, Tooltip, Legend,
} from 'chart.js'
import { formatCurrency, formatDateLong, getInitials } from '@/lib/utils'
import NotificationBell from '@/components/NotificationBell'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend)

export default function DashboardPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [chartPeriod, setChartPeriod] = useState('6M')

  useEffect(() => {
    fetchDashboard()
    // Generate notifications
    fetch('/api/notifications', { method: 'POST' }).catch(() => {})
  }, [])

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard')
      if (res.ok) setData(await res.json())
    } catch {}
    setLoading(false)
  }

  if (loading) return (
    <div className="loading-container"><div className="spinner spinner-lg"></div><p>Carregando dashboard...</p></div>
  )

  const userName = session?.user?.name || 'Usuário'
  const kpis = data?.kpis || {}
  const chartData = data?.chartData || []

  const barChartData = {
    labels: chartData.map((d: any) => d.month),
    datasets: [
      {
        label: 'Receita',
        data: chartData.map((d: any) => d.income),
        backgroundColor: '#4F46E5',
        borderRadius: 6,
        barPercentage: 0.6,
      },
      {
        label: 'Despesas',
        data: chartData.map((d: any) => d.expenses),
        backgroundColor: '#E2E8F0',
        borderRadius: 6,
        barPercentage: 0.6,
      },
    ],
  }

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ${formatCurrency(ctx.raw)}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 12 } } },
      y: {
        grid: { color: '#F1F5F9' },
        ticks: {
          font: { family: 'Inter', size: 12 },
          callback: (val: any) => `${(val / 1000).toFixed(0)}k`,
        },
      },
    },
  }

  const transactions = [
    ...(data?.recentIncome || []).map((t: any) => ({ ...t, isIncome: true })),
    ...(data?.recentExpenses || []).map((t: any) => ({ ...t, isIncome: false })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)

  return (
    <>
      <div className="page-header">
        <div className="page-header-info">
          <h1>Olá, {userName.split(' ')[0]}! 👋</h1>
          <p>{formatDateLong(new Date())}</p>
        </div>
        <div className="page-header-actions">
          <NotificationBell />
        </div>
      </div>

      {/* Alert Cards */}
      <div className="alert-cards-grid">
        {kpis.overdueLots > 0 && (
          <div className="alert-card type-danger">
            <div className="alert-card-header">
              <div className="alert-card-icon red"><AlertTriangle size={22} /></div>
              <span className="alert-card-badge red">{kpis.overdueLots} em atraso</span>
            </div>
            <h3>Parcelas de lotes vencidas</h3>
            <p>Existem parcelas de investimento com pagamento pendente.</p>
            <a href="/dashboard/lotes" className="btn btn-danger" style={{ alignSelf: 'flex-start' }}>
              Verificar <ArrowRight size={16} />
            </a>
          </div>
        )}
        {kpis.pendingCommissions > 0 && (
          <div className="alert-card">
            <div className="alert-card-header">
              <div className="alert-card-icon orange"><Receipt size={22} /></div>
              <span className="alert-card-badge orange">{kpis.pendingCommissions} pendentes</span>
            </div>
            <h3>Comissões a pagar</h3>
            <p>Comissões de corretores aguardando pagamento.</p>
            <a href="/dashboard/comissoes" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              Resolver <ArrowRight size={16} />
            </a>
          </div>
        )}
        {kpis.upcomingDue > 0 && (
          <div className="alert-card type-info">
            <div className="alert-card-header">
              <div className="alert-card-icon blue"><Clock size={22} /></div>
              <span className="alert-card-badge orange">{kpis.upcomingDue} próximos</span>
            </div>
            <h3>Vencimentos nos próximos 7 dias</h3>
            <p>Parcelas com vencimento se aproximando.</p>
            <a href="/dashboard/fluxo-caixa" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
              Ver Fluxo <ArrowRight size={16} />
            </a>
          </div>
        )}
        {kpis.overdueLots === 0 && kpis.pendingCommissions === 0 && kpis.upcomingDue === 0 && (
          <div className="alert-card type-success">
            <div className="alert-card-header">
              <div className="alert-card-icon green"><TrendingUp size={22} /></div>
              <span className="alert-card-badge green">Tudo em dia</span>
            </div>
            <h3>Nenhum alerta pendente</h3>
            <p>Todas as contas e comissões estão em dia. Continue assim!</p>
          </div>
        )}
      </div>

      {/* KPI Metrics */}
      <div className="metrics-grid">
        <div className="metric-card border-green">
          <div className="metric-label">Saldo Geral</div>
          <div className="metric-value">{formatCurrency(kpis.totalBalance || 0)}</div>
        </div>
        <div className="metric-card border-blue">
          <div className="metric-label">Receitas do Mês</div>
          <div className="metric-value">{formatCurrency(kpis.totalIncome || 0)}</div>
          {kpis.incomeChange !== 0 && (
            <div className={`metric-badge ${kpis.incomeChange >= 0 ? 'positive' : 'negative'}`}>
              {kpis.incomeChange >= 0 ? '↗' : '↘'} {Math.abs(kpis.incomeChange).toFixed(1)}%
            </div>
          )}
        </div>
        <div className="metric-card border-red">
          <div className="metric-label">Despesas do Mês</div>
          <div className="metric-value">{formatCurrency(kpis.totalExpenses || 0)}</div>
          {kpis.expenseChange !== 0 && (
            <div className={`metric-badge ${kpis.expenseChange <= 0 ? 'positive' : 'negative'}`}>
              {kpis.expenseChange <= 0 ? '↘' : '↗'} {Math.abs(kpis.expenseChange).toFixed(1)}%
            </div>
          )}
        </div>
        <div className="metric-card border-purple">
          <div className="metric-label">Lucro Líquido</div>
          <div className="metric-value" style={{ color: (kpis.profit || 0) >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
            {formatCurrency(kpis.profit || 0)}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-header">
            <span className="chart-card-title">Receita vs Despesas</span>
            <div className="chart-period-toggle">
              <button className={`chart-period-btn ${chartPeriod === '6M' ? 'active' : ''}`}
                onClick={() => setChartPeriod('6M')}>6M</button>
              <button className={`chart-period-btn ${chartPeriod === '12M' ? 'active' : ''}`}
                onClick={() => setChartPeriod('12M')}>12M</button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-6)', marginBottom: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--font-size-sm)' }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, background: '#4F46E5' }}></div>
              <span>Receita</span>
              <strong>{formatCurrency(chartData.reduce((s: number, d: any) => s + d.income, 0))}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--font-size-sm)' }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, background: '#E2E8F0' }}></div>
              <span>Despesas</span>
              <strong>{formatCurrency(chartData.reduce((s: number, d: any) => s + d.expenses, 0))}</strong>
            </div>
          </div>
          <div style={{ height: 250 }}>
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </div>

        <div className="transaction-list">
          <div className="transaction-list-header">
            <span className="chart-card-title">Transações Recentes</span>
            <a href="/dashboard/entradas" className="btn btn-ghost btn-sm">Ver Todas</a>
          </div>
          {transactions.length === 0 ? (
            <div className="table-empty">
              <p>Nenhuma transação registrada</p>
            </div>
          ) : (
            transactions.map((t: any) => (
              <div key={t.id} className="transaction-item">
                <div className="transaction-avatar">
                  {getInitials(t.description || t.supplier || 'NA')}
                </div>
                <div className="transaction-info">
                  <div className="transaction-name">{t.description || t.supplier}</div>
                  <div className="transaction-method">{t.method || 'Entrada'}</div>
                </div>
                <div className={`transaction-amount ${t.isIncome ? 'positive' : 'negative'}`}>
                  {t.isIncome ? '+' : '-'}{formatCurrency(t.amount)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Account Balances */}
      {data?.accounts?.length > 0 && (
        <div className="card" style={{ marginTop: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
            <span className="chart-card-title">Saldo por Conta</span>
            <a href="/dashboard/configuracoes" className="btn btn-ghost btn-sm">Gerenciar</a>
          </div>
          <div className="metrics-grid" style={{ marginBottom: 0 }}>
            {data.accounts.map((acc: any) => (
              <div key={acc.id} className="metric-card border-blue" style={{ marginBottom: 0 }}>
                <div className="metric-label">{acc.name}</div>
                <div className="metric-value" style={{ fontSize: 'var(--font-size-xl)' }}>
                  {formatCurrency(acc.balance)}
                </div>
                <div className="metric-badge positive" style={{ textTransform: 'capitalize' }}>{acc.type}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
