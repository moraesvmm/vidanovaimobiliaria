import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: any = {}
    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { supplier: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }
    if (category) where.category = category

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        include: { supplier: true, account: true, attachments: true },
        orderBy: { paymentDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.expense.count({ where }),
    ])

    return NextResponse.json({ data: expenses, total, page, limit })
  } catch (error) {
    console.error('Expenses GET error:', error)
    return NextResponse.json({ error: 'Erro ao listar despesas' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { description, amount, paymentDate, paymentMethod, supplierId, accountId, notes, category } = body

    if (!description || !amount || !paymentDate || !paymentMethod || !accountId) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const expense = await prisma.expense.create({
      data: {
        description,
        amount: parseFloat(amount),
        paymentDate: new Date(paymentDate),
        paymentMethod,
        supplierId: supplierId || null,
        accountId,
        notes: notes || null,
        category: category || null,
      },
      include: { supplier: true, account: true },
    })

    // Update account balance
    await prisma.financialAccount.update({
      where: { id: accountId },
      data: { balance: { decrement: parseFloat(amount) } },
    })

    return NextResponse.json(expense, { status: 201 })
  } catch (error) {
    console.error('Expenses POST error:', error)
    return NextResponse.json({ error: 'Erro ao criar despesa' }, { status: 500 })
  }
}
