import { database } from '../database';
import { Customer, CreateCustomerData, UpdateCustomerData } from '../../src/types';

export class CustomerModel {
  async getAll(): Promise<Customer[]> {
    const sql = `
      SELECT 
        id,
        first_name as firstName,
        last_name as lastName,
        phone,
        email,
        address,
        created_at as createdAt,
        updated_at as updatedAt
      FROM customers 
      ORDER BY created_at DESC
    `;
    return database.all(sql);
  }

  async getById(id: number): Promise<Customer | null> {
    const sql = `
      SELECT 
        id,
        first_name as firstName,
        last_name as lastName,
        phone,
        email,
        address,
        created_at as createdAt,
        updated_at as updatedAt
      FROM customers 
      WHERE id = ?
    `;
    const result = await database.get(sql, [id]);
    return result || null;
  }

  async create(data: CreateCustomerData): Promise<Customer> {
    const sql = `
      INSERT INTO customers (first_name, last_name, phone, email, address)
      VALUES (?, ?, ?, ?, ?)
    `;
    const result = await database.run(sql, [
      data.firstName,
      data.lastName,
      data.phone,
      data.email || null,
      data.address || null
    ]);

    const customer = await this.getById(result.lastID!);
    if (!customer) {
      throw new Error('Не удалось создать клиента');
    }
    return customer;
  }

  async update(id: number, data: UpdateCustomerData): Promise<Customer> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Клиент не найден');
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (data.firstName !== undefined) {
      fields.push('first_name = ?');
      values.push(data.firstName);
    }
    if (data.lastName !== undefined) {
      fields.push('last_name = ?');
      values.push(data.lastName);
    }
    if (data.phone !== undefined) {
      fields.push('phone = ?');
      values.push(data.phone);
    }
    if (data.email !== undefined) {
      fields.push('email = ?');
      values.push(data.email);
    }
    if (data.address !== undefined) {
      fields.push('address = ?');
      values.push(data.address);
    }

    if (fields.length === 0) {
      return existing;
    }

    values.push(id);
    const sql = `UPDATE customers SET ${fields.join(', ')} WHERE id = ?`;
    await database.run(sql, values);

    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('Не удалось обновить клиента');
    }
    return updated;
  }

  async delete(id: number): Promise<void> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Клиент не найден');
    }

    const sql = 'DELETE FROM customers WHERE id = ?';
    await database.run(sql, [id]);
  }

  async search(query: string): Promise<Customer[]> {
    const sql = `
      SELECT 
        id,
        first_name as firstName,
        last_name as lastName,
        phone,
        email,
        address,
        created_at as createdAt,
        updated_at as updatedAt
      FROM customers 
      WHERE 
        first_name LIKE ? OR 
        last_name LIKE ? OR 
        phone LIKE ? OR 
        email LIKE ?
      ORDER BY created_at DESC
    `;
    const searchTerm = `%${query}%`;
    return database.all(sql, [searchTerm, searchTerm, searchTerm, searchTerm]);
  }
}

export const customerModel = new CustomerModel();