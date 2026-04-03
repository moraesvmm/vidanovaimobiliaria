import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Accounts
export async function GET() {
  try {
    const [accounts, suppliers, properties] = await Promise.all([
      prisma.financialAccount.findMany({ orderBy: { name: 'asc' } }),
      prisma.supplier.findMany({ orderBy: { name: 'asc' } }),
      prisma.property.findMany({ orderBy: { reference: 'asc' } }),
    ])
    return NextResponse.json({ accounts, suppliers, properties })
  } catch (error) {
    return NextResponse.json({ error: 'Erro' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, data } = body

    if (type === 'account') {
      const account = await prisma.financialAccount.create({
        data: { name: data.name, type: data.type, balance: parseFloat(data.balance || '0') },
      })
      return NextResponse.json(account, { status: 201 })
    }

    if (type === 'supplier') {
      const supplier = await prisma.supplier.create({
        data: { name: data.name, document: data.document, phone: data.phone, email: data.email },
      })
      return NextResponse.json(supplier, { status: 201 })
    }

    if (type === 'property') {
      const property = await prisma.property.create({
        data: {
          reference: data.reference,
          name: data.name,
          address: data.address,
          type: data.type,
          value: data.value ? parseFloat(data.value) : null,
        },
      })
      return NextResponse.json(property, { status: 201 })
    }

    return NextResponse.json({ error: 'Tipo inválido' }, { status: 400 })
  } catch (error) {
    console.error('Settings POST error:', error)
    return NextResponse.json({ error: 'Erro ao criar registro' }, { status: 500 })
  }
}
