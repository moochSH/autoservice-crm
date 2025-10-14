import React from 'react'
import { Users, ClipboardList, Calendar, DollarSign } from 'lucide-react'

const Dashboard: React.FC = () => {
  // Здесь можно добавить хуки для получения статистики с сервера
  const stats = [
    {
      title: 'Клиенты',
      value: '127',
      change: '+12%',
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Активные заказы',
      value: '23',
      change: '+5%',
      icon: ClipboardList,
      color: 'text-green-600'
    },
    {
      title: 'Записи на сегодня',
      value: '8',
      change: '+2',
      icon: Calendar,
      color: 'text-purple-600'
    },
    {
      title: 'Выручка за месяц',
      value: '₽245,000',
      change: '+18%',
      icon: DollarSign,
      color: 'text-yellow-600'
    }
  ]

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Панель управления</h1>
        <p className="mt-2 text-gray-600">Обзор деятельности автосервиса</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="card p-6">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg bg-gray-100`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    <p className="ml-2 text-sm font-medium text-green-600">{stat.change}</p>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Последние заказы</h3>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Заказ #{item}234</p>
                  <p className="text-sm text-gray-600">Иван Петров - Toyota Camry</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">₽2,500</p>
                  <span className="status-badge status-in-progress">В работе</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Сегодняшние записи</h3>
          <div className="space-y-4">
            {[
              { time: '09:00', customer: 'Мария Сидорова', service: 'Замена масла' },
              { time: '11:30', customer: 'Алексей Козлов', service: 'Диагностика' },
              { time: '14:00', customer: 'Елена Васильева', service: 'Шиномонтаж' },
              { time: '16:30', customer: 'Петр Иванов', service: 'Мойка' }
            ].map((appointment, index) => (
              <div key={index} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{appointment.time}</p>
                  <p className="text-sm text-gray-600">{appointment.customer}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{appointment.service}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard