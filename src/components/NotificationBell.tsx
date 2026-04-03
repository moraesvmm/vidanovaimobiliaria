'use client'

import { useState, useEffect, useRef } from 'react'
import { Bell, AlertTriangle, DollarSign, Clock, Check } from 'lucide-react'

interface NotificationItem {
  id: string
  type: string
  title: string
  message: string
  severity: string
  isRead: boolean
  createdAt: string
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications?unread=true')
      if (res.ok) {
        const data = await res.json()
        setNotifications(data)
      }
    } catch {}
  }

  const markAsRead = async (id: string) => {
    await fetch(`/api/notifications/${id}`, { method: 'PATCH' })
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length

  const getIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle size={16} />
      case 'warning': return <Clock size={16} />
      default: return <DollarSign size={16} />
    }
  }

  const getColor = (severity: string) => {
    switch (severity) {
      case 'critical': return { bg: 'var(--color-danger-bg)', color: 'var(--color-danger)' }
      case 'warning': return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' }
      default: return { bg: 'var(--color-info-bg)', color: 'var(--color-info)' }
    }
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className="notification-bell" onClick={() => setOpen(!open)}>
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="notification-bell-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-header">
            Notificações {unreadCount > 0 && `(${unreadCount})`}
          </div>
          {notifications.length === 0 ? (
            <div style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
              Nenhuma notificação
            </div>
          ) : (
            notifications.slice(0, 10).map((n) => {
              const colors = getColor(n.severity)
              return (
                <div
                  key={n.id}
                  className={`notification-item ${!n.isRead ? 'unread' : ''}`}
                  onClick={() => markAsRead(n.id)}
                >
                  <div
                    className="notification-item-icon"
                    style={{ background: colors.bg, color: colors.color }}
                  >
                    {getIcon(n.severity)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="notification-item-title">{n.title}</div>
                    <div className="notification-item-message">{n.message}</div>
                    <div className="notification-item-time">
                      {new Date(n.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
