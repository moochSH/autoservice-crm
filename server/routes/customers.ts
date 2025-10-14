import { Router } from 'express';
import { customerModel } from '../models/CustomerModel';

const router = Router();

// Получить всех клиентов
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let customers;
    
    if (search && typeof search === 'string') {
      customers = await customerModel.search(search);
    } else {
      customers = await customerModel.getAll();
    }
    
    res.json(customers);
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ error: 'Ошибка при получении клиентов' });
  }
});

// Получить клиента по ID
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Неверный ID клиента' });
    }

    const customer = await customerModel.getById(id);
    if (!customer) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }

    res.json(customer);
  } catch (error) {
    console.error('Error fetching customer:', error);
    res.status(500).json({ error: 'Ошибка при получении клиента' });
  }
});

// Создать нового клиента
router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, phone, email, address } = req.body;

    if (!firstName || !lastName || !phone) {
      return res.status(400).json({ 
        error: 'Обязательные поля: имя, фамилия, телефон' 
      });
    }

    const customer = await customerModel.create({
      firstName,
      lastName,
      phone,
      email,
      address
    });

    res.status(201).json(customer);
  } catch (error) {
    console.error('Error creating customer:', error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'Клиент с таким телефоном уже существует' });
    }
    res.status(500).json({ error: 'Ошибка при создании клиента' });
  }
});

// Обновить клиента
router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Неверный ID клиента' });
    }

    const customer = await customerModel.update(id, req.body);
    res.json(customer);
  } catch (error) {
    console.error('Error updating customer:', error);
    if (error.message === 'Клиент не найден') {
      return res.status(404).json({ error: error.message });
    }
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'Клиент с таким телефоном уже существует' });
    }
    res.status(500).json({ error: 'Ошибка при обновлении клиента' });
  }
});

// Удалить клиента
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Неверный ID клиента' });
    }

    await customerModel.delete(id);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting customer:', error);
    if (error.message === 'Клиент не найден') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Ошибка при удалении клиента' });
  }
});

export { router as customersRouter };