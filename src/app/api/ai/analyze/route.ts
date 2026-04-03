import { NextResponse } from 'next/server'

// Este endpoint serve como ponto de integração para o recurso "Análise IA".
// Atualmente retorna um mock. Você precisará conectar aqui sua chave da OpenAI / Google Gemini 
// ou rotear requisições para o seu conector MCP caso deseje integração server-side.

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { context, type } = body

    console.log(`IA Solicitada para contexto: ${type}`)
    
    // Timeout simulando tempo de LLM
    await new Promise(resolve => setTimeout(resolve, 2000))

    return NextResponse.json({ 
      success: true, 
      analysis: `Esta é uma análise simulada dos seus dados financeiros gerada por Inteligência Artificial. Para habilitar respostas reais, conecte seu provedor LLM (ex: Gemini/OpenAI) na rota /api/ai/analyze.` 
    })
  } catch (error) {
    console.error('Erro na IA:', error)
    return NextResponse.json({ error: 'Falha ao conectar com serviço de IA.' }, { status: 500 })
  }
}
