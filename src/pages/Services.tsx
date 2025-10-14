import React from 'react'
import { Plus, Edit, Trash2 } from 'lucide-react'

const Services: React.FC = () => {
  const mockServices = [
    {
      id: 1,
      name: 'Замена масла',
      description: 'Замена моторного масла и масляного фильтра',
      price: 2500,
      durationMinutes: 30
    },
    {
      id: 2,
      name: 'Диагностика двигателя',
      description: 'Компьютерная диагностика двигателя',
      price: 1500,
      durationMinutes: 45
    },
    {
      id: 3,
      name: 'Замена тормозных колодок',
      description: 'Замена передних тормозных колодок',
      price: 3500,
      durationMinutes: 60
    },
    {
      id: 4,
      name: 'Шиномонтаж',
      description: 'Снятие/установка колес, балансировка',
      price: 1200,
      durationMinutes: 40
    }
  ]

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return `${hours}ч ${mins > 0 ? mins + 'м' : ''}`
    }
    return `${mins}м`
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Услуги</h1>
          <p className="mt-2 text-gray-600">Каталог услуг автосервиса</p>
        </div>
        <button className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Добавить услугу
        </button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockServices.map((service) => (
          <div key={service.id} className="card p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
              <div className="flex gap-2">
                <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>
                  <Edit className="w-4 h-4" />
                </button>
                <button className="btn btn-error" style={{ padding: '0.25rem 0.5rem' }}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <p className="text-gray-600 mb-4">{service.description}</p>
            
            <div className="flex justify-between items-center">
              <div>
                <p className="text-2xl font-bold text-gray-900">₽{service.price.toLocaleString()}</p>
                <p className="text-sm text-gray-500">Длительность: {formatDuration(service.durationMinutes)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Service Card */}
      <div className="mt-6">
        <div className="card p-6 border-dashed border-2 border-gray-300 hover:border-blue-400 transition-colors cursor-pointer">
          <div className="text-center">
            <Plus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Добавить новую услугу</h3>
            <p className="text-gray-600">Создайте новую услугу для автосервиса</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Services