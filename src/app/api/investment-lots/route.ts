import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const lots = await prisma.investmentLot.findMany({
      include: {
        installments: {
          orderBy: { installmentNumber: 'asc' },
          include: { account: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(lots)
  } catch (error) {
    console.error('Investment lots GET error:', error)
    return NextResponse.json({ error: 'Erro ao listar lotes' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { description, totalValue, totalInstallments, installments, notes } = body

    if (!description || !totalValue || !totalInstallments) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const lot = await prisma.investmentLot.create({
      data: {
        description,
        totalValue: parseFloat(totalValue),
        totalInstallments: parseInt(totalInstallments),
        notes: notes || null,
        installments: installments?.length
          ? {
              create: installments.map((inst: any, index: number) => ({
                installmentNumber: index + 1,
                amount: parseFloat(inst.amount),
                dueDate: new Date(inst.dueDate),
                paymentMethod: inst.paymentMethod || null,
              })),
            }
          : undefined,
      },
      include: { installments: true },
    })

    return NextResponse.json(lot, { status: 201 })
  } catch (error) {
    console.error('Investment lots POST error:', error)
    return NextResponse.json({ error: 'Erro ao criar lote' }, { status: 500 })
  }
}
