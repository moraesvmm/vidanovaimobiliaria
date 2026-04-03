import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

    // Current month totals
    const [expenses, income, commissions, constructionCosts] = await Promise.all([
      prisma.expense.aggregate({
        where: { paymentDate: { gte: firstDayOfMonth } },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.incomeEntry.aggregate({
        where: { receiptDate: { gte: firstDayOfMonth } },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.commission.aggregate({
        where: { saleDate: { gte: firstDayOfMonth } },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.constructionCost.aggregate({
        where: { paymentDate: { gte: firstDayOfMonth } },
        _sum: { amount: true },
      }),
    ])

    // Last month totals for comparison
    const [prevExpenses, prevIncome] = await Promise.all([
      prisma.expense.aggregate({
        where: { paymentDate: { gte: lastMonth, lte: lastMonthEnd } },
        _sum: { amount: true },
      }),
      prisma.incomeEntry.aggregate({
        where: { receiptDate: { gte: lastMonth, lte: lastMonthEnd } },
        _sum: { amount: true },
      }),
    ])

    // Account balances
    const accounts = await prisma.financialAccount.findMany({
      select: { id: true, name: true, type: true, balance: true },
    })

    const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0)

    // Pending commissions
    const pendingCommissions = await prisma.commission.count({
      where: { status: 'pending' },
    })

    // Overdue lots
    const overdueLots = await prisma.lotInstallment.count({
      where: { status: 'pending', dueDate: { lt: now } },
    })

    // Upcoming due dates (next 7 days)
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    const upcomingDue = await prisma.lotInstallment.count({
      where: { status: 'pending', dueDate: { gte: now, lte: nextWeek } },
    })

    // Recent transactions (last 5 of each type)
    const recentExpenses = await prisma.expense.findMany({
      take: 5,
      orderBy: { paymentDate: 'desc' },
      include: { supplier: true },
    })

    const recentIncome = await prisma.incomeEntry.findMany({
      take: 5,
      orderBy: { receiptDate: 'desc' },
      include: { property: true },
    })

    // Monthly chart data (last 6 months)
    const chartData = []
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)
      
      const [monthIncome, monthExpenses] = await Promise.all([
        prisma.incomeEntry.aggregate({
          where: { receiptDate: { gte: monthStart, lte: monthEnd } },
          _sum: { amount: true },
        }),
        prisma.expense.aggregate({
          where: { paymentDate: { gte: monthStart, lte: monthEnd } },
          _sum: { amount: true },
        }),
      ])

      chartData.push({
        month: monthStart.toLocaleDateString('pt-BR', { month: 'short' }),
        income: monthIncome._sum.amount || 0,
        expenses: monthExpenses._sum.amount || 0,
      })
    }

    const totalExpenses = (expenses._sum.amount || 0) + (constructionCosts._sum.amount || 0)
    const totalIncome = income._sum.amount || 0
    const profit = totalIncome - totalExpenses

    return NextResponse.json({
      kpis: {
        totalBalance,
        totalIncome,
        totalExpenses,
        profit,
        pendingCommissions,
        overdueLots,
        upcomingDue,
        incomeChange: prevIncome._sum.amount
          ? ((totalIncome - (prevIncome._sum.amount || 0)) / (prevIncome._sum.amount || 1)) * 100
          : 0,
        expenseChange: prevExpenses._sum.amount
          ? ((totalExpenses - (prevExpenses._sum.amount || 0)) / (prevExpenses._sum.amount || 1)) * 100
          : 0,
      },
      accounts,
      recentExpenses: recentExpenses.map((e) => ({
        id: e.id,
        description: e.description,
        amount: e.amount,
        date: e.paymentDate,
        type: 'expense',
        supplier: e.supplier?.name,
        method: e.paymentMethod,
      })),
      recentIncome: recentIncome.map((i) => ({
        id: i.id,
        description: i.description || i.property?.name || 'Entrada',
        amount: i.amount,
        date: i.receiptDate,
        type: 'income',
        property: i.property?.name,
      })),
      chartData,
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Erro ao carregar dashboard' }, { status: 500 })
  }
}
