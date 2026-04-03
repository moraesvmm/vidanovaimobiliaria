import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { siteId, description, amount, paymentDate, beneficiary, paymentMethod, category, stage, accountId, notes } = body

    if (!siteId || !description || !amount || !paymentDate || !beneficiary || !paymentMethod || !category) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const cost = await prisma.constructionCost.create({
      data: {
        siteId,
        description,
        amount: parseFloat(amount),
        paymentDate: new Date(paymentDate),
        beneficiary,
        paymentMethod,
        category,
        stage: stage || null,
        accountId: accountId || null,
        notes: notes || null,
      },
      include: { site: true, account: true },
    })

    if (accountId) {
      await prisma.financialAccount.update({
        where: { id: accountId },
        data: { balance: { decrement: parseFloat(amount) } },
      })
    }

    return NextResponse.json(cost, { status: 201 })
  } catch (error) {
    console.error('Construction cost POST error:', error)
    return NextResponse.json({ error: 'Erro ao registrar custo' }, { status: 500 })
  }
}
