import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const now = new Date()
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)

    // Monthly data for the last 6 months
    const monthlyData = []
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)
      const monthLabel = start.toLocaleDateString('pt-BR', { month: 'short' })

      const [incomeAgg, expenseAgg, commissionAgg, constructionAgg] = await Promise.all([
        prisma.incomeEntry.aggregate({
          where: { receiptDate: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
        prisma.expense.aggregate({
          where: { paymentDate: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
        prisma.commission.aggregate({
          where: { paymentDate: { gte: start, lte: end }, status: 'paid' },
          _sum: { amount: true },
        }),
        prisma.constructionCost.aggregate({
          where: { paymentDate: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
      ])

      const income = incomeAgg._sum.amount || 0
      const expenses = expenseAgg._sum.amount || 0
      const commissions = commissionAgg._sum.amount || 0
      const construction = constructionAgg._sum.amount || 0
      const totalExpenses = expenses + commissions + construction

      monthlyData.push({
        month: monthLabel,
        income,
        expenses: totalExpenses,
        expenseBreakdown: { despesas: expenses, comissoes: commissions, obras: construction },
        profit: income - totalExpenses,
      })
    }

    // DRE data
    const yearStart = new Date(now.getFullYear(), 0, 1)
    const [yearIncome, yearExpenses, yearCommissions, yearConstruction] = await Promise.all([
      prisma.incomeEntry.aggregate({
        where: { receiptDate: { gte: yearStart } },
        _sum: { amount: true },
      }),
      prisma.expense.aggregate({
        where: { paymentDate: { gte: yearStart } },
        _sum: { amount: true },
      }),
      prisma.commission.aggregate({
        where: { paymentDate: { gte: yearStart }, status: 'paid' },
        _sum: { amount: true },
      }),
      prisma.constructionCost.aggregate({
        where: { paymentDate: { gte: yearStart } },
        _sum: { amount: true },
      }),
    ])

    // Expense categories breakdown
    const expensesByCategory = await prisma.expense.groupBy({
      by: ['category'],
      where: { paymentDate: { gte: yearStart } },
      _sum: { amount: true },
    })

    const constructionByCategory = await prisma.constructionCost.groupBy({
      by: ['category'],
      where: { paymentDate: { gte: yearStart } },
      _sum: { amount: true },
    })

    const totalYearIncome = yearIncome._sum.amount || 0
    const totalYearExpenses = (yearExpenses._sum.amount || 0) +
      (yearCommissions._sum.amount || 0) +
      (yearConstruction._sum.amount || 0)

    return NextResponse.json({
      monthlyData,
      dre: {
        receitaBruta: totalYearIncome,
        despesasAdministrativas: yearExpenses._sum.amount || 0,
        comissoes: yearCommissions._sum.amount || 0,
        custosObras: yearConstruction._sum.amount || 0,
        totalDespesas: totalYearExpenses,
        lucroLiquido: totalYearIncome - totalYearExpenses,
        margemLucro: totalYearIncome > 0
          ? ((totalYearIncome - totalYearExpenses) / totalYearIncome) * 100
          : 0,
      },
      expensesByCategory: expensesByCategory.map((e) => ({
        category: e.category || 'Outros',
        amount: e._sum.amount || 0,
      })),
      constructionByCategory: constructionByCategory.map((c) => ({
        category: c.category,
        amount: c._sum.amount || 0,
      })),
    })
  } catch (error) {
    console.error('Reports error:', error)
    return NextResponse.json({ error: 'Erro ao gerar relatórios' }, { status: 500 })
  }
}
