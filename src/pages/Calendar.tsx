import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths } from 'date-fns'
import { ru } from 'date-fns/locale'

const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date())

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Мок-данные для записей
  const appointments = {
    '2024-01-15': [
      { id: 1, time: '09:00', customer: 'Иван Петров', service: 'Замена масла' },
      { id: 2, time: '14:00', customer: 'Мария Сидорова', service: 'Диагностика' }
    ],
    '2024-01-20': [
      { id: 3, time: '11:30', customer: 'Алексей Козлов', service: 'Шиномонтаж' }
    ],
    '2024-01-25': [
      { id: 4, time: '10:00', customer: 'Елена Васильева', service: 'Мойка' },
      { id: 5, time: '16:00', customer: 'Петр Иванов', service: 'Развал-схождение' }
    ]
  }

  const getDayAppointments = (date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd')
    return appointments[dateKey] || []
  }

  const nextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1))
  }

  const prevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1))
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Календарь записей</h1>
          <p className="mt-2 text-gray-600">Планирование и просмотр записей</p>
        </div>
        <button className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Новая запись
        </button>
      </div>

      <div className="card p-6">
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={prevMonth} className="btn btn-secondary">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="text-xl font-semibold text-gray-900">
            {format(currentDate, 'LLLL yyyy', { locale: ru })}
          </h2>
          <button onClick={nextMonth} className="btn btn-secondary">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => (
            <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty cells for days before month start */}
          {Array.from({ length: (monthStart.getDay() + 6) % 7 }, (_, i) => (
            <div key={`empty-${i}`} className="h-24 p-1"></div>
          ))}
          
          {/* Days of the month */}
          {monthDays.map((day) => {
            const dayAppointments = getDayAppointments(day)
            const isCurrentMonth = isSameMonth(day, currentDate)
            const isTodayDate = isToday(day)
            
            return (
              <div
                key={day.toString()}
                className={`h-24 p-1 border border-gray-200 hover:bg-gray-50 cursor-pointer ${
                  isTodayDate ? 'bg-blue-50 border-blue-300' : ''
                } ${!isCurrentMonth ? 'text-gray-400' : ''}`}
              >
                <div className="h-full">
                  <div className={`text-sm font-medium mb-1 ${
                    isTodayDate ? 'text-blue-600' : 'text-gray-900'
                  }`}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1">
                    {dayAppointments.slice(0, 2).map((appointment) => (
                      <div
                        key={appointment.id}
                        className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded truncate"
                        title={`${appointment.time} - ${appointment.customer}: ${appointment.service}`}
                      >
                        {appointment.time} {appointment.customer}
                      </div>
                    ))}
                    {dayAppointments.length > 2 && (
                      <div className="text-xs text-gray-500">
                        +{dayAppointments.length - 2} еще
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Today's Appointments */}
      <div className="mt-6 card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Записи на сегодня</h3>
        <div className="space-y-3">
          {[
            { time: '09:00', customer: 'Иван Петров', service: 'Замена масла', phone: '+7-900-123-4567' },
            { time: '11:30', customer: 'Мария Сидорова', service: 'Диагностика', phone: '+7-905-987-6543' },
            { time: '14:00', customer: 'Алексей Козлов', service: 'Шиномонтаж', phone: '+7-912-555-1234' },
            { time: '16:30', customer: 'Елена Васильева', service: 'Мойка', phone: '+7-923-777-8899' }
          ].map((appointment, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="text-lg font-semibold text-blue-600">{appointment.time}</div>
                <div>
                  <div className="font-medium text-gray-900">{appointment.customer}</div>
                  <div className="text-sm text-gray-600">{appointment.service}</div>
                </div>
              </div>
              <div className="text-sm text-gray-600">{appointment.phone}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Calendar