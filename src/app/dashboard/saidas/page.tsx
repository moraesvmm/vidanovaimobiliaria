'use client'

import { useState, useEffect } from 'react'
import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { formatCurrency } from '@/lib/utils'

ChartJS.register(ArcElement, Tooltip, Legend)

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

export default function SaidasPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/reports').then(r => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  const categories = data?.expensesByCategory || []
  const constructionCats = data?.constructionByCategory || []
  const allCategories = [...categories, ...constructionCats.map((c: any) => ({ category: `Obras: ${c.category}`, amount: c.amount }))]
  const totalSaidas = allCategories.reduce((s: number, c: any) => s + c.amount, 0)

  const donutData = {
    labels: allCategories.map((c: any) => c.category),
    datasets: [{
      data: allCategories.map((c: any) => c.amount),
      backgroundColor: COLORS.slice(0, allCategories.length),
      borderWidth: 0,
      cutout: '70%',
    }],
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-info"><h1>Resumo de Saídas</h1><p>Visão consolidada de todas as despesas por categoria</p></div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card border-red"><div className="metric-label">Total de Saídas</div><div className="metric-value">{formatCurrency(totalSaidas)}</div></div>
        <div className="metric-card border-purple"><div className="metric-label">Categorias</div><div className="metric-value">{allCategories.length}</div></div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <span className="chart-card-title">Saídas por Categoria</span>
          <table style={{ marginTop: 'var(--space-4)' }}>
            <thead><tr><th>Categoria</th><th>Valor</th><th>%</th></tr></thead>
            <tbody>
              {allCategories.map((c: any, i: number) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length] }}></div>
                      {c.category}
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(c.amount)}</td>
                  <td>{totalSaidas > 0 ? ((c.amount / totalSaidas) * 100).toFixed(1) : 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="chart-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span className="chart-card-title" style={{ alignSelf: 'flex-start' }}>Distribuição</span>
          {allCategories.length > 0 ? (
            <div style={{ maxWidth: 250, marginTop: 'var(--space-4)' }}>
              <Doughnut data={donutData} options={{ plugins: { legend: { display: false } } }} />
            </div>
          ) : <p style={{ color: 'var(--text-muted)', padding: 'var(--space-8)' }}>Sem dados</p>}
        </div>
      </div>
    </>
  )
}
