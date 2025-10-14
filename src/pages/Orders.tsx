import React from 'react'
import { Plus, Search, Edit, Trash2 } from 'lucide-react'

const Orders: React.FC = () => {
  const mockOrders = [
    {
      id: 1,
      customer: 'Иван Петров',
      vehicle: 'Toyota Camry 2018',
      status: 'completed',
      scheduledDate: '2024-01-15',
      totalAmount: 2500,
      services: 'Замена масла'
    },
    {
      id: 2,
      customer: 'Мария Сидорова',
      vehicle: 'Volkswagen Polo 2019',
      status: 'in_progress',
      scheduledDate: '2024-01-20',
      totalAmount: 4700,
      services: 'Диагностика, Замена колодок'
    },
    {
      id: 3,
      customer: 'Алексей Козлов',
      vehicle: 'Hyundai Solaris 2021',
      status: 'pending',
      scheduledDate: '2024-01-25',
      totalAmount: 1200,
      services: 'Шиномонтаж'
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="status-badge status-pending">Ожидает</span>
      case 'in_progress':
        return <span className="status-badge status-in-progress">В работе</span>
      case 'completed':
        return <span className="status-badge status-completed">Завершен</span>
      case 'cancelled':
        return <span className="status-badge status-cancelled">Отменен</span>
      default:
        return status
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Заказы</h1>
          <p className="mt-2 text-gray-600">Управление заказами на обслуживание</p>
        </div>
        <button className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Создать заказ
        </button>
      </div>

      {/* Search and Filters */}
      <div className="card p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input
              type="text"
              placeholder="Поиск по клиенту или автомобилю..."
              className="form-input"
            />
          </div>
          <div>
            <select className="form-select">
              <option value="">Все статусы</option>
              <option value="pending">Ожидает</option>
              <option value="in_progress">В работе</option>
              <option value="completed">Завершен</option>
              <option value="cancelled">Отменен</option>
            </select>
          </div>
          <div>
            <button className="btn btn-secondary w-full">
              <Search className="w-4 h-4" />
              Найти
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>№ Заказа</th>
              <th>Клиент</th>
              <th>Автомобиль</th>
              <th>Услуги</th>
              <th>Дата записи</th>
              <th>Сумма</th>
              <th>Статус</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {mockOrders.map((order) => (
              <tr key={order.id}>
                <td className="font-medium">#{order.id.toString().padStart(4, '0')}</td>
                <td>{order.customer}</td>
                <td className="text-gray-600">{order.vehicle}</td>
                <td className="text-gray-600">{order.services}</td>
                <td className="text-gray-600">
                  {new Date(order.scheduledDate).toLocaleDateString('ru-RU')}
                </td>
                <td className="font-medium">₽{order.totalAmount.toLocaleString()}</td>
                <td>{getStatusBadge(order.status)}</td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="btn btn-error" style={{ padding: '0.25rem 0.5rem' }}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Orders