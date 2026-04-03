export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateLong(date: string | Date): string {
  const d = new Date(date)
  const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']
  const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
  
  const dayName = days[d.getDay()]
  const day = d.getDate()
  const month = months[d.getMonth()]
  const year = d.getFullYear()
  const hours = d.getHours().toString().padStart(2, '0')
  const minutes = d.getMinutes().toString().padStart(2, '0')
  
  return `${dayName}, ${day} de ${month} ${year} | ${hours}:${minutes}`
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    paid: 'success',
    pending: 'warning',
    overdue: 'danger',
    active: 'success',
    inactive: 'neutral',
    completed: 'success',
    in_progress: 'info',
    paused: 'warning',
    available: 'success',
    sold: 'info',
    reserved: 'warning',
  }
  return map[status] || 'neutral'
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    paid: 'Pago',
    pending: 'Pendente',
    overdue: 'Atrasado',
    active: 'Ativo',
    inactive: 'Inativo',
    completed: 'Concluído',
    in_progress: 'Em Andamento',
    paused: 'Pausado',
    available: 'Disponível',
    sold: 'Vendido',
    reserved: 'Reservado',
  }
  return map[status] || status
}

export function getPaymentMethodLabel(method: string): string {
  const map: Record<string, string> = {
    pix: 'PIX',
    boleto: 'Boleto',
    cartao_credito: 'Cartão Crédito',
    cartao_debito: 'Cartão Débito',
    dinheiro: 'Dinheiro',
    transferencia: 'Transferência',
    cheque: 'Cheque',
  }
  return map[method] || method
}

export function getCategoryLabel(category: string): string {
  const map: Record<string, string> = {
    mao_de_obra: 'Mão de Obra',
    materiais: 'Materiais',
    despesas_gerais: 'Despesas Gerais',
    documentacao: 'Documentação',
    administrativa: 'Administrativa',
    operacional: 'Operacional',
  }
  return map[category] || category
}

export function getStageLabel(stage: string): string {
  const map: Record<string, string> = {
    fundacao: 'Fundação',
    estrutura: 'Estrutura',
    alvenaria: 'Alvenaria',
    instalacoes: 'Instalações',
    acabamento: 'Acabamento',
    pintura: 'Pintura',
    limpeza: 'Limpeza',
    outros: 'Outros',
  }
  return map[stage] || stage
}

export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}
