import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { existsSync } from 'fs'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Salva na pasta public/uploads (MVP). 
    // Em produção, isso deve ser alterado para S3, Supabase Storage ou Vercel Blob.
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    
    // Verifica se a pasta existe, senão cria
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    const uniqueName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`
    const filepath = path.join(uploadDir, uniqueName)
    
    await writeFile(filepath, buffer)
    
    // Caminho da URL pública
    const url = `/uploads/${uniqueName}`

    return NextResponse.json({ 
      success: true, 
      url, 
      originalName: file.name,
      size: file.size,
      mimetype: file.type 
    })
  } catch (error) {
    console.error('Erro no upload:', error)
    return NextResponse.json({ error: 'Falha no servidor ao processar arquivo' }, { status: 500 })
  }
}
