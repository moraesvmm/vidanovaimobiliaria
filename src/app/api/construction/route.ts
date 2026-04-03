import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const sites = await prisma.constructionSite.findMany({
      include: {
        costs: {
          include: { account: true, attachments: true },
          orderBy: { paymentDate: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const sitesWithStats = sites.map((site) => {
      const totalCost = site.costs.reduce((sum, c) => sum + c.amount, 0)
      const costByCategory = site.costs.reduce((acc, c) => {
        acc[c.category] = (acc[c.category] || 0) + c.amount
        return acc
      }, {} as Record<string, number>)
      const costByStage = site.costs.reduce((acc, c) => {
        if (c.stage) acc[c.stage] = (acc[c.stage] || 0) + c.amount
        return acc
      }, {} as Record<string, number>)

      return { ...site, stats: { totalCost, costByCategory, costByStage } }
    })

    return NextResponse.json(sitesWithStats)
  } catch (error) {
    console.error('Construction GET error:', error)
    return NextResponse.json({ error: 'Erro ao listar obras' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, address, startDate, estimatedEnd, budget, notes } = body

    if (!name) {
      return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })
    }

    const site = await prisma.constructionSite.create({
      data: {
        name,
        address: address || null,
        startDate: startDate ? new Date(startDate) : null,
        estimatedEnd: estimatedEnd ? new Date(estimatedEnd) : null,
        budget: budget ? parseFloat(budget) : null,
        notes: notes || null,
      },
    })

    return NextResponse.json(site, { status: 201 })
  } catch (error) {
    console.error('Construction POST error:', error)
    return NextResponse.json({ error: 'Erro ao criar obra' }, { status: 500 })
  }
}
