import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''

    const where: any = {}
    if (search) {
      where.name = { contains: search, mode: 'insensitive' }
    }

    const brokers = await prisma.broker.findMany({
      where,
      include: {
        commissions: {
          include: { property: true },
        },
      },
      orderBy: { name: 'asc' },
    })

    // Calculate stats
    const brokersWithStats = brokers.map((broker) => {
      const totalSales = broker.commissions.length
      const totalCommission = broker.commissions.reduce((sum, c) => sum + c.amount, 0)
      const paidCommission = broker.commissions
        .filter((c) => c.status === 'paid')
        .reduce((sum, c) => sum + c.amount, 0)
      const pendingCommission = broker.commissions
        .filter((c) => c.status === 'pending')
        .reduce((sum, c) => sum + c.amount, 0)
      const totalSoldValue = broker.commissions.reduce(
        (sum, c) => sum + (c.property?.value || 0),
        0
      )

      return {
        ...broker,
        stats: {
          totalSales,
          totalCommission,
          paidCommission,
          pendingCommission,
          totalSoldValue,
        },
      }
    })

    // Sort by total sales for ranking
    brokersWithStats.sort((a, b) => b.stats.totalSales - a.stats.totalSales)

    return NextResponse.json(brokersWithStats)
  } catch (error) {
    console.error('Brokers GET error:', error)
    return NextResponse.json({ error: 'Erro ao listar corretores' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, phone, document, creci } = body

    if (!name) {
      return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })
    }

    const broker = await prisma.broker.create({
      data: { name, email, phone, document, creci },
    })

    return NextResponse.json(broker, { status: 201 })
  } catch (error) {
    console.error('Brokers POST error:', error)
    return NextResponse.json({ error: 'Erro ao criar corretor' }, { status: 500 })
  }
}
