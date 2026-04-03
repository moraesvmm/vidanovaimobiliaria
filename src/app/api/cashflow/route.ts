import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const now = new Date()
    const threeMonthsAhead = new Date(now.getFullYear(), now.getMonth() + 3, 0)

    // Upcoming lot installments
    const upcomingInstallments = await prisma.lotInstallment.findMany({
      where: {
        status: { in: ['pending', 'overdue'] },
        dueDate: { lte: threeMonthsAhead },
      },
      include: { lot: true },
      orderBy: { dueDate: 'asc' },
    })

    // Pending commissions
    const pendingCommissions = await prisma.commission.findMany({
      where: { status: 'pending' },
      include: { broker: true, property: true },
      orderBy: { saleDate: 'desc' },
    })

    // Recurring expenses estimate (average of last 3 months)
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1)
    const avgExpenses = await prisma.expense.aggregate({
      where: { paymentDate: { gte: threeMonthsAgo } },
      _avg: { amount: true },
      _count: true,
    })

    const avgIncome = await prisma.incomeEntry.aggregate({
      where: { receiptDate: { gte: threeMonthsAgo } },
      _avg: { amount: true },
      _count: true,
    })

    // Account balances
    const accounts = await prisma.financialAccount.findMany()
    const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0)

    // Build forecast timeline
    const forecast = []
    for (let i = 0; i < 3; i++) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() + i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + i + 1, 0)
      const monthLabel = monthStart.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

      const monthInstallments = upcomingInstallments.filter(
        (inst) => inst.dueDate >= monthStart && inst.dueDate <= monthEnd
      )
      const plannedExpenses = monthInstallments.reduce((sum, inst) => sum + inst.amount, 0)
      const estimatedExpenses = (avgExpenses._avg.amount || 0) * ((avgExpenses._count || 0) / 3)
      const estimatedIncome = (avgIncome._avg.amount || 0) * ((avgIncome._count || 0) / 3)

      forecast.push({
        month: monthLabel,
        estimatedIncome,
        plannedExpenses: plannedExpenses + estimatedExpenses,
        installments: monthInstallments.map((inst) => ({
          id: inst.id,
          description: `${inst.lot.description} - Parcela ${inst.installmentNumber}`,
          amount: inst.amount,
          dueDate: inst.dueDate,
          status: inst.status,
        })),
      })
    }

    return NextResponse.json({
      currentBalance: totalBalance,
      accounts,
      forecast,
      pendingCommissions: pendingCommissions.map((c) => ({
        id: c.id,
        broker: c.broker.name,
        property: c.property.reference,
        amount: c.amount,
        saleDate: c.saleDate,
      })),
      alerts: upcomingInstallments
        .filter((inst) => inst.status === 'overdue')
        .map((inst) => ({
          id: inst.id,
          message: `Parcela ${inst.installmentNumber} do lote "${inst.lot.description}" em atraso`,
          dueDate: inst.dueDate,
          amount: inst.amount,
        })),
    })
  } catch (error) {
    console.error('Cashflow error:', error)
    return NextResponse.json({ error: 'Erro ao calcular fluxo de caixa' }, { status: 500 })
  }
}
