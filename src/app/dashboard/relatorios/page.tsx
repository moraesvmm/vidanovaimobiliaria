'use client'

import { useState, useEffect } from 'react'
import { Download, FileText, Sparkles } from 'lucide-react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js'
import { formatCurrency } from '@/lib/utils'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

export default function RelatoriosPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('6M')

  useEffect(() => {
    fetch('/api/reports').then(r => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const exportPDF = async () => {
    const jsPDF = (await import('jspdf')).default
    await import('jspdf-autotable')
    const doc = new jsPDF()
    doc.setFontSize(20)
    doc.text('Relatório Financeiro — Vida Nova Imobiliária', 14, 22)
    doc.setFontSize(10)
    doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')}`, 14, 30)
    doc.setFontSize(14)
    doc.text('DRE — Demonstração do Resultado', 14, 45)

    const dreData = data?.dre || {}
    ;(doc as any).autoTable({
      startY: 50,
      head: [['Item', 'Valor']],
      body: [
        ['Receita Bruta', formatCurrency(dreData.receitaBruta || 0)],
        ['(-) Despesas Administrativas', formatCurrency(dreData.despesasAdministrativas || 0)],
        ['(-) Comissões', formatCurrency(dreData.comissoes || 0)],
        ['(-) Custos de Obras', formatCurrency(dreData.custosObras || 0)],
        ['= Total Despesas', formatCurrency(dreData.totalDespesas || 0)],
        ['= Lucro Líquido', formatCurrency(dreData.lucroLiquido || 0)],
        ['Margem de Lucro', `${(dreData.margemLucro || 0).toFixed(1)}%`],
      ],
      theme: 'grid',
    })
    doc.save('relatorio-fluxo.pdf')
  }

  const exportExcel = async () => {
    const XLSX = await import('xlsx')
    const wb = XLSX.utils.book_new()
    const dreData = data?.dre || {}
    const ws = XLSX.utils.aoa_to_sheet([
      ['DRE — Vida Nova Imobiliária'],
      [],
      ['Item', 'Valor'],
      ['Receita Bruta', dreData.receitaBruta || 0],
      ['Despesas Administrativas', dreData.despesasAdministrativas || 0],
      ['Comissões', dreData.comissoes || 0],
      ['Custos de Obras', dreData.custosObras || 0],
      ['Total Despesas', dreData.totalDespesas || 0],
      ['Lucro Líquido', dreData.lucroLiquido || 0],
      [],
      ['Mensal'],
      ['Mês', 'Receita', 'Despesas', 'Lucro'],
      ...(data?.monthlyData || []).map((m: any) => [m.month, m.income, m.expenses, m.profit]),
    ])
    XLSX.utils.book_append_sheet(wb, ws, 'Relatório')
    XLSX.writeFile(wb, 'relatorio-fluxo.xlsx')
  }

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg"></div></div>

  const monthly = data?.monthlyData || []
  const dre = data?.dre || {}
  const categories = data?.expensesByCategory || []

  const barData = {
    labels: monthly.map((m: any) => m.month),
    datasets: [{
      label: 'Faturamento',
      data: monthly.map((m: any) => m.income),
      backgroundColor: '#4F46E5',
      borderRadius: 6,
      barPercentage: 0.6,
    }],
  }

  const donutData = {
    labels: categories.map((c: any) => c.category),
    datasets: [{
      data: categories.map((c: any) => c.amount),
      backgroundColor: COLORS,
      borderWidth: 0,
      cutout: '70%',
    }],
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-info"><h1>Relatórios</h1><p>Análises e insights do seu negócio</p></div>
        <div className="page-header-actions">
          <button className="btn btn-outline" onClick={exportPDF}><Download size={18} /> Exportar PDF</button>
          <button className="btn btn-outline" onClick={exportExcel}><FileText size={18} /> Exportar Excel</button>
        </div>
      </div>

      {/* DRE */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
          DRE — Demonstração do Resultado do Exercício
        </h3>
        <table>
          <tbody>
            <tr><td style={{ fontWeight: 600 }}>Receita Bruta</td><td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-success)' }}>{formatCurrency(dre.receitaBruta || 0)}</td></tr>
            <tr><td style={{ paddingLeft: 'var(--space-6)', color: 'var(--text-secondary)' }}>(-) Despesas Administrativas</td><td style={{ textAlign: 'right', color: 'var(--color-danger)' }}>{formatCurrency(dre.despesasAdministrativas || 0)}</td></tr>
            <tr><td style={{ paddingLeft: 'var(--space-6)', color: 'var(--text-secondary)' }}>(-) Comissões Pagas</td><td style={{ textAlign: 'right', color: 'var(--color-danger)' }}>{formatCurrency(dre.comissoes || 0)}</td></tr>
            <tr><td style={{ paddingLeft: 'var(--space-6)', color: 'var(--text-secondary)' }}>(-) Custos de Obras</td><td style={{ textAlign: 'right', color: 'var(--color-danger)' }}>{formatCurrency(dre.custosObras || 0)}</td></tr>
            <tr style={{ borderTop: '2px solid var(--border-default)' }}>
              <td style={{ fontWeight: 700 }}>= Total de Despesas</td>
              <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-danger)' }}>{formatCurrency(dre.totalDespesas || 0)}</td>
            </tr>
            <tr style={{ background: 'var(--bg-input)' }}>
              <td style={{ fontWeight: 800, fontSize: 'var(--font-size-md)' }}>= LUCRO LÍQUIDO</td>
              <td style={{ textAlign: 'right', fontWeight: 800, fontSize: 'var(--font-size-md)', color: (dre.lucroLiquido || 0) >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                {formatCurrency(dre.lucroLiquido || 0)}
              </td>
            </tr>
            <tr><td>Margem de Lucro</td><td style={{ textAlign: 'right', fontWeight: 600 }}>{(dre.margemLucro || 0).toFixed(1)}%</td></tr>
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-header">
            <span className="chart-card-title">Faturamento Mensal</span>
            <div className="chart-period-toggle">
              <button className={`chart-period-btn ${period === '6M' ? 'active' : ''}`} onClick={() => setPeriod('6M')}>6M</button>
              <button className={`chart-period-btn ${period === '12M' ? 'active' : ''}`} onClick={() => setPeriod('12M')}>12M</button>
            </div>
          </div>
          <div style={{ height: 300 }}>
            <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: '#F1F5F9' }, ticks: { callback: (v: any) => `${(v / 1000).toFixed(0)}k` } } } }} />
          </div>
        </div>
        <div className="chart-card">
          <span className="chart-card-title">Despesas por Categoria</span>
          {categories.length > 0 ? (
            <>
              <div style={{ maxWidth: 200, margin: '0 auto', marginTop: 'var(--space-4)' }}>
                <Doughnut data={donutData} options={{ plugins: { legend: { display: false } } }} />
              </div>
              <div className="donut-legend">
                {categories.map((c: any, i: number) => (
                  <div key={i} className="donut-legend-item">
                    <div className="donut-legend-label">
                      <div className="donut-legend-dot" style={{ background: COLORS[i] }}></div>
                      {c.category}
                    </div>
                    <span className="donut-legend-value">{formatCurrency(c.amount)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <p style={{ color: 'var(--text-muted)', padding: 'var(--space-8)', textAlign: 'center' }}>Sem dados</p>}
        </div>
      </div>

      {/* Monthly breakdown */}
      <div className="card" style={{ marginTop: 'var(--space-4)' }}>
        <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>Resumo Mensal</h3>
        <table>
          <thead><tr><th>Mês</th><th>Receita</th><th>Despesas</th><th>Lucro</th></tr></thead>
          <tbody>
            {monthly.map((m: any, i: number) => (
              <tr key={i}>
                <td style={{ fontWeight: 600, textTransform: 'capitalize' }}>{m.month}</td>
                <td style={{ color: 'var(--color-success)', fontWeight: 600 }}>{formatCurrency(m.income)}</td>
                <td style={{ color: 'var(--color-danger)', fontWeight: 600 }}>{formatCurrency(m.expenses)}</td>
                <td style={{ fontWeight: 700, color: m.profit >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>{formatCurrency(m.profit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
