import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const dbPath = path.join(__dirname, 'crm.db');

// Создаем базу данных
const db = new sqlite3.Database(dbPath);

// Промисифицируем методы для удобства использования
db.runAsync = promisify(db.run).bind(db);
db.getAsync = promisify(db.get).bind(db);
db.allAsync = promisify(db.all).bind(db);

export class Database {
  private db: sqlite3.Database;

  constructor() {
    this.db = db;
  }

  async initialize(): Promise<void> {
    try {
      // Читаем и выполняем схему
      const schemaPath = path.join(__dirname, 'schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf8');
      
      // Разбиваем на отдельные команды и выполняем
      const commands = schema.split(';').filter(cmd => cmd.trim());
      
      for (const command of commands) {
        if (command.trim()) {
          await (db as any).runAsync(command);
        }
      }

      // Загружаем тестовые данные
      const seedPath = path.join(__dirname, 'seed.sql');
      const seedData = fs.readFileSync(seedPath, 'utf8');
      
      const seedCommands = seedData.split(';').filter(cmd => cmd.trim());
      
      for (const command of seedCommands) {
        if (command.trim()) {
          await (db as any).runAsync(command);
        }
      }

      console.log('База данных инициализирована успешно');
    } catch (error) {
      console.error('Ошибка инициализации базы данных:', error);
      throw error;
    }
  }

  async run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
    return (db as any).runAsync(sql, params);
  }

  async get(sql: string, params: any[] = []): Promise<any> {
    return (db as any).getAsync(sql, params);
  }

  async all(sql: string, params: any[] = []): Promise<any[]> {
    return (db as any).allAsync(sql, params);
  }

  close(): void {
    this.db.close();
  }
}

export const database = new Database();