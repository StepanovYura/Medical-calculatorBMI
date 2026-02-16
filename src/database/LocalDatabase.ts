import * as SQLite from "expo-sqlite";
import { BmiCategoryModel } from "../models/BmiCategoryModel";

export class LocalDatabase {
  private db: SQLite.SQLiteDatabase;

  constructor() {
    this.db = SQLite.openDatabaseSync("bmi.db");
    this.init();
  }

  private async init() {
    // Включаем поддержку внешних ключей
    await this.db.execAsync("PRAGMA foreign_keys = ON;");

    // Создаём таблицу bmi_category
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS bmi_category (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        min_value REAL NOT NULL,
        max_value REAL NOT NULL,
        description TEXT
      );
    `);

    // Создаём таблицу user_input
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS user_input (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        height REAL NOT NULL,
        weight REAL NOT NULL
      );
    `);

    // Создаём таблицу calculation с внешними ключами
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS calculation (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bmi_value REAL NOT NULL,
        created_at TEXT NOT NULL,
        user_input_id INTEGER NOT NULL,
        bmi_category_id INTEGER NOT NULL,
        FOREIGN KEY (user_input_id) REFERENCES user_input (id),
        FOREIGN KEY (bmi_category_id) REFERENCES bmi_category (id)
      );
    `);

    // Заполняем категории, если таблица пуста
    const count = await this.db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM bmi_category",
    );
    if (count?.count === 0) {
      const categories = [
        [1, "Недостаток веса", 0, 18.5, "Ниже нормального веса"],
        [2, "Нормальный вес", 18.5, 25, "Здоровый диапазон"],
        [3, "Избыточный вес", 25, 30, "Выше нормального"],
        [4, "Ожирение I степени", 30, 35, "Умеренное ожирение"],
        [5, "Ожирение II степени", 35, 40, "Резко выраженное"],
        [6, "Ожирение III степени", 40, 100, "Очень резко выраженное"],
      ];
      for (const cat of categories) {
        await this.db.runAsync(
          "INSERT INTO bmi_category (id, name, min_value, max_value, description) VALUES (?, ?, ?, ?, ?)",
          cat,
        );
      }
    }
  }

  async saveUserInput(height: number, weight: number): Promise<number> {
    const result = await this.db.runAsync(
      "INSERT INTO user_input (height, weight) VALUES (?, ?)",
      [height, weight],
    );
    return result.lastInsertRowId;
  }

  async saveCalculation(
    bmiValue: number,
    userInputId: number,
    categoryId: number,
    createdAt: string,
  ): Promise<number> {
    const result = await this.db.runAsync(
      "INSERT INTO calculation (bmi_value, created_at, user_input_id, bmi_category_id) VALUES (?, ?, ?, ?)",
      [bmiValue, createdAt, userInputId, categoryId],
    );
    return result.lastInsertRowId;
  }

  async getHistory(): Promise<
    Array<{
      id: number;
      bmiValue: number;
      createdAt: string;
      categoryName: string;
    }>
  > {
    const rows = await this.db.getAllAsync(`
      SELECT c.id, c.bmi_value as bmiValue, c.created_at as createdAt, cat.name as categoryName
      FROM calculation c
      JOIN bmi_category cat ON c.bmi_category_id = cat.id
      ORDER BY c.created_at DESC
    `);
    return rows as any[];
  }

  async getCategories(): Promise<BmiCategoryModel[]> {
    const rows = await this.db.getAllAsync(
      "SELECT id, name, min_value as minValue, max_value as maxValue, description FROM bmi_category",
    );
    return rows as BmiCategoryModel[];
  }

  async getCategoryById(id: number): Promise<BmiCategoryModel | null> {
    const row = await this.db.getFirstAsync<BmiCategoryModel>(
      "SELECT id, name, min_value as minValue, max_value as maxValue, description FROM bmi_category WHERE id = ?",
      [id],
    );
    return row || null;
  }
}
