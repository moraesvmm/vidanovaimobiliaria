import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''

    const where: any = {}
    if (search) {
      where.OR = [
        { broker: { name: { contains: search, mode: 'insensitive' } } },
        { property: { reference: { contains: search, mode: 'insensitive' } } },
      ]
    }
    if (status) where.status = status

    const commissions = await prisma.commission.findMany({
      where,
      include: { broker: true, property: true, account: true, attachments: true },
      orderBy: { saleDate: 'desc' },
    })

    return NextResponse.json(commissions)
  } catch (error) {
    console.error('Commissions GET error:', error)
    return NextResponse.json({ error: 'Erro ao listar comissões' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { brokerId, propertyId, saleDate, amount, paymentDate, paymentMethod, accountId, notes } = body

    if (!brokerId || !propertyId || !saleDate || !amount) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const status = paymentDate ? 'paid' : 'pending'

    const commission = await prisma.commission.create({
      data: {
        brokerId,
        propertyId,
        saleDate: new Date(saleDate),
        amount: parseFloat(amount),
        paymentDate: paymentDate ? new Date(paymentDate) : null,
        paymentMethod: paymentMethod || null,
        status,
        accountId: accountId || null,
        notes: notes || null,
      },
      include: { broker: true, property: true },
    })

    // If paid, update account balance
    if (status === 'paid' && accountId) {
      await prisma.financialAccount.update({
        where: { id: accountId },
        data: { balance: { decrement: parseFloat(amount) } },
      })
    }

    return NextResponse.json(commission, { status: 201 })
  } catch (error) {
    console.error('Commissions POST error:', error)
    return NextResponse.json({ error: 'Erro ao criar comissão' }, { status: 500 })
  }
}
