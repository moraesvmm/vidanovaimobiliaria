import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''

    const where: any = {}
    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { property: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    const entries = await prisma.incomeEntry.findMany({
      where,
      include: { property: true, account: true, attachments: true },
      orderBy: { receiptDate: 'desc' },
    })

    return NextResponse.json(entries)
  } catch (error) {
    console.error('Income GET error:', error)
    return NextResponse.json({ error: 'Erro ao listar entradas' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { description, amount, receiptDate, propertyId, accountId, notes } = body

    if (!amount || !receiptDate || !accountId) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const entry = await prisma.incomeEntry.create({
      data: {
        description: description || null,
        amount: parseFloat(amount),
        receiptDate: new Date(receiptDate),
        propertyId: propertyId || null,
        accountId,
        notes: notes || null,
      },
      include: { property: true, account: true },
    })

    await prisma.financialAccount.update({
      where: { id: accountId },
      data: { balance: { increment: parseFloat(amount) } },
    })

    return NextResponse.json(entry, { status: 201 })
  } catch (error) {
    console.error('Income POST error:', error)
    return NextResponse.json({ error: 'Erro ao registrar entrada' }, { status: 500 })
  }
}
