import { database } from '../database';
import { Order, CreateOrderData, UpdateOrderData, OrderService } from '../../src/types';

export class OrderModel {
  async getAll(): Promise<Order[]> {
    const sql = `
      SELECT 
        o.id,
        o.customer_id as customerId,
        o.vehicle_id as vehicleId,
        o.status,
        o.scheduled_date as scheduledDate,
        o.completion_date as completionDate,
        o.total_amount as totalAmount,
        o.notes,
        o.created_at as createdAt,
        o.updated_at as updatedAt,
        c.first_name as customerFirstName,
        c.last_name as customerLastName,
        c.phone as customerPhone,
        v.make as vehicleMake,
        v.model as vehicleModel,
        v.license_plate as vehicleLicensePlate
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN vehicles v ON o.vehicle_id = v.id
      ORDER BY o.created_at DESC
    `;
    
    const rows = await database.all(sql);
    return rows.map(row => ({
      id: row.id,
      customerId: row.customerId,
      vehicleId: row.vehicleId,
      status: row.status,
      scheduledDate: row.scheduledDate,
      completionDate: row.completionDate,
      totalAmount: row.totalAmount,
      notes: row.notes,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      customer: {
        id: row.customerId,
        firstName: row.customerFirstName,
        lastName: row.customerLastName,
        phone: row.customerPhone,
        email: '',
        address: '',
        createdAt: '',
        updatedAt: ''
      },
      vehicle: {
        id: row.vehicleId,
        customerId: row.customerId,
        make: row.vehicleMake,
        model: row.vehicleModel,
        year: 0,
        licensePlate: row.vehicleLicensePlate,
        createdAt: '',
        updatedAt: ''
      }
    }));
  }

  async getById(id: number): Promise<Order | null> {
    const sql = `
      SELECT 
        o.id,
        o.customer_id as customerId,
        o.vehicle_id as vehicleId,
        o.status,
        o.scheduled_date as scheduledDate,
        o.completion_date as completionDate,
        o.total_amount as totalAmount,
        o.notes,
        o.created_at as createdAt,
        o.updated_at as updatedAt
      FROM orders o
      WHERE o.id = ?
    `;
    
    const order = await database.get(sql, [id]);
    if (!order) return null;

    // Получаем услуги заказа
    const services = await this.getOrderServices(id);

    return {
      ...order,
      services
    };
  }

  async getOrderServices(orderId: number): Promise<OrderService[]> {
    const sql = `
      SELECT 
        os.id,
        os.order_id as orderId,
        os.service_id as serviceId,
        os.quantity,
        os.price,
        os.created_at as createdAt,
        s.name as serviceName,
        s.description as serviceDescription
      FROM order_services os
      JOIN services s ON os.service_id = s.id
      WHERE os.order_id = ?
    `;
    
    const rows = await database.all(sql, [orderId]);
    return rows.map(row => ({
      id: row.id,
      orderId: row.orderId,
      serviceId: row.serviceId,
      quantity: row.quantity,
      price: row.price,
      createdAt: row.createdAt,
      service: {
        id: row.serviceId,
        name: row.serviceName,
        description: row.serviceDescription,
        price: row.price,
        durationMinutes: 0,
        createdAt: '',
        updatedAt: ''
      }
    }));
  }

  async create(data: CreateOrderData): Promise<Order> {
    // Вычисляем общую стоимость
    let totalAmount = 0;
    for (const serviceData of data.services) {
      const service = await database.get('SELECT price FROM services WHERE id = ?', [serviceData.serviceId]);
      if (service) {
        totalAmount += service.price * serviceData.quantity;
      }
    }

    const sql = `
      INSERT INTO orders (customer_id, vehicle_id, scheduled_date, total_amount, notes)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const result = await database.run(sql, [
      data.customerId,
      data.vehicleId,
      data.scheduledDate || null,
      totalAmount,
      data.notes || null
    ]);

    const orderId = result.lastID!;

    // Добавляем услуги к заказу
    for (const serviceData of data.services) {
      const service = await database.get('SELECT price FROM services WHERE id = ?', [serviceData.serviceId]);
      if (service) {
        await database.run(
          'INSERT INTO order_services (order_id, service_id, quantity, price) VALUES (?, ?, ?, ?)',
          [orderId, serviceData.serviceId, serviceData.quantity, service.price]
        );
      }
    }

    const order = await this.getById(orderId);
    if (!order) {
      throw new Error('Не удалось создать заказ');
    }
    return order;
  }

  async update(id: number, data: UpdateOrderData): Promise<Order> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Заказ не найден');
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
      
      // Если статус изменился на "completed", устанавливаем дату завершения
      if (data.status === 'completed' && !existing.completionDate) {
        fields.push('completion_date = ?');
        values.push(new Date().toISOString());
      }
    }
    if (data.scheduledDate !== undefined) {
      fields.push('scheduled_date = ?');
      values.push(data.scheduledDate);
    }
    if (data.completionDate !== undefined) {
      fields.push('completion_date = ?');
      values.push(data.completionDate);
    }
    if (data.notes !== undefined) {
      fields.push('notes = ?');
      values.push(data.notes);
    }

    if (fields.length === 0) {
      return existing;
    }

    values.push(id);
    const sql = `UPDATE orders SET ${fields.join(', ')} WHERE id = ?`;
    await database.run(sql, values);

    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('Не удалось обновить заказ');
    }
    return updated;
  }

  async delete(id: number): Promise<void> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Заказ не найден');
    }

    const sql = 'DELETE FROM orders WHERE id = ?';
    await database.run(sql, [id]);
  }

  async getByStatus(status: string): Promise<Order[]> {
    const sql = `
      SELECT 
        o.id,
        o.customer_id as customerId,
        o.vehicle_id as vehicleId,
        o.status,
        o.scheduled_date as scheduledDate,
        o.completion_date as completionDate,
        o.total_amount as totalAmount,
        o.notes,
        o.created_at as createdAt,
        o.updated_at as updatedAt,
        c.first_name as customerFirstName,
        c.last_name as customerLastName,
        v.make as vehicleMake,
        v.model as vehicleModel
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN vehicles v ON o.vehicle_id = v.id
      WHERE o.status = ?
      ORDER BY o.scheduled_date ASC
    `;
    
    const rows = await database.all(sql, [status]);
    return rows.map(row => ({
      id: row.id,
      customerId: row.customerId,
      vehicleId: row.vehicleId,
      status: row.status,
      scheduledDate: row.scheduledDate,
      completionDate: row.completionDate,
      totalAmount: row.totalAmount,
      notes: row.notes,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      customer: {
        id: row.customerId,
        firstName: row.customerFirstName,
        lastName: row.customerLastName,
        phone: '',
        email: '',
        address: '',
        createdAt: '',
        updatedAt: ''
      },
      vehicle: {
        id: row.vehicleId,
        customerId: row.customerId,
        make: row.vehicleMake,
        model: row.vehicleModel,
        year: 0,
        licensePlate: '',
        createdAt: '',
        updatedAt: ''
      }
    }));
  }
}

export const orderModel = new OrderModel();