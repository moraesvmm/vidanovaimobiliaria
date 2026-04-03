import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const unread = searchParams.get('unread')

    const where: any = {}
    if (unread === 'true') where.isRead = false

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    return NextResponse.json(notifications)
  } catch (error) {
    console.error('Notifications GET error:', error)
    return NextResponse.json({ error: 'Erro ao listar notificações' }, { status: 500 })
  }
}

// Generate notifications from business rules
export async function POST() {
  try {
    const now = new Date()
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    const notifications: any[] = []

    // Check lot installments due
    const dueInstallments = await prisma.lotInstallment.findMany({
      where: {
        status: 'pending',
        dueDate: { gte: now, lte: nextWeek },
      },
      include: { lot: true },
    })

    for (const inst of dueInstallments) {
      const existing = await prisma.notification.findFirst({
        where: { relatedId: inst.id, relatedType: 'lot_installment', type: 'lot_due' },
      })
      if (!existing) {
        notifications.push({
          type: 'lot_due',
          title: `Parcela ${inst.installmentNumber} vencendo`,
          message: `Lote "${inst.lot.description}" - Parcela ${inst.installmentNumber} vence em ${inst.dueDate.toLocaleDateString('pt-BR')}`,
          severity: 'warning',
          relatedId: inst.id,
          relatedType: 'lot_installment',
          dueDate: inst.dueDate,
        })
      }
    }

    // Check overdue installments
    const overdueInstallments = await prisma.lotInstallment.findMany({
      where: { status: 'pending', dueDate: { lt: now } },
      include: { lot: true },
    })

    for (const inst of overdueInstallments) {
      // Update status
      await prisma.lotInstallment.update({
        where: { id: inst.id },
        data: { status: 'overdue' },
      })

      const existing = await prisma.notification.findFirst({
        where: { relatedId: inst.id, relatedType: 'lot_installment', type: 'payment_due' },
      })
      if (!existing) {
        notifications.push({
          type: 'payment_due',
          title: `Parcela em atraso!`,
          message: `Lote "${inst.lot.description}" - Parcela ${inst.installmentNumber} está em atraso desde ${inst.dueDate.toLocaleDateString('pt-BR')}`,
          severity: 'critical',
          relatedId: inst.id,
          relatedType: 'lot_installment',
          dueDate: inst.dueDate,
        })
      }
    }

    // Check pending commissions
    const pendingCommissions = await prisma.commission.findMany({
      where: { status: 'pending' },
      include: { broker: true, property: true },
    })

    for (const comm of pendingCommissions) {
      const daysSinceSale = Math.floor((now.getTime() - comm.saleDate.getTime()) / (1000 * 60 * 60 * 24))
      if (daysSinceSale > 30) {
        const existing = await prisma.notification.findFirst({
          where: { relatedId: comm.id, relatedType: 'commission', type: 'commission_pending' },
        })
        if (!existing) {
          notifications.push({
            type: 'commission_pending',
            title: `Comissão pendente há ${daysSinceSale} dias`,
            message: `Comissão de ${comm.broker.name} (${comm.property.reference}) aguardando pagamento`,
            severity: 'warning',
            relatedId: comm.id,
            relatedType: 'commission',
          })
        }
      }
    }

    if (notifications.length > 0) {
      await prisma.notification.createMany({ data: notifications })
    }

    return NextResponse.json({ generated: notifications.length })
  } catch (error) {
    console.error('Notification generation error:', error)
    return NextResponse.json({ error: 'Erro ao gerar notificações' }, { status: 500 })
  }
}
