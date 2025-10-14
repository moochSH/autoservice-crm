import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Users, Calendar, ClipboardList, Settings, BarChart3, Car } from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation()

  const navigation = [
    { name: 'Панель управления', href: '/', icon: BarChart3 },
    { name: 'Клиенты', href: '/customers', icon: Users },
    { name: 'Заказы', href: '/orders', icon: ClipboardList },
    { name: 'Услуги', href: '/services', icon: Settings },
    { name: 'Календарь', href: '/calendar', icon: Calendar },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
        <div className="flex items-center h-16 px-6 border-b border-gray-200">
          <Car className="w-8 h-8 text-blue-600" />
          <h1 className="ml-3 text-xl font-bold text-gray-900">AutoService CRM</h1>
        </div>
        
        <nav className="mt-6">
          <div className="px-3">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 mt-1 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              )
            })}
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="pl-64">
        <main className="min-h-screen">
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout