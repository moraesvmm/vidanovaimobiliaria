'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  LayoutDashboard,
  Receipt,
  Users,
  Landmark,
  ArrowDownCircle,
  ArrowUpCircle,
  HardHat,
  UserCheck,
  TrendingUp,
  BarChart3,
  Settings,
  LogOut,
  Zap,
  Bell,
} from 'lucide-react'
import { getInitials } from '@/lib/utils'

const navItems = [
  { label: 'Visão Geral', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Despesas', href: '/dashboard/despesas', icon: ArrowUpCircle },
  { label: 'Comissões', href: '/dashboard/comissoes', icon: Receipt },
  { label: 'Lotes', href: '/dashboard/lotes', icon: Landmark },
  { label: 'Entradas', href: '/dashboard/entradas', icon: ArrowDownCircle },
  { label: 'Resumo Saídas', href: '/dashboard/saidas', icon: TrendingUp },
  { label: 'Obras', href: '/dashboard/obras', icon: HardHat },
  { label: 'Corretores', href: '/dashboard/corretores', icon: UserCheck },
  { label: 'Fluxo de Caixa', href: '/dashboard/fluxo-caixa', icon: TrendingUp },
  { label: 'Relatórios', href: '/dashboard/relatorios', icon: BarChart3 },
  { label: 'Configurações', href: '/dashboard/configuracoes', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const userName = session?.user?.name || 'Usuário'

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <Zap size={22} />
        </div>
        <span className="sidebar-brand-text">Fluxo</span>
      </div>

      <nav className="sidebar-nav">
        <span className="sidebar-section-label">Menu Principal</span>
        {navItems.slice(0, 6).map((item) => {
          const Icon = item.icon
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              {item.label}
            </Link>
          )
        })}

        <span className="sidebar-section-label">Operações</span>
        {navItems.slice(6, 9).map((item) => {
          const Icon = item.icon
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              {item.label}
            </Link>
          )
        })}

        <span className="sidebar-section-label">Análises</span>
        {navItems.slice(9).map((item) => {
          const Icon = item.icon
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="sidebar-user">
        <div className="sidebar-user-avatar">{getInitials(userName)}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{userName}</div>
          <div className="sidebar-user-role">
            {(session?.user as any)?.role === 'admin' ? 'Administrador' : 'Usuário'}
          </div>
        </div>
        <button
          className="sidebar-logout"
          onClick={() => signOut({ callbackUrl: '/login' })}
          title="Sair"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  )
}
